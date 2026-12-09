import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { bearer } from "../../people/tests/b12-kit";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { SettlementService } from "../../payments/settlement.service";
import { PriceBookService } from "../../price-book/price-book.service";
import { PlanBillingService, RENEW_RETRY_MS } from "../plan-billing.service";
import { overageBlocks } from "../vault-overage";
import { RUN } from "../../../../test/kit/unique";
import { holdSettingLockForFile } from "../../../../test/kit/setting-lock";

const ROOT = join(__dirname, "../../../..");
const ids = new UuidV7Maker();
const DAY = 86_400_000;
const CARD = { code: "AUTH_standin_1", reusable: true, last4: "4081", brand: "visa", expMonth: "12", expYear: "2030" };
let seq = 0;

// The price book (its offer and its versions) is shared by every spec in the run: a file that changes the offer holds this lock, so this one reads a book that is not moving.
holdSettingLockForFile();

/** G6: Pro billing: the card saved with the first payment, renewal by charging it, three months ahead, the price lock, Vault overage bills. Stand-in provider only. */
describe("G6 Pro billing", () => {
  let t: TestApp;
  let db: PrismaService;
  let settle: SettlementService;
  let billing: PlanBillingService;
  let book: PriceBookService;
  const at = (iso: string): void => t.clock.set(new Date(iso));

  beforeAll(async () => {
    t = await createTestApp({ now: new Date("2027-01-10T09:00:00.000Z") });
    db = t.app.get(PrismaService);
    settle = t.app.get(SettlementService);
    billing = t.app.get(PlanBillingService);
    book = t.app.get(PriceBookService);
    const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
  });
  afterAll(() => t.close());
  beforeEach(() => {
    t.payments.chargeAnswer = "success";
    t.payments.charged.length = 0;
  });

  async function owner() {
    const accountId = ids.next();
    await db.account.create({ data: { id: accountId, contact: `g6-${RUN}-${++seq}@example.com`, sides: ["person", "business"], lastSide: "person" } });
    const token = `g6-${accountId}`;
    t.tokens.set(token, { kind: "user", accountId, sides: ["person", "business"] });
    const businessId = ids.next();
    await db.business.create({ data: { id: businessId, accountId, name: "Studio", business: "Studio" } });
    return { accountId, token, businessId };
  }
  const start = (token: string, body: Record<string, unknown>) => t.http().post("/v1/payments").set(bearer(token)).set("Idempotency-Key", `g6-${RUN}-${++seq}-key`).send({ purpose: "pro-plan", key: "starter", ...body });
  /** Pays the plan the way the checkout would: Paystack says success (with the card when paid by card), and the settle path runs. */
  async function pay(token: string, body: Record<string, unknown> = {}, card: typeof CARD | null = CARD) {
    const s = await start(token, body);
    expect(s.status).toBe(201);
    const ref = s.body.payment.reference as string;
    const p = await db.payment.findUniqueOrThrow({ where: { providerReference: ref } });
    const r = await settle.settle({ reference: ref, status: "success", amountKobo: p.amountKobo, currency: "NGN", paidAt: t.clock.now(), channel: card ? "card" : "bank_transfer", authorization: card });
    expect(r.outcome).toBe("fulfilled");
    return { ref, payment: p };
  }
  const biz = (id: string) => db.business.findUniqueOrThrow({ where: { id } });
  const price = async (qty = 1, when = t.clock.now()) => (await book.quote([{ sku: "pro.starter", qty }], when)).totalKobo;

  it("1. the first card payment saves the card and renews by it; the card code is never left on the payment or shown", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    const { payment } = await pay(o.token);
    const b = await biz(o.businessId);
    expect(b).toMatchObject({ cardAuth: CARD.code, cardLast4: "4081", autoRenew: true });
    expect(JSON.stringify((await db.payment.findUniqueOrThrow({ where: { id: payment.id } })).options)).not.toContain(CARD.code);
    const read = await t.http().get("/v1/business/plan").set(bearer(o.token));
    expect(read.status).toBe(200);
    expect(read.body.billing.card).toEqual({ last4: "4081", brand: "visa", exp: "12/2030" });
    expect(read.body.billing.renewsByCard).toBe(true);
    expect(JSON.stringify(read.body)).not.toContain(CARD.code);
  });

  it("2. a payment by transfer saves no card", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    await pay(o.token, {}, null);
    expect(await biz(o.businessId)).toMatchObject({ cardAuth: null, autoRenew: false });
  });

  it("3. renewal charges the saved card once, three days before the end; a replay and two workers at once make one payment", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    await pay(o.token);
    const first = (await biz(o.businessId)).renews as Date;
    at(new Date(first.getTime() - 4 * DAY).toISOString());
    expect(await billing.renewOne(o.businessId)).toBe("not_due");
    at(new Date(first.getTime() - 2 * DAY).toISOString());
    const out = await Promise.all([billing.renewOne(o.businessId), billing.renewOne(o.businessId), billing.renewOne(o.businessId)]);
    expect(out.every((x) => x === "charged" || x === "pending")).toBe(true); // the others read the first one's try, they never charge
    expect(await billing.renewOne(o.businessId)).toBe("not_due"); // its end moved on a month
    await billing.sweepRenewals();
    const renewalsOf = await db.payment.findMany({ where: { businessId: o.businessId, idempotencyKey: { startsWith: "renew:" } } });
    const mine = t.payments.charged.filter((c) => c.reference === `fw-${(renewalsOf as { id: string }[])[0]?.id}`);
    expect(mine).toHaveLength(1);
    expect(mine[0].authorizationCode).toBe(CARD.code);
    const b = await biz(o.businessId);
    expect(b.renews?.toISOString()).toBe(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, first.getUTCDate(), first.getUTCHours(), first.getUTCMinutes(), first.getUTCSeconds(), first.getUTCMilliseconds())).toISOString());
    const renewals = await db.payment.findMany({ where: { businessId: o.businessId, idempotencyKey: { startsWith: "renew:" } } });
    expect(renewals).toHaveLength(1);
    expect(renewals[0].status).toBe("succeeded");
    expect(Number.isInteger(Number(renewals[0].amountKobo))).toBe(true);
    // a receipt was queued for it like any settled payment
    expect(await db.messageDelivery.count({ where: { idempotencyKey: `receipt:${renewals[0].id}` } })).toBe(1);
  });

  it("4. a failed charge is tried again later (three tries, a day apart), then the plan ends in words and renewal stops", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    await pay(o.token);
    const end = (await biz(o.businessId)).renews as Date;
    t.payments.chargeAnswer = "failed";
    at(new Date(end.getTime() - 3 * DAY + 1000).toISOString());
    expect(await billing.renewOne(o.businessId)).toBe("failed");
    expect(await billing.renewOne(o.businessId)).toBe("skipped"); // too soon for another try
    at(new Date(end.getTime() - 3 * DAY + 1000 + RENEW_RETRY_MS + 1000).toISOString());
    expect(await billing.renewOne(o.businessId)).toBe("failed");
    at(new Date(end.getTime() - 3 * DAY + 1000 + 2 * (RENEW_RETRY_MS + 1000)).toISOString());
    expect(await billing.renewOne(o.businessId)).toBe("failed");
    at(new Date(end.getTime() - 3 * DAY + 1000 + 3 * (RENEW_RETRY_MS + 1000)).toISOString());
    expect(await billing.renewOne(o.businessId)).toBe("skipped"); // three tries are all there are
    expect(t.payments.charged).toHaveLength(3);
    expect((await biz(o.businessId)).renews?.getTime()).toBe(end.getTime()); // nothing was added
    at(new Date(end.getTime() + 1000).toISOString());
    await billing.sweepRenewals();
    const b = await biz(o.businessId);
    expect(b.autoRenew).toBe(false);
    expect(b.cardAuth).toBe(CARD.code); // the card stays until the owner removes it
    const read = await t.http().get("/v1/business/plan").set(bearer(o.token));
    expect(read.body.live).toBe(false);
    expect(read.body.billing.renewalWords).toMatch(/could not charge your card ending 4081, so your plan ended on/);
    expect(t.payments.charged).toHaveLength(3);
  });

  it("5. a charge whose answer was lost is read again, never charged twice", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    await pay(o.token);
    const end = (await biz(o.businessId)).renews as Date;
    at(new Date(end.getTime() - 2 * DAY).toISOString());
    t.payments.chargeAnswer = "throw";
    expect(await billing.renewOne(o.businessId)).toBe("pending");
    t.payments.chargeAnswer = "success";
    // the provider has no record of the reference (the call never got there): the try stays waiting, no second charge is made at once
    expect(await billing.renewOne(o.businessId)).toBe("pending");
    expect(t.payments.charged).toHaveLength(1);
  });

  it("6. a card removed, renewal stopped, or a plan cancelled: the job charges nothing", async () => {
    at("2027-03-01T09:00:00.000Z");
    const a = await owner();
    const b = await owner();
    const c = await owner();
    for (const x of [a, b, c]) await pay(x.token);
    const end = (await biz(a.businessId)).renews as Date;
    await t.http().post("/v1/business/plan/billing").set(bearer(a.token)).send({ action: "remove-card" }).expect(200);
    await t.http().post("/v1/business/plan/billing").set(bearer(b.token)).send({ action: "stop-renewal" }).expect(200);
    await db.business.update({ where: { id: c.businessId }, data: { plan: null, renews: null } }); // the plan was cancelled (refunded)
    at(new Date(end.getTime() - 2 * DAY).toISOString());
    for (const x of [a, b, c]) expect(await billing.renewOne(x.businessId)).toBe("skipped");
    await billing.sweepRenewals();
    expect(t.payments.charged).toHaveLength(0);
    expect(await biz(a.businessId)).toMatchObject({ cardAuth: null, cardLast4: null, autoRenew: false });
    expect((await biz(b.businessId)).cardAuth).toBe(CARD.code);
    // only the owner may choose
    const other = await owner();
    await t.http().post("/v1/business/plan/billing").set(bearer(other.token)).send({ action: "bogus" }).expect(422);
    // renewal can start again while a card is saved, and not without one
    await t.http().post("/v1/business/plan/billing").set(bearer(b.token)).send({ action: "start-renewal" }).expect(200);
    expect((await biz(b.businessId)).autoRenew).toBe(true);
    await t.http().post("/v1/business/plan/billing").set(bearer(a.token)).send({ action: "start-renewal" }).expect(422);
  });

  it("7. three months ahead: three times the month's price, by transfer only, adds three months", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    await start(o.token, { packs: 3 }).then((r) => expect(r.status).toBe(422)); // by card is refused
    await start(o.token, { packs: 2, way: "transfer" }).then((r) => expect(r.status).toBe(422));
    const s = await start(o.token, { packs: 3, way: "transfer" });
    expect(s.status).toBe(201);
    expect(s.body.payment.amountKobo).toBe((await price()) * 3);
    const ref = s.body.payment.reference as string;
    const p = await db.payment.findUniqueOrThrow({ where: { providerReference: ref } });
    await settle.settle({ reference: ref, status: "success", amountKobo: p.amountKobo, currency: "NGN", paidAt: t.clock.now(), channel: "bank_transfer" });
    const b = await biz(o.businessId);
    expect(b.renews?.toISOString()).toBe("2027-06-01T09:00:00.000Z");
    expect(b.cardAuth).toBeNull();
    // a second three-month payment while the plan is live adds three more months from its end
    const again = await pay(o.token, { packs: 3, way: "transfer" }, null);
    expect(again.payment.amountKobo).toBe(p.amountKobo);
    expect((await biz(o.businessId)).renews?.toISOString()).toBe("2027-09-01T09:00:00.000Z");
    const read = await t.http().get("/v1/business/plan").set(bearer(o.token));
    expect(read.body.offers[0].threeMonthsKobo).toBe(read.body.offers[0].priceKobo * 3);
    // offers three-month words: they name the three-month end, not the one-month end
    const o0 = read.body.offers[0] as { threeMonthsWords: string; threeMonthsRunsUntil: string; words: string };
    expect(o0.threeMonthsWords.toLowerCase()).toContain("three months");
    const end3 = new Date(o0.threeMonthsRunsUntil).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    expect(o0.threeMonthsWords).toContain(end3);
    expect(o0.words).not.toContain(end3);
    expect(o0.threeMonthsWords).not.toBe(o0.words);
  });

  it("8. price lock edges: 30 and 31 January keep the price, 1 February does not; renewals use it for 12 months", async () => {
    const join = async (iso: string) => {
      at(iso);
      const o = await owner();
      const was = await price();
      await pay(o.token);
      return { o, was, b: await biz(o.businessId) };
    };
    const a = await join("2027-01-30T09:00:00.000Z");
    expect(a.b.priceLockedAt?.toISOString()).toBe("2027-01-30T09:00:00.000Z");
    expect(a.b.priceLockUntil?.toISOString()).toBe("2028-01-30T09:00:00.000Z");
    const c = await join("2027-01-31T21:00:00.000Z"); // still the 31st in Lagos, promotion on
    expect(c.b.priceLockedAt).not.toBeNull();
    const d = await join("2027-02-01T09:00:00.000Z");
    expect(d.b.priceLockedAt).toBeNull();
    expect(d.was).toBeGreaterThan(a.was);
    // a renewal in March, after the promotion, charges the joining price; one past the lock's end charges the book's price
    at("2027-02-26T09:00:00.000Z");
    expect(await billing.renewOne(a.o.businessId)).toBe("charged");
    const kept = await db.payment.findFirstOrThrow({ where: { businessId: a.o.businessId, idempotencyKey: { startsWith: "renew:" } } });
    expect(Number(kept.amountKobo)).toBe(a.was);
    expect(Number(kept.amountKobo)).toBeLessThan(await price());
    const read = await t.http().get("/v1/business/plan").set(bearer(a.o.token));
    expect(read.body.billing.priceKept).toBe("Your price is kept until 30 January 2028");
    expect(read.body.offers[0].priceKobo).toBe(a.was);
    // the lock has ended on 30 January 2028: the next renewal is the book's price
    await db.business.update({ where: { id: a.o.businessId }, data: { renews: new Date("2028-01-31T09:00:00.000Z") } });
    at("2028-01-29T09:00:00.000Z");
    expect(await billing.renewOne(a.o.businessId)).toBe("charged");
    const later = await db.payment.findMany({ where: { businessId: a.o.businessId, idempotencyKey: { startsWith: "renew:" } }, orderBy: { createdAt: "asc" } });
    expect(Number(later[1].amountKobo)).toBe(a.was); // 29 January is still inside the lock
    await db.business.update({ where: { id: a.o.businessId }, data: { renews: new Date("2028-02-10T09:00:00.000Z") } });
    at("2028-02-09T09:00:00.000Z");
    expect(await billing.renewOne(a.o.businessId)).toBe("charged");
    const last = await db.payment.findMany({ where: { businessId: a.o.businessId, idempotencyKey: { startsWith: "renew:" } }, orderBy: { createdAt: "asc" } });
    expect(Number(last[2].amountKobo)).toBe(await price());
    expect((await t.http().get("/v1/business/plan").set(bearer(a.o.token))).body.billing.priceKept).toBeNull();
  });

  it("9. a renewal that settles after the card was removed or renewal stopped never restores the card or the switch", async () => {
    at("2027-03-01T09:00:00.000Z");
    const a = await owner();
    const b = await owner();
    for (const x of [a, b]) await pay(x.token);
    const end = (await biz(a.businessId)).renews as Date;
    at(new Date(end.getTime() - 2 * DAY).toISOString());
    t.payments.chargeAnswer = "throw";
    for (const x of [a, b]) expect(await billing.renewOne(x.businessId)).toBe("pending");
    await t.http().post("/v1/business/plan/billing").set(bearer(a.token)).send({ action: "remove-card" }).expect(200);
    await t.http().post("/v1/business/plan/billing").set(bearer(b.token)).send({ action: "stop-renewal" }).expect(200);
    for (const x of [a, b]) {
      const p = await db.payment.findFirstOrThrow({ where: { businessId: x.businessId, idempotencyKey: { startsWith: "renew:" } } });
      const r = await settle.settle({ reference: p.providerReference, status: "success", amountKobo: p.amountKobo, currency: "NGN", paidAt: t.clock.now(), channel: "card", authorization: CARD });
      expect(r.outcome).toBe("fulfilled");
      expect(JSON.stringify((await db.payment.findUniqueOrThrow({ where: { id: p.id } })).options)).not.toContain(CARD.code);
    }
    expect(await biz(a.businessId)).toMatchObject({ cardAuth: null, cardLast4: null, autoRenew: false });
    expect(await biz(b.businessId)).toMatchObject({ autoRenew: false }); // stopped stays stopped
  });

  it("10. a plan payment with a new card saves it; renewal stays as it was (OW8b)", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    await pay(o.token);
    await t.http().post("/v1/business/plan/billing").set(bearer(o.token)).send({ action: "stop-renewal" }).expect(200);
    await pay(o.token); // the same card again
    expect((await biz(o.businessId)).autoRenew).toBe(false);
    await pay(o.token, {}, { ...CARD, code: "AUTH_standin_2", last4: "1111" });
    expect(await biz(o.businessId)).toMatchObject({ cardAuth: "AUTH_standin_2", autoRenew: false });
  });

  it("13. OW8b: a one-off card payment saves the card but never turns renewal back on; the first plan does, and start-renewal still can", async () => {
    at("2027-03-01T09:00:00.000Z");
    const a = await owner();
    const b = await owner();
    expect(await biz(a.businessId)).toMatchObject({ plan: null, autoRenew: false });
    await pay(a.token);
    expect(await biz(a.businessId)).toMatchObject({ cardAuth: CARD.code, autoRenew: true }); // first subscription
    await pay(b.token);
    await t.http().post("/v1/business/plan/billing").set(bearer(a.token)).send({ action: "remove-card" }).expect(200);
    await pay(a.token, {}, { ...CARD, code: "AUTH_standin_3", last4: "2222" });
    expect(await biz(a.businessId)).toMatchObject({ cardAuth: "AUTH_standin_3", cardLast4: "2222", autoRenew: false }); // card saved, charging off
    await t.http().post("/v1/business/plan/billing").set(bearer(b.token)).send({ action: "stop-renewal" }).expect(200);
    await pay(b.token, {}, { ...CARD, code: "AUTH_standin_4", last4: "3333" });
    expect(await biz(b.businessId)).toMatchObject({ cardAuth: "AUTH_standin_4", autoRenew: false });
    await t.http().post("/v1/business/plan/billing").set(bearer(b.token)).send({ action: "start-renewal" }).expect(200);
    expect((await biz(b.businessId)).autoRenew).toBe(true);
  });

  it("11. a bill id that is not an id is 404, not 500; the three-month checkout offers bank transfer only", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    await t.http().post("/v1/business/plan/bills/not-a-uuid/pay").set(bearer(o.token)).expect(404);
    await start(o.token, { packs: 3, way: "transfer" }).then((r) => expect(r.status).toBe(201));
    expect(t.payments.started.at(-1)?.channels).toEqual(["bank_transfer"]);
    const o2 = await owner();
    await start(o2.token, { packs: 1 }).then((r) => expect(r.status).toBe(201));
    expect(t.payments.started.at(-1)?.channels).toBeUndefined();
  });

  it("12. a card code is not left on a plan payment the plan handler refuses early", async () => {
    at("2027-03-01T09:00:00.000Z");
    const o = await owner();
    const s = await start(o.token, {});
    const ref = s.body.payment.reference as string;
    const p = await db.payment.findUniqueOrThrow({ where: { providerReference: ref } });
    // the grant for this payment is claimed already, as a second settle of it would find
    await db.purchaseGrant.create({ data: { id: ids.next(), paymentId: p.id, sku: "pro.starter", kind: "pro-plan", accountId: o.accountId, businessId: o.businessId, detail: {}, startsAt: t.clock.now(), createdAt: t.clock.now() } });
    await settle.settle({ reference: ref, status: "success", amountKobo: p.amountKobo, currency: "NGN", paidAt: t.clock.now(), channel: "card", authorization: CARD });
    expect(JSON.stringify((await db.payment.findUniqueOrThrow({ where: { id: p.id } })).options)).not.toContain(CARD.code);
  });

  describe("Vault overage", () => {
    const GB = 1_000_000_000;
    it("the first 10% over is free; only what is past it is billed, in whole blocks rounded up", () => {
      expect(overageBlocks(110 * GB, 100 * GB, 100 * GB)).toBe(0); // exactly 10% over
      expect(overageBlocks(110 * GB + 1, 100 * GB, 100 * GB)).toBe(1); // 10% and one byte
      expect(overageBlocks(210 * GB, 100 * GB, 100 * GB)).toBe(1); // 10% and one whole block
      expect(overageBlocks(210 * GB + 1, 100 * GB, 100 * GB)).toBe(2); // 10% and one block and one byte
      expect(overageBlocks(90 * GB, 100 * GB, 100 * GB)).toBe(0);
      expect(overageBlocks(500 * GB, 0, 100 * GB)).toBe(0); // no space held that month: nothing to bill
    });

    async function withPeak(planGb: number, peak: number, month = "2027-02") {
      const o = await owner();
      await pay(o.token, {}, CARD);
      const row = await db.entitlements.findFirst({ orderBy: { id: "desc" } });
      const included = Number(((row?.pro as Record<string, Record<string, number>>).starter ?? {}).vaultGb ?? planGb);
      await db.$executeRaw`INSERT INTO vault_peak ("businessId", month, bytes) VALUES (${o.businessId}::uuid, ${month}, ${peak})`;
      return { o, included };
    }

    it("bills the month's peak once, charges the saved card, and marks the bill paid; a replay bills nothing more", async () => {
      at("2027-02-05T09:00:00.000Z");
      const probe = await owner();
      await pay(probe.token);
      const gb = Number((await db.entitlements.findFirst({ orderBy: { id: "desc" } }))?.pro && ((await db.entitlements.findFirst({ orderBy: { id: "desc" } }))?.pro as Record<string, Record<string, number>>).starter.vaultGb);
      const { o } = await withPeak(gb, (gb + 250) * GB);
      at("2027-03-02T09:00:00.000Z");
      const r = await billing.billVaultMonths();
      expect(r.billed).toBeGreaterThanOrEqual(1);
      const bill = await db.vaultBill.findFirstOrThrow({ where: { businessId: o.businessId, month: "2027-02" } });
      expect(bill.blocks).toBe(Math.ceil((250 - gb / 10) / 100)); // 250 GB over, less the free 10%, in 100 GB blocks
      expect(Number.isInteger(Number(bill.amountKobo))).toBe(true);
      expect(bill.status).toBe("paid");
      const pays = await db.payment.findMany({ where: { businessId: o.businessId, idempotencyKey: { startsWith: "vault-bill:" } } });
      expect(pays).toHaveLength(1);
      expect(Number(pays[0].amountKobo)).toBe(Number(bill.amountKobo));
      expect(await db.purchaseGrant.count({ where: { paymentId: pays[0].id, kind: "vault-space" } })).toBe(1);
      const again = await billing.billVaultMonths();
      expect(again.billed).toBe(0);
      expect(await db.vaultBill.count({ where: { businessId: o.businessId } })).toBe(1);
      expect(t.payments.charged.filter((c) => c.amount.kobo === Number(bill.amountKobo))).toHaveLength(1);
      // the paid bill granted no space
      const read = await t.http().get("/v1/business/plan").set(bearer(o.token));
      expect(read.body.billing.bills[0].words).toContain("February 2027");
      expect(read.body.billing.bills[0]).toMatchObject({ month: "2027-02", blocks: Math.ceil((250 - gb / 10) / 100), status: "paid" });
    });

    it("a failed card charge leaves a bill that is payable on the plan screen; a small overage is free", async () => {
      at("2027-02-05T09:00:00.000Z");
      const row = (await db.entitlements.findFirst({ orderBy: { id: "desc" } }))?.pro as Record<string, Record<string, number>>;
      const gb = row.starter.vaultGb;
      const small = await withPeak(gb, Math.floor(gb * GB * 1.1));
      const big = await withPeak(gb, (gb + 120) * GB);
      t.payments.chargeAnswer = "failed";
      at("2027-03-02T09:00:00.000Z");
      await billing.billVaultMonths();
      expect(await db.vaultBill.findFirstOrThrow({ where: { businessId: small.o.businessId } })).toMatchObject({ blocks: 0, status: "free" });
      const bill = await db.vaultBill.findFirstOrThrow({ where: { businessId: big.o.businessId } });
      expect(bill).toMatchObject({ blocks: Math.ceil((120 - gb / 10) / 100), status: "due" });
      const read = await t.http().get("/v1/business/plan").set(bearer(big.o.token));
      expect(read.body.billing.bills[0]).toMatchObject({ status: "due", amountKobo: Number(bill.amountKobo) });
      // the owner pays it with the card now (it works this time); a second tap on a paid bill is 409
      t.payments.chargeAnswer = "success";
      const paid = await t.http().post(`/v1/business/plan/bills/${bill.id}/pay`).set(bearer(big.o.token)).expect(200);
      expect(paid.body.payment.state).toBe("paid");
      expect((await db.vaultBill.findUniqueOrThrow({ where: { id: bill.id } })).status).toBe("paid");
      await t.http().post(`/v1/business/plan/bills/${bill.id}/pay`).set(bearer(big.o.token)).expect(409);
      // someone else's bill is not found
      const stranger = await owner();
      await t.http().post(`/v1/business/plan/bills/${bill.id}/pay`).set(bearer(stranger.token)).expect(404);
    });

    it("a late second checkout of a bill that is paid already is flagged for a refund", async () => {
      at("2027-02-05T09:00:00.000Z");
      const row = (await db.entitlements.findFirst({ orderBy: { id: "desc" } }))?.pro as Record<string, Record<string, number>>;
      const gb = row.starter.vaultGb;
      const w = await withPeak(gb, (gb + 120) * GB);
      t.payments.chargeAnswer = "failed";
      at("2027-03-02T09:00:00.000Z");
      await billing.billVaultMonths();
      const bill = await db.vaultBill.findFirstOrThrow({ where: { businessId: w.o.businessId } });
      const first = await t.http().post(`/v1/business/plan/bills/${bill.id}/pay`).set(bearer(w.o.token)).expect(200);
      expect(first.body.payment.state).toBe("failed");
      // a checkout opened and left; after it lapses a second is opened; then both are paid
      const opened = async () => {
        t.payments.chargeAnswer = "success";
        return db.payment.findMany({ where: { businessId: w.o.businessId, idempotencyKey: { startsWith: `vault-bill:${bill.id}:` } }, orderBy: { createdAt: "asc" } });
      };
      const tries = await opened();
      expect(tries.length).toBeGreaterThanOrEqual(1);
      const mk = async (n: number) => {
        const id = ids.next();
        return db.payment.create({ data: { id, accountId: w.o.accountId, businessId: w.o.businessId, payerContact: "x@example.com", purpose: "vault_space", subjectId: bill.id, lines: [{ sku: "vault.block", name: "Vault block", qty: bill.blocks, unitKobo: Number(bill.amountKobo) / bill.blocks, totalKobo: Number(bill.amountKobo) }], amountKobo: bill.amountKobo, currency: "NGN", priceBookVersion: tries[0].priceBookVersion, status: "pending", provider: "paystack", providerReference: `fw-late-${id}`, idempotencyKey: `vault-bill:${bill.id}:${90 + n}`, channel: "card", options: tries[0].options as object, createdAt: t.clock.now(), updatedAt: t.clock.now() } });
      };
      const p1 = await mk(1);
      const p2 = await mk(2);
      for (const p of [p1, p2]) await settle.settle({ reference: p.providerReference, status: "success", amountKobo: p.amountKobo, currency: "NGN", paidAt: t.clock.now(), channel: "card" });
      const flags = async (id: string) => (await db.payment.findUniqueOrThrow({ where: { id } })).flags;
      expect(await flags(p1.id)).not.toContain("refund_due");
      expect(await flags(p2.id)).toContain("refund_due");
      expect((await db.vaultBill.findUniqueOrThrow({ where: { id: bill.id } })).paymentId).toBe(p1.id);
    });
  });
});
