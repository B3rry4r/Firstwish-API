import { Injectable, OnModuleInit } from "@nestjs/common";
import { Prisma, type ConciergeOrder as OrderRow } from "@prisma/client";
import { lockAccount } from "../../common/db/account-lock";
import { PrismaService } from "../../common/db/prisma.service";
import { AppError } from "../../common/errors/app-error";
import { Clock } from "../../common/ports/clock.port";
import { IdGenerator } from "../../common/ports/ids.port";
import { decodeCursor, Page, toPage } from "../../common/pagination/cursor";
import { toWireInstant } from "../../common/time/time";
import { fullEmailOf, likeLiteral, searchWord } from "../../common/normalise/search-word";
import type { ConciergeOrder, ConciergeOrderFile, InvoiceFile, ConciergeOrderFiles, ConciergeOrderWish as OrderWish, Maker } from "../../contracts";
import { AuditActor, AuditService, requireReason } from "../audit/audit.service";
import { FulfilmentRegistry, type FulfilmentContext } from "../payments/fulfilment.registry";
import { flagRefundDue } from "../refunds/refund-due";
import { EntitlementsService } from "../price-book/entitlements.service";
import { NoticesService } from "../notices/notices.service";
import { InvoicesService } from "../pro-business/invoices.service";
import { PriceBookService } from "../price-book/price-book.service";
import { discounted } from "../price-book/price-math";
import { vatBasisPoints, vatInside } from "../payments/ledger";
import { ShowingLink } from "../showing/showing-link";
import { BusinessOf } from "../people/business-of";
import { ReceiverActivityService } from "../public-wishes/receiver-activity.service";
import { readLimits } from "../price-book/book-limits";
import { WishesService } from "../wishes/wishes.service";
import { WishLifecycleService } from "../wishes/wish-lifecycle.service";
import { canMove, dueAtFor, OPEN, stateOf, UUID } from "./order-state";
import { checkSheet, cleanName, namesFault, type SheetCheck, type SheetFormat } from "./names-sheet";
import { orderFileLimits, orderFileRows, releaseOrderFiles, type OrderFileRow } from "../stored-files/order-files";
import { SignedUrlsService } from "../stored-files/signed-urls.service";
import { PHOTO_NOT_SHOWN_CODE } from "../stored-files/photo-cleaner";

const SECTION = "/admin/concierge";
const SKU = "concierge.single";
/** OW8 (lead default): the most orders one account may have open and not yet paid. */
const MAX_UNPAID = 3;
type Tx = Prisma.TransactionClient;

/** The staff caller: who they are and what they may see (A9: a maker sees only the orders given to them). */
export interface StaffCaller {
  staffId: string;
  roles: string[];
}
const seesAll = (c: StaffCaller): boolean => c.roles.includes("owner") || c.roles.includes("ops");
/** HY4: the roles that may read payments (E-84) are the ones that see an order's payment id and provider reference. */
const readsPayments = (c: StaffCaller): boolean => c.roles.some((r) => r === "owner" || r === "ops" || r === "finance");
/** The order number staff see is "C-" and the last six characters of the id; a search by it (or by a part of it) is a match on those characters. */
const ORDER_NO = /^(?:c-?)?([0-9a-f]{1,6})$/i;

interface Ext {
  orderId: string;
  amountKobo: bigint;
  listKobo: bigint;
  paymentId: string | null;
  paidAt: Date | null;
  dueAt: Date | null;
  givenAt: Date | null;
  deliveredAt: Date | null;
  cancelledAt: Date | null;
}

/**
 * Concierge orders (B19). One order is priced from the price book when it is placed and keeps that price (its own row), is paid
 * through the payments start, and is made by one maker. Every change runs in one transaction under the order's row lock.
 */
@Injectable()
export class ConciergeService implements OnModuleInit {
  constructor(
    private readonly db: PrismaService,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
    private readonly audit: AuditService,
    private readonly book: PriceBookService,
    private readonly entitlements: EntitlementsService,
    private readonly businesses: BusinessOf,
    private readonly activity: ReceiverActivityService,
    private readonly registry: FulfilmentRegistry,
    private readonly notices: NoticesService,
    private readonly invoices: InvoicesService,
    private readonly wishes: WishesService,
    private readonly lifecycle: WishLifecycleService,
    private readonly signed: SignedUrlsService,
    private readonly showing: ShowingLink,
  ) {}

  onModuleInit(): void {
    // the payments start asks first (GG3): only the buyer's own open order, at the price the payment would charge
    this.registry.onStart(async (accountId, request, _skus, tx, quote) => {
      if (request.purpose !== "concierge") return;
      if (!accountId) throw AppError.validation({ subjectId: "Name one of your own Concierge orders." });
      const orderId = request.subjectId ?? "";
      // CB1: the order's row is locked, so two starts for it cannot both go past the check below
      const rows = UUID.test(orderId)
        ? await tx.$queryRaw<{ status: string; count: number; amountKobo: bigint; listKobo: bigint }[]>`
            SELECT o.status::text AS status, o.count, e."amountKobo", e."listKobo" FROM concierge_order o JOIN concierge_order_ext e ON e."orderId" = o.id
             WHERE o.id = ${orderId}::uuid AND o."accountId" = ${accountId}::uuid FOR UPDATE OF o`
        : [];
      const o = rows[0];
      if (!o) throw AppError.validation({ subjectId: "Name one of your own Concierge orders." });
      if (o.status !== "brief" && o.status !== "quoted") throw AppError.conflict("order_not_payable", "This order is paid for or finished.");
      const pending = await tx.payment.findFirst({ where: { purpose: "concierge", subjectId: orderId, accountId, status: "pending" }, orderBy: { id: "desc" }, select: { id: true } });
      if (pending) return { existingPaymentId: pending.id };
      // CA1: the charge is the order's own stored price (count x unit, the Pass holder's discount, or the staff quote), never a unit price
      if (o.amountKobo <= 0n || o.amountKobo > BigInt(Number.MAX_SAFE_INTEGER)) throw AppError.validation({ subjectId: "This order's price cannot be paid yet." });
      const total = Number(o.amountKobo);
      const list = Number(o.listKobo);
      quote.lines = [{ sku: SKU, name: quote.lines[0]?.name ?? "Concierge", qty: o.count, listKobo: Math.floor(list / o.count), unitKobo: Math.floor(total / o.count), totalKobo: total, discounted: total !== list }];
      quote.totalKobo = total;
      quote.listTotalKobo = list;
    });
    // after the purchases line records the grant, the order becomes paid in the same payment transaction
    const prior = this.registry.get(SKU);
    this.registry.replace(SKU, async (ctx) => {
      await prior?.(ctx);
      await this.settle(ctx);
    });
  }

  // ---------------------------------------------------------------- the customer

  /**
   * E-40: places an order. The price comes from the price book, never from the request. G7: a sheet of names is two to 500 names and the count is
   * the number of names (a count that says otherwise is refused); a single wish may name its one. At most 3 orders wait for payment per account.
   */
  async place(accountId: string, body: { brief: string; count: number; kind: string; rush?: boolean; names?: string[] }): Promise<ConciergeOrder> {
    if (body.rush === true) throw AppError.validation({ rush: "Rush is not sold." });
    const kind = body.kind === "list" ? "list" : "single";
    if (kind === "single" && body.count !== 1) throw AppError.validation({ count: "One wish is one. Choose a list for more." });
    if (kind === "list" && body.count < 2) throw AppError.validation({ count: "A list is two wishes or more." });
    if (kind === "list" && (!Array.isArray(body.names) || body.names.length === 0)) throw new AppError(422, "names_needed", "The sheet has no names. Add at least two.", { names: "The sheet has no names. Add at least two." });
    const names = body.names === undefined ? null : body.names.map(cleanName);
    if (names) {
      if (kind === "single" && names.length > 1) throw AppError.validation({ names: "One wish has one name. Choose a list for more." });
      if (kind === "list" && names.length === 0) throw AppError.validation({ names: "The sheet has no names. Add at least two." });
      if (kind === "list" && names.length < 2) throw AppError.validation({ names: "A sheet of one name is a single wish. Order a single wish, or add more names." });
      const why = namesFault(names);
      if (why) throw AppError.validation({ names: why });
      if (kind === "list" && body.count !== names.length) throw AppError.validation({ count: `The sheet has ${names.length} names, so the order is for ${names.length} wishes.` });
    }
    const now = this.clock.now();
    const id = this.ids.id();
    const orderId = await this.db.$transaction(async (tx) => {
      await lockAccount(tx, accountId);
      // OW8: at most 3 open Concierge orders that are not paid (the 4th waits until one is paid or cancelled)
      const waiting = await tx.conciergeOrder.count({ where: { accountId, status: { in: ["brief", "quoted"] } } });
      if (waiting >= MAX_UNPAID) throw AppError.conflict("too_many_unpaid", `You already have ${MAX_UNPAID} Concierge orders waiting for payment. Pay for one or cancel one, then order again.`);
      const quote = await this.book.quote([{ sku: SKU, qty: body.count }], now, { db: tx });
      const pass = await this.hasPass(tx, accountId, now);
      const percent = pass ? (await this.entitlements.row(tx)).conciergePassDiscountPercent : 0;
      const amount = discounted(BigInt(quote.totalKobo), percent);
      const businessId = await this.businesses.find(accountId, tx);
      await tx.conciergeOrder.create({
        data: { id, accountId, businessId, kind, count: body.count, rush: false, brief: body.brief.trim(), status: "brief", createdAt: now },
      });
      await tx.$executeRaw`INSERT INTO concierge_order_ext ("orderId", "amountKobo", "listKobo", "createdAt")
                           VALUES (${id}::uuid, ${amount}, ${BigInt(quote.listTotalKobo)}, ${now})`;
      if (names?.length) await tx.conciergeOrderName.createMany({ data: names.map((name, i) => ({ orderId: id, pos: i + 1, name })) });
      return id;
    });
    return this.one({ accountId }, orderId);
  }

  /** G7: what the buyer's sheet looks like before the order is placed (row by row, with the reason for each refused row). Nothing is stored. */
  checkNames(body: { format: string; text?: string; data?: string }): SheetCheck {
    return checkSheet(body.format as SheetFormat, body.text, body.data);
  }

  /**
   * G7: the buyer's invoice for a paid order, as a page the browser saves: the lines, the VAT inside the total (the price book's rate, as the
   * payment's invoice computes it) and the total. A business's order shows the number of the invoice written when it was paid; a person's
   * order is numbered by the order. Only the buyer's own paid order; another's, or one not paid, is 404.
   */
  async invoiceOwn(accountId: string, id: string): Promise<InvoiceFile> {
    if (!UUID.test(id)) throw AppError.notFound();
    const o = await this.db.conciergeOrder.findFirst({ where: { id, accountId }, include: { account: { select: { name: true } }, business: { select: { name: true, business: true } } } });
    const ext = o ? (await this.db.$queryRaw<{ paymentId: string | null; paidAt: Date | null }[]>`SELECT "paymentId"::text AS "paymentId", "paidAt" FROM concierge_order_ext WHERE "orderId" = ${id}::uuid`)[0] : undefined;
    if (!o || !ext?.paymentId || !ext.paidAt) throw AppError.notFound();
    const pay = await this.db.payment.findUniqueOrThrow({ where: { id: ext.paymentId } });
    const no = o.invoiceId ? ((await this.db.invoice.findUnique({ where: { id: o.invoiceId }, select: { no: true } }))?.no ?? "") : "";
    const number = no || `C-${o.id.replace(/-/g, "").slice(-6).toUpperCase()}`;
    const bps = vatBasisPoints((await this.entitlements.row(this.db)).vatRate);
    const lines = (Array.isArray(pay.lines) ? (pay.lines as { sku?: string; name?: string; qty?: number; totalKobo?: number }[]) : []).map((l) => ({ sku: l.sku ?? "", what: l.name ?? l.sku ?? "Concierge", qty: l.qty ?? 1, amount: l.totalKobo ?? 0 }));
    const carries = new Set((await this.db.price.findMany({ where: { version: pay.priceBookVersion, sku: { in: lines.map((l) => l.sku) }, vatIncluded: true }, select: { sku: true } })).map((p) => p.sku));
    const vat = lines.reduce((n, l) => (carries.has(l.sku) && l.amount > 0 ? n + vatInside(BigInt(l.amount), bps) : n), 0n);
    const total = Number(pay.amountKobo);
    const void_ = o.status === "refunded";
    const esc = (t: string): string => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
    const naira = (kobo: number): string => `NGN ${(kobo / 100).toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const to = o.business?.business ?? o.business?.name ?? o.account.name ?? "";
    const rows = lines.map((l) => `<tr><td>${esc(l.what)}${l.qty > 1 ? ` x ${l.qty}` : ""}</td><td class="n">${esc(naira(l.amount))}</td></tr>`).join("");
    const text = [
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Invoice ${esc(number)}</title>`,
      `<style>body{font:16px/1.5 system-ui,sans-serif;max-width:640px;margin:32px auto;padding:0 16px}td{padding:6px 0}.n{text-align:right}.stamp{display:inline-block;border:2px solid #c8693a;color:#c8693a;padding:2px 10px;border-radius:6px}.void{color:#8a1f1f;border-color:#8a1f1f}</style></head><body>`,
      `<h1>Invoice ${esc(number)}</h1>${void_ ? `<p class="stamp void">Void</p>` : `<p class="stamp">Paid</p>`}`,
      `<p>Date: ${esc(ext.paidAt.toISOString().slice(0, 10))}${to ? `<br>To: ${esc(to)}` : ""}</p>`,
      `<table>${rows}<tr><td>VAT included in the total</td><td class="n">${esc(naira(Number(vat)))}</td></tr><tr><td><b>Total</b></td><td class="n"><b>${esc(naira(total))}</b></td></tr></table>`,
      `<p>Firstwish Concierge</p></body></html>`,
    ].join("");
    return { name: `invoice-${number}.html`, type: "text/html", text };
  }

  async readOwn(accountId: string, id: string): Promise<ConciergeOrder> {
    return this.one({ accountId }, id);
  }

  async listOwn(accountId: string, q: { cursor?: string; limit?: number }): Promise<Page<ConciergeOrder>> {
    return this.page({ accountId }, q);
  }

  /** The customer cancels an order that has not been given to a maker yet. After payment the payment is marked refund_due. */
  async cancelOwn(accountId: string, id: string): Promise<ConciergeOrder> {
    await this.db.$transaction(async (tx) => {
      await lockAccount(tx, accountId);
      const o = await this.lock(tx, id, { accountId });
      if (o.status === "making" || o.status === "given") throw AppError.conflict("order_with_maker", "This order is already with a maker. Ask Firstwish to cancel it.");
      await this.cancelLocked(tx, o, null, null);
    });
    return this.one({ accountId }, id);
  }

  /** IC7 (E-281): the files the buyer gave with this order, theirs only; another buyer's order is 404. */
  async filesOwn(accountId: string, id: string): Promise<ConciergeOrderFiles> {
    if (!UUID.test(id)) throw AppError.notFound();
    if (!(await this.db.conciergeOrder.findFirst({ where: { id, accountId }, select: { id: true } }))) throw AppError.notFound();
    return this.filesWire(id, await orderFileRows(this.db, id), false);
  }

  // ---------------------------------------------------------------- staff

  /**
   * IC7 (E-279): the buyer's files for this order, for the order's maker (the owner reads any order). A maker reads only an order given to them and only
   * while it is with them (given or being made): another maker's order, one that has moved on, and any other order is 404. A signed read comes with
   * each file that is ready; a file still screening or refused has none.
   */
  async filesStaff(c: StaffCaller, id: string): Promise<ConciergeOrderFiles> {
    await this.makersOrder(this.db, c, id);
    return this.filesWire(id, await orderFileRows(this.db, id, { forStaff: true }), true);
  }

  private async makersOrder(db: PrismaService | Tx, c: StaffCaller, id: string): Promise<OrderRow> {
    if (!UUID.test(id)) throw AppError.notFound();
    const owner = c.roles.includes("owner");
    const o = await db.conciergeOrder.findFirst({ where: { id, ...(owner ? {} : { makerId: c.staffId }) } });
    if (!o || (!owner && o.status !== "given" && o.status !== "making")) throw AppError.notFound();
    return o;
  }

  private async filesWire(orderId: string, rows: OrderFileRow[], signedReads: boolean): Promise<ConciergeOrderFiles> {
    const items: ConciergeOrderFile[] = [];
    for (const r of rows) {
      const item: ConciergeOrderFile = { id: r.id, kind: r.kind, contentType: r.contentType, bytes: r.bytes, seconds: r.seconds, status: r.status as ConciergeOrderFile["status"], inWish: r.inWish, createdAt: toWireInstant(r.createdAt) };
      if (signedReads) {
        const read = r.status === "ready" ? await this.signed.signedPhoto({ fileId: r.id }, { type: "allowed" }).catch((e: unknown) => { if (e instanceof AppError && e.code === PHOTO_NOT_SHOWN_CODE) return null; throw e; }) : null; // IM1: a picture the server cannot open has no address
        item.url = read?.read.url ?? null;
        item.expiresAt = read?.read.expiresAt ?? null;
        if (read?.variants) item.variants = read.variants; // IM4
      }
      items.push(item);
    }
    return { items, nextCursor: null, limits: await orderFileLimits(this.db, orderId) };
  }

  /**
   * IC7 (E-280): the order's maker (or the owner) adds ready files of this order to the wish being made for it, while the order is with them. A file that is
   * not this order's, not ready, or named twice is 422 with words; a wish of another order, the buyer's own, or one already delivered is 404. The files stay
   * the buyer's, under the buyer's name, and stay listed for the order.
   */
  async addFiles(c: StaffCaller, id: string, wishId: string, body: { reason: string; fileIds: string[] }, actor: AuditActor): Promise<ConciergeOrderFiles> {
    const reason = requireReason(body.reason);
    const first = await this.makersOrder(this.db, c, id);
    if (!UUID.test(wishId)) throw AppError.notFound();
    const fileIds = [...new Set(body.fileIds.map((f) => f.trim().toLowerCase()))];
    await this.db.$transaction(async (tx) => {
      await lockAccount(tx, first.accountId);
      const o = await this.lock(tx, id, c.roles.includes("owner") ? {} : { makerId: c.staffId });
      if (o.status !== "given" && o.status !== "making") throw AppError.notFound();
      const tied = await tx.wish.findFirst({ where: { id: wishId, conciergeOrderId: id, erasedAt: null, removedAt: null, conciergeOrderWishByWish: null }, select: { id: true } });
      if (!tied) throw AppError.notFound();
      const rows = new Map((await orderFileRows(tx, id, { forStaff: true })).map((r) => [r.id, r]));
      const bad = fileIds.filter((f) => !rows.has(f));
      if (bad.length) throw AppError.validation({ fileIds: `Not a file of this order: ${bad.slice(0, 3).join(", ")}.` });
      const waiting = fileIds.filter((f) => rows.get(f)?.status !== "ready");
      if (waiting.length) throw AppError.validation({ fileIds: `Not ready yet: ${waiting.slice(0, 3).join(", ")}. A file is ready once it has been checked.` });
      const photos = fileIds.filter((f) => rows.get(f)?.kind === "photo");
      const voices = fileIds.filter((f) => rows.get(f)?.kind === "voice");
      await this.wishes.addOrderFilesIn(tx, o.accountId, wishId, photos, voices);
      await this.audit.write(tx, { actor, section: SECTION, action: "concierge.add-files", target: { type: "ConciergeOrder", id }, reason, changedFields: ["wishes"] });
    });
    return this.filesWire(id, await orderFileRows(this.db, id, { forStaff: true }), true);
  }

  async staffRead(c: StaffCaller, id: string): Promise<ConciergeOrder> {
    return this.one(seesAll(c) ? {} : { makerId: c.staffId }, id, readsPayments(c));
  }

  /**
   * E-37 (HY2): `q` matches the order number (or a part of it), who ordered (the name of the person, the business name, or the person's whole
   * email address: a part of an address matches nothing), a name on the order (the receivers of the wishes delivered for it) and the brief.
   * A maker's list is still only their own orders, searched or not.
   */
  async staffList(c: StaffCaller, q: { cursor?: string; limit?: number; q?: string }): Promise<Page<ConciergeOrder>> {
    const word = searchWord(q.q);
    const match = word ? await this.matching(word) : null;
    return this.page({ ...(seesAll(c) ? {} : { makerId: c.staffId }), ...(match ? { match } : {}) }, q, readsPayments(c));
  }

  private async matching(word: string): Promise<Prisma.ConciergeOrderWhereInput> {
    const like = { contains: likeLiteral(word), mode: "insensitive" as const };
    const email = fullEmailOf(word);
    const byEmail = email
      ? (await this.db.$queryRaw<{ id: string }[]>`
          SELECT o.id::text AS id FROM concierge_order o JOIN account a ON a.id = o."accountId" WHERE lower(a.contact) = lower(${email})`).map((r) => r.id)
      : [];
    const hex = ORDER_NO.exec(word)?.[1]?.toLowerCase();
    const byNumber = hex
      ? (await this.db.$queryRaw<{ id: string }[]>`SELECT id::text AS id FROM concierge_order WHERE right(replace(id::text, '-', ''), 6) LIKE ${`%${hex}`}`).map((r) => r.id)
      : [];
    return {
      OR: [
        ...(byNumber.length ? [{ id: { in: byNumber } }] : []),
        { account: { name: like } },
        { business: { name: like } },
        { brief: like },
        ...(byEmail.length ? [{ id: { in: byEmail } }] : []),
        { conciergeOrderWishByOrder: { some: { wish: { name: like } } } },
      ],
    };
  }

  /**
   * E-270 (HZ2): the wishes delivered under this order, as id, wish number and the receiver's first name. Nothing of the buyer's other wishes,
   * in any state: a buyer with none delivered gets an empty list. A maker reads only an order given to them; another maker's or an unknown
   * order is 404.
   */
  async staffWishes(c: StaffCaller, id: string): Promise<Page<OrderWish>> {
    if (!UUID.test(id)) throw AppError.notFound();
    const o = await this.db.conciergeOrder.findFirst({ where: { id, ...(seesAll(c) ? {} : { makerId: c.staffId }) } });
    if (!o) throw AppError.notFound();
    const delivered = await this.db.conciergeOrderWish.findMany({ where: { orderId: o.id }, select: { wishId: true } });
    // HZ2: the wishes made through the order that are not delivered yet are the order's too (the maker's list shows them)
    const tied = await this.db.wish.findMany({ where: { conciergeOrderId: o.id, erasedAt: null, removedAt: null }, select: { id: true } });
    const rows = await this.db.wish.findMany({
      where: { id: { in: [...new Set([...delivered.map((d) => d.wishId), ...tied.map((t) => t.id)])] } },
      select: { id: true, no: true, name: true },
      orderBy: { id: "asc" },
      take: 1000,
    });
    return { items: rows.map((w) => ({ id: w.id, no: w.no ?? "", firstName: (w.name ?? "").trim().split(/\s+/)[0] ?? "" })), nextCursor: null };
  }

  /**
   * E-273 (HZ2): "make the wish": the order's maker (or the owner) starts a wish in the buyer's name. It is the buyer's, tied to this order, and the buyer
   * sees nothing of it (no list, no read) until the order is delivered; the maker writes it through the wish routes while the order is with them. At most
   * the order's count of wishes is made (delivered ones included). Another maker's order, and an order that is not with a maker, cannot take one.
   */
  async makeWish(c: StaffCaller, id: string, body: { reason: string; kind: string; occasion: string; name: string }, actor: AuditActor): Promise<OrderWish> {
    const reason = requireReason(body.reason);
    if (!UUID.test(id)) throw AppError.notFound();
    const mine = c.roles.includes("owner") ? {} : { makerId: c.staffId };
    const wishId = await this.db.$transaction(async (tx) => {
      const o = await this.lock(tx, id, mine);
      if (o.status !== "given" && o.status !== "making") throw AppError.conflict("order_not_being_made", "Wishes are made while the order is with a maker.");
      const [n] = await tx.$queryRaw<{ n: number }[]>`SELECT count(*)::int AS n FROM wish WHERE "conciergeOrderId" = ${id}::uuid AND "erasedAt" IS NULL AND "removedAt" IS NULL`;
      if ((n?.n ?? 0) >= o.count) throw AppError.conflict("order_wishes_made", `This order is for ${o.count} wish${o.count === 1 ? "" : "es"}, and they are all made.`);
      const made = await this.wishes.createForOrderIn(tx, { orderId: id, accountId: o.accountId, businessId: o.businessId, kind: body.kind, occasion: body.occasion, name: body.name });
      await this.audit.write(tx, { actor, section: SECTION, action: "concierge.make-wish", target: { type: "ConciergeOrder", id }, reason, changedFields: ["wishes"] });
      return made;
    });
    const w = await this.db.wish.findUniqueOrThrow({ where: { id: wishId }, select: { id: true, no: true, name: true } });
    return { id: w.id, no: w.no ?? "", firstName: (w.name ?? "").trim().split(/\s+/)[0] ?? "" };
  }

  /** E-36: open orders due by the end of the window (the week by default), late ones first. */
  async due(c: StaffCaller, q: { from?: string; to?: string; cursor?: string; limit?: number }): Promise<Page<ConciergeOrder>> {
    const now = this.clock.now();
    const day = (d: Date) => d.toISOString().slice(0, 10);
    const weekEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + (7 - ((now.getUTCDay() + 6) % 7))));
    const to = q.to ?? day(new Date(weekEnd.getTime() - 86_400_000));
    if (q.from && q.from > to) throw AppError.validation({ from: "Must not be after the end date." });
    const until = new Date(Date.parse(`${to}T00:00:00.000Z`) + 86_400_000);
    const limit = Math.min(Math.max(q.limit ?? 20, 1), 50);
    const pos = q.cursor ? decodeCursor(q.cursor) : null;
    const maker = seesAll(c) ? Prisma.empty : Prisma.sql`AND o."makerId" = ${c.staffId}::uuid`;
    const from = q.from ? Prisma.sql`AND e."dueAt" >= ${new Date(`${q.from}T00:00:00.000Z`)}` : Prisma.empty;
    const after = pos ? Prisma.sql`AND (e."dueAt", o.id) > (${new Date(String(pos.key))}, ${pos.id}::uuid)` : Prisma.empty;
    const rows = await this.db.$queryRaw<{ id: string; dueAt: Date }[]>`
      SELECT o.id::text AS id, e."dueAt" FROM concierge_order o JOIN concierge_order_ext e ON e."orderId" = o.id
       WHERE o.status IN ('paid', 'making') AND e."dueAt" IS NOT NULL AND e."dueAt" < ${until} ${from} ${maker} ${after}
       ORDER BY e."dueAt", o.id LIMIT ${limit + 1}`;
    const page = toPage(rows, limit, (r) => ({ key: r.dueAt.toISOString(), id: r.id }));
    const orders = await this.db.conciergeOrder.findMany({ where: { id: { in: page.items.map((r) => r.id) } } });
    const byId = new Map(orders.map((o) => [o.id, o]));
    const items = await this.wire(page.items.map((r) => byId.get(r.id)).filter((o): o is OrderRow => !!o), readsPayments(c), false, true);
    return { items, nextCursor: page.nextCursor };
  }

  /** E-69: the makers and how many open orders each has (a maker sees only themselves). */
  async makers(c: StaffCaller, q: { cursor?: string; limit?: number }): Promise<Page<Maker>> {
    const limit = Math.min(Math.max(q.limit ?? 20, 1), 50);
    const pos = q.cursor ? decodeCursor(q.cursor) : null;
    const rows = await this.db.staffAccount.findMany({
      where: { roles: { has: "maker" }, status: "active", ...(seesAll(c) ? {} : { id: c.staffId }), ...(pos ? { id: { gt: pos.id } } : {}) },
      orderBy: { id: "asc" },
      take: limit + 1,
    });
    const page = toPage(rows, limit, (r) => ({ key: 0, id: r.id }));
    const open = await this.db.conciergeOrder.groupBy({
      by: ["makerId"],
      where: { makerId: { in: page.items.map((r) => r.id) }, status: { in: ["paid", "given", "making"] } },
      _count: { _all: true },
    });
    const n = new Map(open.map((r) => [r.makerId, r._count._all]));
    return { items: page.items.map((r) => ({ id: r.id, name: r.name, open: n.get(r.id) ?? 0 })), nextCursor: page.nextCursor };
  }

  /** E-35: ops or owner set a price on an order that is not paid yet. */
  async quote(id: string, body: { quoteKobo: number; reason: string }, actor: AuditActor): Promise<ConciergeOrder> {
    const reason = requireReason(body.reason);
    if (!Number.isSafeInteger(body.quoteKobo) || body.quoteKobo < 0) throw AppError.validation({ quoteKobo: "Must be a whole number of kobo, 0 or more." });
    await this.db.$transaction(async (tx) => {
      const o = await this.lock(tx, id, {});
      if (!canMove(o.status, "quoted")) throw AppError.conflict("order_not_quotable", "Only an order that is not paid yet can be priced.");
      // CB5: while a payment for this order is pending its price cannot move (the start's own check locked this row first, so the two never pass each other)
      const pending = await tx.payment.findFirst({ where: { purpose: "concierge", subjectId: id, status: "pending" }, select: { id: true } });
      if (pending) throw AppError.conflict("payment_pending", "A payment for this order is under way. Try again when it ends.");
      // CB3 (PROVISIONAL): a quote is at most 100 times the order's list price
      const list = (await tx.$queryRaw<{ listKobo: bigint }[]>`SELECT "listKobo" FROM concierge_order_ext WHERE "orderId" = ${id}::uuid`)[0]?.listKobo ?? 0n;
      if (BigInt(body.quoteKobo) > list * 100n) throw AppError.validation({ quoteKobo: "A price is at most 100 times the list price of this order." });
      await tx.conciergeOrder.update({ where: { id }, data: { quoteKobo: BigInt(body.quoteKobo), status: "quoted" } });
      await tx.$executeRaw`UPDATE concierge_order_ext SET "amountKobo" = ${BigInt(body.quoteKobo)} WHERE "orderId" = ${id}::uuid`;
      await this.audit.write(tx, { actor, section: SECTION, action: "concierge.quote", target: { type: "ConciergeOrder", id }, reason, changedFields: ["quoteKobo", "status"] });
    });
    return this.one({}, id, true);
  }

  /**
   * E-39: gives a paid order to a maker, or gives it again to another with a reason. Two staff giving at once: the order is read
   * before the lock and checked again under it, so the one that finds the order changed since it looked gets 409 order_changed.
   */
  async give(id: string, body: { maker?: string; makerId?: string; expectedMaker?: string; reason?: string }, actor: AuditActor): Promise<ConciergeOrder> {
    const reason = requireReason(body.reason);
    const makerId = (body.makerId ?? body.maker ?? "").trim();
    if (!UUID.test(makerId)) throw AppError.validation({ maker: "Pick a maker." });
    if (!UUID.test(id)) throw AppError.notFound();
    // HG1: the maker the staff member saw on the order ("" when it had none); the give is refused when the order's maker is another
    if (typeof body.expectedMaker !== "string") throw AppError.validation({ expectedMaker: "Send the maker you saw on this order, or an empty value when it had none." });
    const expected = body.expectedMaker.trim().toLowerCase();
    if (expected !== "" && !UUID.test(expected)) throw AppError.validation({ expectedMaker: "Send the maker you saw on this order, or an empty value when it had none." });
    const seen = await this.db.conciergeOrder.findUnique({ where: { id }, select: { status: true, makerId: true } });
    if (!seen) throw AppError.notFound();
    await this.db.$transaction(async (tx) => {
      const o = await this.lock(tx, id, {});
      if (o.status !== seen.status || (o.makerId ?? "") !== expected) throw AppError.conflict("order_changed", "Someone else changed this order. Look again.");
      if (!canMove(o.status, "given")) throw AppError.conflict("order_not_paid", "Only a paid order can be given to a maker.");
      const maker = await tx.staffAccount.findUnique({ where: { id: makerId } });
      if (!maker || maker.status !== "active" || !maker.roles.includes("maker")) throw AppError.validation({ maker: "Pick a maker." });
      if (o.makerId === makerId) throw AppError.conflict("already_with_maker", "This order is already with that maker.");
      await tx.conciergeOrder.update({ where: { id }, data: { makerId, status: "given" } });
      await tx.$executeRaw`UPDATE concierge_order_ext SET "givenAt" = ${this.clock.now()} WHERE "orderId" = ${id}::uuid`;
      await this.audit.write(tx, {
        actor, section: SECTION, action: o.makerId ? "concierge.give-again" : "concierge.give", target: { type: "ConciergeOrder", id }, reason,
        changedFields: ["makerId", "status"],
      });
    });
    return this.one({}, id, true);
  }

  /** E-34: the order's own maker (or the owner) marks it delivered with the wishes made. They must be real wishes of the buyer. */
  async deliver(c: StaffCaller, id: string, body: { reason: string; wishIds?: string[] }, actor: AuditActor): Promise<ConciergeOrder> {
    const reason = requireReason(body.reason);
    if (!UUID.test(id)) throw AppError.notFound();
    const mine = seesAll(c) ? {} : { makerId: c.staffId };
    const typed = [...new Set((body.wishIds ?? []).map((w) => w.trim().toLowerCase()))];
    if (typed.some((w) => !UUID.test(w))) throw AppError.validation({ wishIds: "Name wishes by their ids." });
    await this.db.$transaction(async (tx) => {
      const o = await this.lock(tx, id, mine);
      if (!canMove(o.status, "delivered")) throw AppError.conflict("order_not_being_made", "Only an order that is with a maker can be delivered.");
      // HZ2: delivery takes the wishes made through the order, and the wishes named by id (older orders) as before
      const tied = await tx.wish.findMany({ where: { conciergeOrderId: id, erasedAt: null, removedAt: null, conciergeOrderWishByWish: null }, select: { id: true } });
      const wishIds = [...new Set([...typed, ...tied.map((t) => t.id)])];
      if (!wishIds.length) throw AppError.validation({ wishIds: "Name the wishes made, or make them through the order first." });
      if (wishIds.length > o.count) throw AppError.validation({ wishIds: `This order is for ${o.count} wish${o.count === 1 ? "" : "es"}.` });
      const wishes = await tx.wish.findMany({
        // IC4: only wishes tied to THIS order, or the buyer's own wishes tied to no order, never a wish being made for another order
        where: { id: { in: wishIds }, accountId: o.accountId, erasedAt: null, removedAt: null, status: { in: ["sealed", "live"] }, OR: [{ conciergeOrderId: null }, { conciergeOrderId: id }], ...(o.businessId ? { businessId: o.businessId } : {}) },
        select: { id: true },
      });
      if (wishes.length !== wishIds.length) {
        const drafts = await tx.wish.findMany({ where: { id: { in: wishIds }, accountId: o.accountId, status: "draft", OR: [{ conciergeOrderId: null }, { conciergeOrderId: id }] }, select: { id: true } });
        if (drafts.length) throw AppError.validation({ wishIds: `A draft is not made yet: ${drafts.map((d) => d.id).join(", ")}. Seal it first.` });
        throw AppError.validation({ wishIds: "Every wish must be one made for this order's buyer." });
      }
      const now = this.clock.now();
      try {
        for (const w of wishIds) {
          await tx.$executeRaw`INSERT INTO concierge_order_wish ("orderId", "wishId", "deliveredAt") VALUES (${id}::uuid, ${w}::uuid, ${now})`;
        }
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError || (e as { code?: string }).code === "P2010") {
          throw AppError.validation({ wishIds: "A wish is delivered for one order only." });
        }
        throw e;
      }
      // IE1: a wish delivered is the buyer's to publish themselves: no Now Showing row of it (or ask for one) goes public at delivery
      await this.showing.showing.dropForWishes(tx, wishIds);
      await tx.conciergeOrder.update({ where: { id }, data: { status: "delivered" } });
      await tx.$executeRaw`UPDATE concierge_order_ext SET "deliveredAt" = ${now} WHERE "orderId" = ${id}::uuid`;
      // CA3: one email to the customer, once per order (the key), counting the wishes and naming no receiver
      // IC7: the files the wish uses stay with the wish; the buyer's other files for the order go
      await releaseOrderFiles(tx, this.ids, id, now, { keepUsed: true });
      await this.notices.send(tx, {
        template: "concierge-delivered", toAccountId: o.accountId, key: `concierge-delivered:${id}`,
        data: { count: `${wishIds.length} wish${wishIds.length === 1 ? "" : "es"}` },
      });
      await this.audit.write(tx, { actor, section: SECTION, action: "concierge.deliver", target: { type: "ConciergeOrder", id }, reason, changedFields: ["status", "wishes"] });
    });
    return this.one({}, id, readsPayments(c));
  }

  /** Staff (ops, owner) cancel an order from any state that is not an end, with a reason and an audit row. */
  async cancelStaff(id: string, body: { reason?: string }, actor: AuditActor): Promise<ConciergeOrder> {
    const reason = requireReason(body.reason);
    await this.db.$transaction(async (tx) => {
      const o = await this.lock(tx, id, {});
      await this.cancelLocked(tx, o, actor, reason);
    });
    return this.one({}, id, true);
  }

  // ---------------------------------------------------------------- inside

  private async cancelLocked(tx: Tx, o: OrderRow, actor: AuditActor | null, reason: string | null): Promise<void> {
    if (!canMove(o.status, "cancelled")) throw AppError.conflict("order_ended", "This order is already finished.");
    const now = this.clock.now();
    await tx.conciergeOrder.update({ where: { id: o.id }, data: { status: "cancelled" } });
    const ext = (await tx.$queryRaw<Ext[]>`UPDATE concierge_order_ext SET "cancelledAt" = ${now} WHERE "orderId" = ${o.id}::uuid RETURNING "paymentId"::text AS "paymentId"`)[0];
    // HZ2: a wish half made through the order was never delivered: it goes with the order (the buyer never saw it)
    const half = await tx.wish.findMany({ where: { conciergeOrderId: o.id, erasedAt: null, conciergeOrderWishByWish: null }, select: { id: true } });
    for (const w of half) {
      const locked = await this.lifecycle.lock(tx, w.id);
      // a draft is taken down first (the lifecycle erases a wish that was made or removed), then erased
      if (locked.status === "draft") await this.lifecycle.move(tx, locked, "taken_down", { cause: "order.cancel" });
      await this.lifecycle.move(tx, await this.lifecycle.lock(tx, w.id), "erased", { cause: "order.cancel" });
    }
    // IC7: every file the buyer gave with the order goes (the wish half made is erased above)
    await releaseOrderFiles(tx, this.ids, o.id, now, { keepUsed: false });
    // paid: a person sends the refund, so the payment says so (the refund itself is not made here)
    if (ext?.paymentId) {
      await flagRefundDue(tx, ext.paymentId, "concierge_cancelled");
    }
    if (actor) {
      await this.audit.write(tx, { actor, section: SECTION, action: "concierge.cancel", target: { type: "ConciergeOrder", id: o.id }, reason, changedFields: ["status"] });
    }
  }

  /** The paid line: the order moves to paid with the payment named on it, once. A payment that cannot be matched is flagged for a refund. */
  private async settle(ctx: FulfilmentContext): Promise<void> {
    const { tx, payment } = ctx;
    const orderId = ctx.request.subjectId ?? payment.subjectId ?? "";
    const refuse = async (why: string) => {
      await flagRefundDue(tx, payment.id, why);
    };
    if (!UUID.test(orderId)) return refuse("order_missing");
    const rows = await tx.$queryRaw<OrderRow[]>`SELECT * FROM concierge_order WHERE id = ${orderId}::uuid FOR UPDATE`;
    if (!rows[0]) return refuse("order_missing");
    const ext = (await tx.$queryRaw<Ext[]>`SELECT "orderId"::text AS "orderId", "amountKobo", "paymentId"::text AS "paymentId" FROM concierge_order_ext WHERE "orderId" = ${orderId}::uuid`)[0];
    if (ext?.paymentId === payment.id) return;
    const o = await tx.conciergeOrder.findUniqueOrThrow({ where: { id: orderId } });
    if (!ext || o.accountId !== payment.accountId) return refuse("order_not_payers");
    if (!canMove(o.status, "paid")) return refuse("order_not_open");
    if (ext.amountKobo !== payment.amountKobo) return refuse("amount_mismatch");
    const now = this.clock.now();
    // HW6: one source: the book's lifecycle row says how many hours one wish takes
    const dueAt = dueAtFor(o.kind, now, (await readLimits(tx)).conciergeDeliveryHours);
    await tx.conciergeOrder.update({ where: { id: orderId }, data: { status: "paid", deliverBy: dueAt } });
    await tx.$executeRaw`UPDATE concierge_order_ext SET "paymentId" = ${payment.id}::uuid, "paidAt" = ${now}, "dueAt" = ${dueAt} WHERE "orderId" = ${orderId}::uuid`;
    // CA3 (T-40): a business's order leaves an invoice, linked on the order; a person's payment names no business and leaves none.
    const invoiceId = await this.invoices.issue(tx, payment);
    if (invoiceId) await tx.conciergeOrder.update({ where: { id: orderId }, data: { invoiceId } });
  }

  /** Locks the order's row (FOR UPDATE) when it matches the filter; a miss is 404, a uuid that is not one is 404. */
  private async lock(tx: Tx, id: string, where: { accountId?: string; makerId?: string }): Promise<OrderRow> {
    if (!UUID.test(id)) throw AppError.notFound();
    const acc = where.accountId ? Prisma.sql`AND "accountId" = ${where.accountId}::uuid` : Prisma.empty;
    const mk = where.makerId ? Prisma.sql`AND "makerId" = ${where.makerId}::uuid` : Prisma.empty;
    const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id::text AS id FROM concierge_order WHERE id = ${id}::uuid ${acc} ${mk} FOR UPDATE`;
    if (!rows[0]) throw AppError.notFound();
    return tx.conciergeOrder.findUniqueOrThrow({ where: { id } });
  }

  private async hasPass(tx: Tx, accountId: string, now: Date): Promise<boolean> {
    const rows = await tx.$queryRaw<{ n: number }[]>`
      SELECT 1 AS n FROM pass_membership p WHERE p."accountId" = ${accountId}::uuid AND p.state = 'active' AND p.since <= ${now}::timestamptz
         AND (("validUntil" #>> '{}'))::timestamptz > ${now}::timestamptz LIMIT 1`;
    return rows.length > 0;
  }

  private async one(where: { accountId?: string; makerId?: string }, id: string, withPayment = false, withNames = true): Promise<ConciergeOrder> {
    if (!UUID.test(id)) throw AppError.notFound();
    const row = await this.db.conciergeOrder.findFirst({ where: { id, ...where } });
    if (!row) throw AppError.notFound();
    return (await this.wire([row], withPayment, withNames, !where.accountId))[0]; // staff reads have no accountId in the scope; the buyer's own always do
  }

  private async page(where: { accountId?: string; makerId?: string; match?: Prisma.ConciergeOrderWhereInput }, q: { cursor?: string; limit?: number }, withPayment = false): Promise<Page<ConciergeOrder>> {
    const limit = Math.min(Math.max(q.limit ?? 20, 1), 50);
    const pos = q.cursor ? decodeCursor(q.cursor) : null;
    const { match, ...scope } = where;
    const rows = await this.db.conciergeOrder.findMany({ where: { ...scope, ...(match ? { AND: [match] } : {}), ...(pos ? { id: { lt: pos.id } } : {}) }, orderBy: { id: "desc" }, take: limit + 1 });
    const page = toPage(rows, limit, (r) => ({ key: 0, id: r.id }));
    return { items: await this.wire(page.items, withPayment, false, !where.accountId), nextCursor: page.nextCursor };
  }

  /** G7: each name of the sheet with its wish's state. A wish is matched to the name it was made for, else the wishes left go to the names left in order. */
  private report(
    names: { pos: number; name: string }[],
    wishIds: string[],
    rows: Map<string, { id: string; name: string | null; status: string; openedAt: Date | null }>,
    acts: Map<string, { opens: number; plays: number; reactions: Record<string, number>; favourites: number; shares: number }>,
  ): unknown[] {
    const norm = (t: string | null): string => cleanName(t ?? "").toLowerCase();
    const free = [...wishIds];
    const taken = new Map<number, string>();
    for (const n of names) {
      const at = free.findIndex((w) => norm(rows.get(w)?.name ?? null) === norm(n.name));
      if (at >= 0) taken.set(n.pos, free.splice(at, 1)[0]);
    }
    for (const n of names) if (!taken.has(n.pos) && free.length) taken.set(n.pos, free.shift() as string);
    return names.map((n) => {
      const wishId = taken.get(n.pos) ?? null;
      const a = wishId ? acts.get(wishId) : undefined;
      const w = wishId ? rows.get(wishId) : undefined;
      const opens = a?.opens ?? 0;
      const plays = a?.plays ?? 0;
      const reacted = Object.values(a?.reactions ?? {}).reduce((x, y) => x + y, 0) + (a?.favourites ?? 0);
      const wasOpened = opens > 0 || plays > 0 || (w?.openedAt ?? null) !== null;
      const wasSent = wasOpened || (a?.shares ?? 0) > 0 || w?.status === "live" || w?.status === "resting";
      const state = !wishId ? "waiting" : reacted > 0 ? "reacted" : wasOpened ? "opened" : wasSent ? "sent" : "ready";
      return { pos: n.pos, name: n.name, state, wishId, opens, reactions: reacted };
    });
  }

  /**
   * The orders on the wire. `record` is the report: for each delivered wish whether it was opened (counted from the receiver's opens).
   * `names` (G7, one order read alone): the sheet's names, each with how far its wish has come: waiting (not made yet), ready (made and delivered), sent
   * (shown or shared), opened (the receiver opened it) or reacted (the receiver reacted or kept it), counted from the rows the API already records.
   * `staff` adds paidAt, givenAt, deliveredAt and cancelledAt (staff reads only). `withPayment` (HY4) adds the payment's id and provider reference: only the staff roles that may read payments ask for it.
   */
  private async wire(rows: OrderRow[], withPayment = false, withNames = false, staff = false): Promise<ConciergeOrder[]> {
    if (!rows.length) return [];
    const ids = rows.map((r) => r.id);
    const now = this.clock.now();
    const exts = await this.db.$queryRaw<Ext[]>`
      SELECT "orderId"::text AS "orderId", "amountKobo", "listKobo", "paymentId"::text AS "paymentId", "paidAt", "dueAt", "givenAt", "deliveredAt", "cancelledAt"
        FROM concierge_order_ext WHERE "orderId" = ANY(${ids}::uuid[])`;
    const ext = new Map(exts.map((e) => [e.orderId, e]));
    const links = await this.db.$queryRaw<{ orderId: string; wishId: string; deliveredAt: Date | null }[]>`
      SELECT "orderId"::text AS "orderId", "wishId"::text AS "wishId", "deliveredAt" FROM concierge_order_wish WHERE "orderId" = ANY(${ids}::uuid[]) ORDER BY "deliveredAt", "wishId"`;
    const wishIds = links.map((l) => l.wishId);
    const [acts, opened, makers, businesses] = await Promise.all([
      this.activity.summary(wishIds),
      this.db.wish.findMany({ where: { id: { in: wishIds } }, select: { id: true, openedAt: true, name: true, status: true } }),
      this.db.staffAccount.findMany({ where: { id: { in: rows.map((r) => r.makerId).filter((m): m is string => !!m) } }, select: { id: true, name: true } }),
      this.db.business.findMany({ where: { id: { in: rows.map((r) => r.businessId).filter((b): b is string => !!b) } }, select: { id: true, name: true } }),
    ]);
    const payIds = withPayment ? exts.flatMap((e) => (e.paymentId ? [e.paymentId] : [])) : [];
    const refs = new Map((payIds.length ? await this.db.payment.findMany({ where: { id: { in: payIds } }, select: { id: true, providerReference: true } }) : []).map((p) => [p.id, p.providerReference]));
    const firstOpen = new Map(opened.map((w) => [w.id, w.openedAt]));
    const sheet = withNames
      ? await this.db.conciergeOrderName.findMany({ where: { orderId: { in: ids } }, orderBy: [{ orderId: "asc" }, { pos: "asc" }] })
      : [];
    const wishRow = new Map(opened.map((w) => [w.id, w]));
    const makerName = new Map(makers.map((m) => [m.id, m.name]));
    const bizName = new Map(businesses.map((b) => [b.id, b.name]));
    return rows.map((r): ConciergeOrder => {
      const e = ext.get(r.id);
      const mine = links.filter((l) => l.orderId === r.id).map((l) => {
        const a = acts.get(l.wishId);
        const first = firstOpen.get(l.wishId) ?? null;
        return { wishId: l.wishId, deliveredAt: l.deliveredAt ? toWireInstant(l.deliveredAt) : null, opened: (a?.opens ?? 0) > 0 || (a?.plays ?? 0) > 0 || first !== null, opens: a?.opens ?? 0, plays: a?.plays ?? 0, firstOpenedAt: first ? toWireInstant(first) : null };
      });
      const open = OPEN.includes(r.status);
      const dueAt = e?.dueAt ?? null;
      const at = (d: Date | null | undefined) => (d ? toWireInstant(d) : null);
      const wire: ConciergeOrder & { dueAt: string | null; late: boolean; wishIds: string[] } = {
        accountId: r.accountId,
        amount: Number(r.quoteKobo ?? e?.amountKobo ?? 0n),
        brief: r.brief,
        businessId: r.businessId,
        count: r.count,
        createdAt: toWireInstant(r.createdAt),
        deliverBy: dueAt ? toWireInstant(dueAt) : null,
        due: [],
        from: (r.businessId ? bizName.get(r.businessId) : null) ?? "Customer",
        id: r.id,
        invoiceId: r.invoiceId,
        kind: r.kind,
        makerId: r.makerId,
        makerName: (r.makerId ? makerName.get(r.makerId) : null) ?? "",
        names: withNames ? this.report(sheet.filter((n) => n.orderId === r.id), mine.map((m) => m.wishId), wishRow, acts) : [],
        namesFileId: r.namesFileId,
        nextDate: null,
        occasion: "",
        person: null,
        placed: toWireInstant(r.createdAt),
        quoteKobo: r.quoteKobo === null ? null : Number(r.quoteKobo),
        reason: "",
        record: mine,
        reportFileId: r.reportFileId,
        rush: false,
        shape: r.kind,
        state: stateOf(r.status),
        status: r.status,
        to: toWireInstant(dueAt ?? r.createdAt),
        updatedAt: toWireInstant(r.updatedAt),
        dueAt: dueAt ? toWireInstant(dueAt) : null,
        late: open && dueAt !== null && dueAt.getTime() < now.getTime(),
        wishIds: mine.map((m) => m.wishId),
      };
      if (staff) Object.assign(wire, { paidAt: at(e?.paidAt), givenAt: at(e?.givenAt), deliveredAt: at(e?.deliveredAt), cancelledAt: at(e?.cancelledAt) }); // staff reads only: a buyer's own read keeps the base keys
      if (withPayment) {
        wire.paymentId = e?.paymentId ?? null;
        wire.paymentReference = e?.paymentId ? (refs.get(e.paymentId) ?? null) : null;
      }
      return wire;
    });
  }
}
