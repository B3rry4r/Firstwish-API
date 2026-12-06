import { Injectable, Logger } from "@nestjs/common";
import type { Payment } from "@prisma/client";
import { PrismaService } from "../../common/db/prisma.service";
import { AppError } from "../../common/errors/app-error";
import { Money } from "../../common/money/money";
import { Clock } from "../../common/ports/clock.port";
import { IdGenerator } from "../../common/ports/ids.port";
import { PaymentsPort } from "../../common/ports/payments.port";
import { PAYMENTS_ABANDON_AFTER_MINUTES } from "../payments/abandon";
import { readOptions, writeOptions } from "../payments/payment-options";
import { SettlementService, type ProviderAnswer } from "../payments/settlement.service";
import { planQuote } from "../price-book/plan-lock";
import { PriceBookService, type Quote, type QuoteInput } from "../price-book/price-book.service";
import type { Tx } from "../purchases/grants";
import { VaultSpaceService } from "../vault/vault-space.service";
import { monthOf } from "../vault/vault-shared";
import { overageBlocks, VAULT_BILLING_FROM } from "./vault-overage";

const DAY = 86_400_000;
/** A plan is charged this long before it runs out (the grace period is these days: a failed charge is tried again each day). */
export const RENEW_AHEAD_MS = 3 * DAY;
/** Tries for one month's renewal, at least this long apart. */
export const RENEW_TRIES = 3;
export const RENEW_RETRY_MS = 20 * 3_600_000;
const MONTHLY = ["starter", "studio"];
const GB = 1_000_000_000;

interface BizRow {
  id: string;
  accountId: string | null;
  plan: string | null;
  renews: Date | null;
  autoRenew: boolean;
  cardAuth: string | null;
  cardEmail: string | null;
  contact: string | null;
  priceLockedAt: Date | null;
  priceLockUntil: Date | null;
}

export type RenewOutcome = "charged" | "failed" | "pending" | "skipped" | "not_due";

/**
 * G6: the plan that renews by charging the card saved with the first card payment, and the Vault space billed each month.
 *
 * One month's renewal is one cycle, named by the end it renews (`renew:<business>:<end>:<try>` is the payment's idempotency key, so a second
 * worker or a replay can never make a second payment for the try). The business row is locked while the try is written; the charge is made
 * after that commit with the payment's own reference, which Paystack never charges twice; the answer goes down the same settle path as every
 * payment (the plan handler adds the month). A charge whose answer was lost is read again with verify, never charged again.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class PlanBillingService {
  private readonly log = new Logger("plan-billing");

  constructor(
    private readonly db: PrismaService,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
    private readonly port: PaymentsPort,
    private readonly settlement: SettlementService,
    private readonly book: PriceBookService,
    private readonly vault: VaultSpaceService,
  ) {}

  // ---- the owner's choices --------------------------------------------------------------------------------------------------

  /** Stops (or starts again) renewal by card. The card stays saved. Starting again needs a saved card. */
  async setRenewal(businessId: string, on: boolean): Promise<void> {
    await this.db.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<{ card: string | null }[]>`SELECT "cardAuth" AS card FROM business WHERE id = ${businessId}::uuid FOR UPDATE`;
      if (!rows[0]) throw AppError.notFound();
      if (on && !rows[0].card) throw AppError.validation({ card: "Pay by card first, so there is a card to renew with." });
      await tx.business.update({ where: { id: businessId }, data: { autoRenew: on, version: { increment: 1 } } });
    });
  }

  /** Removes the saved card; renewal stops with it. */
  async removeCard(businessId: string): Promise<void> {
    await this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM business WHERE id = ${businessId}::uuid FOR UPDATE`;
      await tx.business.update({ where: { id: businessId }, data: { autoRenew: false, cardAuth: null, cardLast4: null, cardBrand: null, cardExp: null, cardEmail: null, version: { increment: 1 } } });
    });
  }

  // ---- renewal --------------------------------------------------------------------------------------------------------------

  /** Every business whose plan is due for a charge (or a lapse note), one after another; answers what happened. */
  async sweepRenewals(): Promise<Record<string, number>> {
    const now = this.clock.now();
    const due = await this.db.$queryRaw<{ id: string }[]>`
      SELECT id::text AS id FROM business
       WHERE "autoRenew" AND "cardAuth" IS NOT NULL AND plan IN ('starter', 'studio') AND renews IS NOT NULL
         AND renews > ${now} AND renews <= ${new Date(now.getTime() + RENEW_AHEAD_MS)}
       ORDER BY renews, id`;
    const out: Record<string, number> = { charged: 0, failed: 0, pending: 0, skipped: 0, not_due: 0, lapsed: 0 };
    for (const b of due) {
      try {
        out[await this.renewOne(b.id)]++;
      } catch (e) {
        this.log.error(`renewal of ${b.id} could not run: ${String(e)}`);
        out.skipped++;
      }
    }
    // The plan ran out without a paid renewal: renewal by card ends there (the owner pays again to start it), and the page says why.
    out.lapsed = await this.db.$executeRaw`
      UPDATE business SET "autoRenew" = false, version = version + 1
       WHERE "autoRenew" AND (renews IS NULL OR renews <= ${now} OR plan IS NULL OR plan NOT IN ('starter', 'studio'))`;
    return out;
  }

  /** One business, one try. Safe to call twice at once: the second finds the first's try and reads it instead of charging. */
  async renewOne(businessId: string): Promise<RenewOutcome> {
    const now = this.clock.now();
    const step = await this.db.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<BizRow[]>`
        SELECT b.id::text AS id, b."accountId"::text AS "accountId", b.plan, b.renews, b."autoRenew", b."cardAuth", b."cardEmail", a.contact,
               b."priceLockedAt", b."priceLockUntil"
          FROM business b LEFT JOIN account a ON a.id = b."accountId" WHERE b.id = ${businessId}::uuid FOR UPDATE OF b`;
      const b = rows[0];
      if (!b || !b.autoRenew || !b.cardAuth || !b.accountId || !b.plan || !MONTHLY.includes(b.plan) || !b.renews) return { kind: "skip" as const };
      if (b.renews.getTime() <= now.getTime() || b.renews.getTime() > now.getTime() + RENEW_AHEAD_MS) return { kind: "not_due" as const };
      const prefix = `renew:${b.id}:${b.renews.getTime()}:`;
      const tries = await tx.payment.findMany({ where: { idempotencyKey: { startsWith: prefix } }, orderBy: { createdAt: "asc" } });
      if (tries.some((t) => t.status === "succeeded")) return { kind: "skip" as const };
      const open = tries.find((t) => t.status === "pending" || t.status === "started");
      if (open) return { kind: "read" as const, payment: open };
      const spent = tries.length;
      const last = tries[tries.length - 1];
      if (spent >= RENEW_TRIES || (last && now.getTime() - last.createdAt.getTime() < RENEW_RETRY_MS)) return { kind: "skip" as const };
      const email = b.cardEmail ?? b.contact;
      if (!email) return { kind: "skip" as const };
      const quote = await planQuote(this.book, tx, [{ sku: `pro.${b.plan}` }], now, b);
      const payment = await this.makePayment(tx, b, { quote, purpose: "pro_plan", key: `${prefix}${spent + 1}`, request: { purpose: "pro-plan", key: b.plan }, email });
      return { kind: "charge" as const, payment, code: b.cardAuth, email };
    });
    if (step.kind === "skip") return "skipped";
    if (step.kind === "not_due") return "not_due";
    if (step.kind === "read") return (await this.readOpen(step.payment)) ? "charged" : "pending";
    return this.charge(step.payment, step.code, step.email, businessId);
  }

  /** A try left waiting: asks Paystack what became of it (never charges again). True when it ended paid. */
  private async readOpen(p: Payment): Promise<boolean> {
    try {
      const v = await this.port.verify(p.providerReference);
      const r = await this.settlement.settle(this.answer(p.providerReference, v));
      return r.outcome === "fulfilled" || r.outcome === "already";
    } catch {
      return false; // not known: the sweep that closes waiting payments ends it, and the next try follows
    }
  }

  private answer(reference: string, v: { status: ProviderAnswer["status"]; amount: Money; paidAt: Date | null; channel?: string | null; authorization?: ProviderAnswer["authorization"] }): ProviderAnswer {
    return { reference, status: v.status, amountKobo: BigInt(v.amount.kobo), currency: "NGN", paidAt: v.paidAt, channel: v.channel ?? "card", authorization: v.authorization ?? null };
  }

  /** Charges the saved card for a payment row that was written (and committed) first, and settles the answer. */
  private async charge(p: Payment, code: string, email: string, businessId: string): Promise<"charged" | "failed" | "pending"> {
    // the card was removed (or renewal stopped) between writing the try and charging: nothing is charged
    const still = await this.db.business.findUnique({ where: { id: businessId }, select: { cardAuth: true, autoRenew: true } });
    const isRenewal = p.idempotencyKey.startsWith("renew:");
    if (!still || still.cardAuth !== code || (isRenewal && !still.autoRenew)) {
      await this.db.payment.updateMany({ where: { id: p.id, status: "pending" }, data: { status: "failed", updatedAt: this.clock.now(), options: writeOptions(this.withReason(p, "The card was removed or renewal was stopped, so nothing was charged.")) } });
      return "failed";
    }
    let answer: ProviderAnswer;
    try {
      const v = await this.port.chargeSaved({ reference: p.providerReference, amount: Money.kobo(p.amountKobo), email, authorizationCode: code });
      answer = this.answer(p.providerReference, v);
    } catch {
      return "pending"; // no answer: it stays waiting and is read again, never charged twice
    }
    const r = await this.settlement.settle(answer);
    return r.outcome === "fulfilled" ? "charged" : r.outcome === "failed" ? "failed" : "pending";
  }

  private withReason(p: Payment, reason: string) {
    const o = readOptions(p.options);
    o.server.reason = reason;
    return o;
  }

  /** Writes the pending payment of a try, inside the caller's transaction. Amounts are kobo from the book; nothing a request carried. */
  private async makePayment(
    tx: Tx,
    b: { id: string; accountId: string | null },
    a: { quote: Quote; purpose: "pro_plan" | "vault_space"; key: string; request: { purpose: string; key?: string; subjectId?: string }; email: string },
  ): Promise<Payment> {
    const id = this.ids.id();
    const now = this.clock.now();
    return tx.payment.create({
      data: {
        id,
        accountId: b.accountId,
        businessId: b.id,
        payerContact: a.email,
        purpose: a.purpose,
        subjectId: a.request.subjectId ?? null,
        lines: a.quote.lines.map((l) => ({ sku: l.sku, name: l.name, qty: l.qty, unitKobo: l.unitKobo, totalKobo: l.totalKobo })),
        amountKobo: BigInt(a.quote.totalKobo),
        currency: "NGN",
        priceBookVersion: a.quote.version,
        status: "pending",
        provider: "paystack",
        providerReference: `fw-${id}`,
        idempotencyKey: a.key,
        channel: "card",
        options: writeOptions({ request: a.request, server: { fingerprint: a.key } }),
        createdAt: now,
        updatedAt: now,
      },
    });
  }

  // ---- Vault overage --------------------------------------------------------------------------------------------------------

  /** Bills every closed month (from VAULT_BILLING_FROM) that has a peak and no bill yet. Answers how many bills were made. */
  async billVaultMonths(): Promise<{ billed: number; charged: number }> {
    const now = this.clock.now();
    const thisMonth = monthOf(now);
    const due = await this.db.$queryRaw<{ id: string; month: string; bytes: string }[]>`
      SELECT p."businessId"::text AS id, p.month, p.bytes::text AS bytes FROM vault_peak p
       WHERE p.month < ${thisMonth} AND p.month >= ${VAULT_BILLING_FROM}
         AND NOT EXISTS (SELECT 1 FROM vault_bill v WHERE v."businessId" = p."businessId" AND v.month = p.month)
       ORDER BY p.month, p."businessId" LIMIT 500`;
    let billed = 0;
    let charged = 0;
    for (const t of due) {
      try {
        const r = await this.billOne(t.id, t.month, Number(t.bytes));
        if (r.billed) billed++;
        if (r.charged) charged++;
      } catch (e) {
        this.log.error(`vault bill ${t.id} ${t.month} could not be made: ${String(e)}`);
      }
    }
    return { billed, charged };
  }

  /** One business's bill for one month, from its peak. One row per business and month (a unique key), so a replay or a second worker makes none. */
  async billOne(businessId: string, month: string, peak: number): Promise<{ billed: boolean; charged: boolean; billId: string | null }> {
    const [y, m] = month.split("-").map(Number);
    const start = new Date(Date.UTC(y, m - 1, 1));
    const end = new Date(Date.UTC(y, m, 1) - 1);
    const made = await this.db.$transaction(async (tx) => {
      const biz = await tx.$queryRaw<{ id: string }[]>`SELECT id::text AS id FROM business WHERE id = ${businessId}::uuid FOR UPDATE`;
      if (!biz[0]) return null;
      if (await tx.vaultBill.findUnique({ where: { businessId_month: { businessId, month } } })) return null;
      // the space the business held in that month: the more of the month's first and last moment (a plan that ran out on the 28th still held it)
      const a = (await this.vault.standing(tx, businessId, start)).limitBytes;
      const z = (await this.vault.standing(tx, businessId, end)).limitBytes;
      const allowed = Math.max(a, z);
      const s = await this.vault.standing(tx, businessId, end);
      const blocks = overageBlocks(peak, allowed, s.blockGb * GB);
      const billId = this.ids.id();
      let amount = 0;
      if (blocks > 0) {
        const normal = Math.min(blocks, Math.floor(s.bulkFromGb / s.blockGb));
        const lines: QuoteInput[] = [{ sku: "vault.block", qty: normal }, ...(blocks > normal ? [{ sku: "vault.block-bulk", qty: blocks - normal }] : [])];
        amount = (await this.book.quote(lines, this.clock.now(), { db: tx })).totalKobo;
      }
      await tx.vaultBill.create({
        data: { id: billId, businessId, month, peakBytes: BigInt(peak), allowedBytes: BigInt(allowed), blocks, amountKobo: BigInt(amount), status: blocks > 0 ? "due" : "free", createdAt: this.clock.now() },
      });
      return { billId, blocks };
    });
    if (!made) return { billed: false, charged: false, billId: null };
    if (made.blocks === 0) return { billed: true, charged: false, billId: made.billId };
    // a saved card with renewal on is charged now; otherwise the bill waits on the plan screen
    const biz = await this.db.business.findUnique({ where: { id: businessId }, select: { autoRenew: true, cardAuth: true } });
    if (!biz?.cardAuth || !biz.autoRenew) return { billed: true, charged: false, billId: made.billId };
    const r = await this.payBill(businessId, made.billId, "card");
    return { billed: true, charged: r.state === "paid", billId: made.billId };
  }

  /**
   * Pays one bill: with the saved card when asked and there is one, else by a checkout the owner opens. A bill is paid once: a bill already
   * paid is 409, and a try that is waiting is handed back instead of a second one.
   */
  async payBill(businessId: string, billId: string, how: "card" | "checkout"): Promise<{ state: "paid" | "failed" | "checkout"; reference: string | null; authorizationUrl: string | null }> {
    if (!UUID.test(billId)) throw AppError.notFound("No such bill.");
    const now = this.clock.now();
    const step = await this.db.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<(BizRow & { n: number })[]>`
        SELECT b.id::text AS id, b."accountId"::text AS "accountId", b.plan, b.renews, b."autoRenew", b."cardAuth", b."cardEmail", a.contact,
               b."priceLockedAt", b."priceLockUntil", 0 AS n
          FROM business b LEFT JOIN account a ON a.id = b."accountId" WHERE b.id = ${businessId}::uuid FOR UPDATE OF b`;
      const b = rows[0];
      const bill = await tx.vaultBill.findFirst({ where: { id: billId, businessId } });
      if (!b || !bill) throw AppError.notFound("No such bill.");
      if (bill.status === "paid" || bill.blocks === 0) throw AppError.conflict("bill_not_due", "There is nothing to pay on this bill.");
      const email = b.cardEmail ?? b.contact;
      if (!email || !b.accountId) throw AppError.validation({ email: "Add an email to your account before you pay." });
      const tries = await tx.payment.findMany({ where: { businessId, idempotencyKey: { startsWith: `vault-bill:${billId}:` } }, orderBy: { createdAt: "asc" } });
      if (tries.some((t) => t.status === "succeeded")) throw AppError.conflict("bill_not_due", "This bill is already paid.");
      const waiting = tries.find((t) => (t.status === "pending" || t.status === "started") && now.getTime() - t.createdAt.getTime() < PAYMENTS_ABANDON_AFTER_MINUTES * 60_000);
      if (waiting) return { kind: "waiting" as const, payment: waiting };
      const useCard = how === "card" && !!b.cardAuth;
      const s = await this.vault.standing(tx, businessId, now);
      const normalCap = Math.floor(s.bulkFromGb / s.blockGb);
      const normal = Math.min(bill.blocks, normalCap);
      const lines: QuoteInput[] = [{ sku: "vault.block", qty: normal }, ...(bill.blocks > normal ? [{ sku: "vault.block-bulk", qty: bill.blocks - normal }] : [])];
      const quote = await this.book.quote(lines, now, { db: tx });
      const payment = await this.makePayment(tx, b, { quote, purpose: "vault_space", key: `vault-bill:${billId}:${tries.length + 1}`, request: { purpose: "vault-overage", subjectId: billId }, email });
      return { kind: useCard ? ("card" as const) : ("checkout" as const), payment, code: b.cardAuth, email };
    });
    if (step.kind === "waiting") {
      const url = readOptions(step.payment.options).server.authorizationUrl ?? null;
      if (url) return { state: "checkout", reference: step.payment.providerReference, authorizationUrl: url };
      const done = await this.readOpen(step.payment);
      return { state: done ? "paid" : "failed", reference: step.payment.providerReference, authorizationUrl: null };
    }
    if (step.kind === "card" && step.code) {
      const r = await this.charge(step.payment, step.code, step.email, businessId);
      return { state: r === "charged" ? "paid" : "failed", reference: step.payment.providerReference, authorizationUrl: null };
    }
    try {
      const started = await this.port.start({ reference: step.payment.providerReference, amount: Money.kobo(step.payment.amountKobo), email: step.email, metadata: { paymentId: step.payment.id, purpose: "vault-overage" } });
      const o = readOptions(step.payment.options);
      o.server.authorizationUrl = started.authorizationUrl;
      await this.db.payment.update({ where: { id: step.payment.id }, data: { options: writeOptions(o), updatedAt: this.clock.now() } });
      return { state: "checkout", reference: step.payment.providerReference, authorizationUrl: started.authorizationUrl };
    } catch {
      await this.db.payment.updateMany({ where: { id: step.payment.id, status: "pending" }, data: { status: "failed", updatedAt: this.clock.now() } });
      throw new AppError(502, "payment_provider_unavailable", "We could not reach the payment provider. Try again.");
    }
  }
}
