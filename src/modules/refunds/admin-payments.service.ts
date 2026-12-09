import { Injectable } from "@nestjs/common";
import type { Payment, Prisma } from "@prisma/client";
import { PrismaService } from "../../common/db/prisma.service";
import { AppError } from "../../common/errors/app-error";
import { normaliseEmail } from "../../common/normalise/email";
import { decodeCursor, Page, toPage } from "../../common/pagination/cursor";
import { toWireInstant } from "../../common/time/time";
import { maskEmail } from "../../common/normalise/mask-email";
import { PaymentsService, refundDueWords } from "../payments/payments.service";
import { readOptions } from "../payments/payment-options";
import { refundView } from "./refund-wire";
import { PAYMENT_GROUPS, PAYMENT_GROUP_KEYS, type PaymentGroup } from "./payment-state-words";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FLAG = /^[a-z][a-z0-9_]{0,63}$/;

export interface AdminPaymentsQuery {
  cursor?: string;
  limit: number;
  /** A payment reference, a wish number or the payer's email. */
  q?: string;
  /** Only payments carrying this flag ("refund_due": paid, granted nothing, waiting for a refund). */
  flag?: string;
  /** Only payments reading as this state: a payment's own state, or "refund-started" or "refund-waiting" (what the row says). */
  state?: string;
  /** DF3: only payments in one of the four State chips: paid, failed, refund-started or refunded (payment-state-words.ts). */
  group?: string;
}

/** DF3: how many payments each State chip holds for the same search and flag, and how many there are in all. */
export interface AdminPaymentCounts {
  all: number;
  paid: number;
  failed: number;
  refundStarted: number;
  refunded: number;
}

/** The states a payment can read as (its status as the wire spells it, then the two a refund gives it). */
export const PAYMENT_STATES = ["started", "pending", "succeeded", "failed", "abandoned", "refunded", "partly-refunded", "refund-started", "refund-waiting"] as const;

type PaymentView = ReturnType<PaymentsService["view"]>;
export type AdminPayment = Omit<PaymentView, "state"> & {
  state: string;
  idempotencyKey: string;
  accountId: string | null;
  businessId: string | null;
  person: string;
  personName: string;
  payerContact: string | null;
  flags: string[];
  /** Why a refund is due, in a plain sentence (empty unless the payment is marked refund due). */
  refundDue: string;
  record: number;
  ref: string;
  reason: string;
  /** The wish number of the wish this payment was for, when it was for one. */
  wish?: string;
  options: Record<string, unknown>;
};

const PAYMENT_STATE_STARTED = "refund-started";
const PAYMENT_STATE_WAITING = "refund-waiting";

/**
 * Staff read of payments (E-84, E-85) and the refund's effect on how one reads. The payer's email is always masked. The detail adds
 * the payment's ledger rows, its refunds (with what staff were told: a provider refusal, what could not be taken back) and the
 * provider events stored for it (type and outcome, never the body).
 */
@Injectable()
export class AdminPaymentsService {
  constructor(
    private readonly db: PrismaService,
    private readonly payments: PaymentsService,
  ) {}

  async list(q: AdminPaymentsQuery): Promise<Page<AdminPayment>> {
    const where = await this.base(q);
    if (q.state !== undefined) where.push(await this.stateWhere(q.state));
    if (q.group !== undefined) where.push(await this.groupWhere(q.group));
    if (q.cursor !== undefined) {
      const c = decodeCursor(q.cursor);
      if (typeof c.key !== "string" || !UUID.test(c.id)) throw AppError.validation({ cursor: "Must be a cursor from a previous page." });
      where.push({ id: { lt: c.id } });
    }
    const rows = await this.db.payment.findMany({ where: { AND: where }, orderBy: { id: "desc" }, take: q.limit + 1 });
    const page = toPage(rows, q.limit, (p) => ({ key: "id", id: p.id }));
    const marks = await this.refundMarks(page.items.map((p) => p.id));
    const people = await this.people(page.items);
    const wishes = await this.wishNumbers(page.items);
    return { items: page.items.map((p) => this.present(p, people, marks.get(p.id), wishes)), nextCursor: page.nextCursor };
  }

  /** The search and the flag: what every read of the list (rows and counts) starts from. */
  private async base(q: Pick<AdminPaymentsQuery, "q" | "flag">): Promise<Prisma.PaymentWhereInput[]> {
    const where: Prisma.PaymentWhereInput[] = [];
    if (q.flag !== undefined) {
      if (!FLAG.test(q.flag)) throw AppError.validation({ flag: "Not a flag name." });
      where.push({ flags: { has: q.flag } });
    }
    if (q.q !== undefined && q.q.trim() !== "") where.push(await this.search(q.q.trim()));
    return where;
  }

  /** DF3: the rows of one State chip: every state the chip holds (payment-state-words.ts). */
  private async groupWhere(group: string): Promise<Prisma.PaymentWhereInput> {
    if (!PAYMENT_GROUP_KEYS.includes(group as PaymentGroup)) throw AppError.validation({ group: `Must be one of ${PAYMENT_GROUP_KEYS.join(", ")}.` });
    return { OR: await Promise.all(PAYMENT_GROUPS[group as PaymentGroup].map((s) => this.stateWhere(s))) };
  }

  /** DF3: the number on each State chip for this search and flag, counted in the database by the same filters the rows use. */
  async counts(q: Pick<AdminPaymentsQuery, "q" | "flag">): Promise<AdminPaymentCounts> {
    const base = await this.base(q);
    const n = async (extra?: Prisma.PaymentWhereInput) => this.db.payment.count({ where: { AND: extra ? [...base, extra] : base } });
    const of = async (g: PaymentGroup) => n(await this.groupWhere(g));
    const [all, paid, failed, refundStarted, refunded] = await Promise.all([n(), of("paid"), of("failed"), of("refund-started"), of("refunded")]);
    return { all, paid, failed, refundStarted, refunded };
  }

  /** HQ-staff: a state filter as the list's own rows read: a refund sent or waiting takes the row's state over its status. */
  private async stateWhere(state: string): Promise<Prisma.PaymentWhereInput> {
    if (!(PAYMENT_STATES as readonly string[]).includes(state)) throw AppError.validation({ state: `Must be one of ${PAYMENT_STATES.join(", ")}.` });
    const idsOf = async (status: ("sent" | "requested" | "approved")[]) =>
      (await this.db.refund.findMany({ where: { status: { in: status } }, select: { paymentId: true }, distinct: ["paymentId"] })).map((r) => r.paymentId);
    const started = await idsOf(["sent"]);
    if (state === "refund-started") return { id: { in: started } };
    const waiting = (await idsOf(["requested", "approved"])).filter((id) => !started.includes(id));
    if (state === "refund-waiting") return { id: { in: waiting } };
    return { status: state.replace("-", "_") as Prisma.PaymentWhereInput["status"], id: { notIn: [...started, ...waiting] } };
  }

  async detail(reference: string) {
    const p = await this.db.payment.findUnique({ where: { providerReference: reference } });
    if (!p) throw AppError.notFound("No such payment.");
    const [refunds, ledger, events, people, wishes] = await Promise.all([
      this.db.refund.findMany({ where: { paymentId: p.id }, orderBy: { id: "asc" } }),
      this.db.ledgerEntry.findMany({ where: { paymentId: p.id }, orderBy: { id: "asc" } }),
      this.db.webhookEvent.findMany({
        where: { OR: [{ payload: { path: ["data", "reference"], equals: reference } }, { payload: { path: ["data", "transaction_reference"], equals: reference } }] },
        orderBy: { createdAt: "asc" },
      }),
      this.people([p]),
      this.wishNumbers([p]),
    ]);
    const mark = (await this.refundMarks([p.id])).get(p.id);
    const notes = await this.db.auditEntry.findMany({
      where: { subjectType: "refund", subjectId: { in: refunds.map((r) => r.id) } },
      orderBy: { id: "asc" },
    });
    const view = this.present(p, people, mark, wishes);
    const lastReason = [...notes].reverse().find((n) => n.actorType === "staff")?.reason;
    return {
      ...view,
      reason: lastReason ?? "",
      ledger: ledger.map((l) => ({
        id: l.id,
        journalId: l.journalId,
        account: l.account.replace("_", "-"),
        direction: l.direction,
        amountKobo: Number(l.amountKobo),
        refundId: l.refundId,
        memo: l.memo,
        createdAt: toWireInstant(l.createdAt),
      })),
      refunds: refunds.map((r) => ({
        ...refundView(r),
        // PP3: the refund's own `note` column holds the last system note; the audit rows are the history it came from
        notes: (() => {
          const own = notes.filter((n) => n.subjectId === r.id && n.actorType === "system").map((n) => ({ action: n.action, text: n.reason ?? "", at: toWireInstant(n.createdAt) }));
          return own.length || !r.note ? own : [{ action: "refund.note", text: r.note, at: toWireInstant(r.updatedAt) }];
        })(),
      })),
      events: events.map((e) => ({ id: e.id, type: e.type, outcome: e.outcome, processedAt: e.processedAt ? toWireInstant(e.processedAt) : null, createdAt: toWireInstant(e.createdAt) })),
    };
  }

  /** A reference or a wish number or an email: the three ways staff find a payment. */
  private async search(q: string): Promise<Prisma.PaymentWhereInput> {
    if (q.includes("@")) {
      const email = normaliseEmail(q);
      if (!email) throw AppError.validation({ q: "That is not an email address." });
      const accounts = await this.db.account.findMany({ where: { contact: email }, select: { id: true }, take: 50 });
      return { OR: [{ payerContact: email }, { accountId: { in: accounts.map((a) => a.id) } }] };
    }
    const wishes = await this.db.wish.findMany({ where: { no: q }, select: { id: true }, take: 50 });
    return { OR: [{ providerReference: q }, { subjectId: { in: wishes.map((w) => w.id) } }] };
  }

  /**
   * The ONE place a payment's staff state is decided (DF3): a refund sent reads "started"; one asked for and not yet sent (and none sent)
   * reads "waiting". The list, the one-payment read, the detail and the answer to the refund POST all take their state from this.
   */
  private async refundMarks(ids: string[]): Promise<Map<string, "started" | "waiting">> {
    const rows = await this.db.refund.findMany({ where: { paymentId: { in: ids }, status: { in: ["sent", "requested", "approved"] } }, select: { paymentId: true, status: true } });
    const out = new Map<string, "started" | "waiting">();
    for (const r of rows) {
      if (r.status === "sent") out.set(r.paymentId, "started");
      else if (!out.has(r.paymentId)) out.set(r.paymentId, "waiting");
    }
    return out;
  }

  private async people(rows: Payment[]): Promise<Map<string, { contact: string | null; name: string | null }>> {
    const accountIds = [...new Set(rows.map((p) => p.accountId).filter((v): v is string => v !== null))];
    const accounts = await this.db.account.findMany({ where: { id: { in: accountIds } }, select: { id: true, contact: true, name: true } });
    return new Map(accounts.map((a) => [a.id, { contact: a.contact, name: a.name }]));
  }

  private async wishNumbers(rows: Payment[]): Promise<Map<string, string>> {
    const ids = [...new Set(rows.map((p) => p.subjectId).filter((v): v is string => v !== null && UUID.test(v)))];
    const wishes = await this.db.wish.findMany({ where: { id: { in: ids } }, select: { id: true, no: true } });
    return new Map(wishes.flatMap((w) => (w.no ? [[w.id, w.no] as [string, string]] : [])));
  }

  private present(p: Payment, people: Map<string, { contact: string | null; name: string | null }>, mark: "started" | "waiting" | undefined, wishes: Map<string, string>): AdminPayment {
    const v = this.payments.view(p);
    const who = p.accountId ? people.get(p.accountId) : undefined;
    const contact = who?.contact ?? p.payerContact ?? null;
    const wish = p.subjectId ? wishes.get(p.subjectId) : undefined;
    return {
      ...v,
      state: mark === "started" ? PAYMENT_STATE_STARTED : mark === "waiting" ? PAYMENT_STATE_WAITING : v.state,
      idempotencyKey: p.idempotencyKey,
      accountId: p.accountId,
      businessId: p.businessId,
      person: contact ? maskEmail(contact) : "",
      personName: who?.name ?? "",
      payerContact: p.payerContact ? maskEmail(p.payerContact) : null,
      flags: p.flags,
      refundDue: mark !== "started" && p.status === "succeeded" ? refundDueWords(p.flags) : "", // FB05: only while the refund is due and not started
      record: v.amountKobo,
      ref: p.providerReference,
      reason: "",
      ...(wish ? { wish } : {}),
      options: { request: readOptions(p.options).request },
    };
  }

  /** E-86's answer: the payment as it reads now (the same state the list and the detail give it). */
  async byReference(reference: string): Promise<AdminPayment> {
    const p = await this.db.payment.findUnique({ where: { providerReference: reference } });
    if (!p) throw AppError.notFound("No such payment.");
    return this.present(p, await this.people([p]), (await this.refundMarks([p.id])).get(p.id), await this.wishNumbers([p]));
  }
}
