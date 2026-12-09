import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { makeStaff, seedRoleTable } from "../../staff-accounts/tests/staff-kit";
import { SettlementService } from "../../payments/settlement.service";
import { RUN } from "../../../../test/kit/unique";
import { PAYMENT_GROUPS, PAYMENT_GROUP_KEYS, groupOfState } from "../payment-state-words";

const ROOT = join(__dirname, "../../../..");
const NOW = new Date("2031-03-10T09:00:00.000Z");
const ids = new UuidV7Maker();
const auth = (token: string) => ({ authorization: `Bearer ${token}` });

/* DF3: the four State chips of the staff payments screen, each with a count that equals the rows listed under it. */
describe("DF3: payments State chips (group filter and counts)", () => {
  let t: TestApp;
  let db: PrismaService;
  let settle: SettlementService;
  const staff: Record<string, { id: string; token: string }> = {};
  const who = `df3-${RUN}`;
  let seq = 0;
  const accounts = new Map<string, string>();

  beforeAll(async () => {
    t = await createTestApp({ now: NOW });
    db = t.app.get(PrismaService);
    settle = t.app.get(SettlementService);
    const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
    await seedRoleTable(db);
    for (const [name, roles] of [["finance", ["finance"]], ["financeB", ["finance"]], ["support", ["support"]]] as const) {
      const s = await makeStaff(db, [...roles]);
      const token = `df3-${s.id}`;
      t.tokens.set(token, { kind: "staff", staffId: s.id, roles: [...roles] });
      staff[name] = { id: s.id, token };
    }
  });
  afterAll(() => t.close());

  async function payment(status: "succeeded" | "failed" | "pending" | "abandoned" | "refunded", contact: string) {
    const accountId = accounts.get(contact) ?? ids.next();
    if (!accounts.has(contact)) {
      accounts.set(contact, accountId);
      await db.account.create({ data: { id: accountId, contact, name: "Ada", sides: ["person"], lastSide: "person" } });
    }
    const book = await db.price.findFirstOrThrow({ where: { sku: "ticket.keepsake" }, orderBy: { version: "desc" } });
    const id = ids.next();
    const reference = `fw-${id}`;
    await db.payment.create({
      data: {
        id, accountId, payerContact: null, purpose: "ticket", subjectId: null, lines: [{ sku: "ticket.keepsake", name: "k", qty: 1, unitKobo: Number(book.listKobo), totalKobo: Number(book.listKobo) }],
        amountKobo: book.listKobo, currency: "NGN", priceBookVersion: book.version, status: "pending", provider: "paystack", providerReference: reference, idempotencyKey: `${accountId}:${id}`, channel: "card",
        options: { request: { purpose: "x" }, server: { fingerprint: id } },
      },
    });
    if (status !== "pending") {
      if (status === "succeeded" || status === "refunded") await settle.settle({ reference, status: "success", amountKobo: book.listKobo, currency: "NGN", paidAt: t.clock.now(), feeKobo: 100n });
      if (status === "failed") await db.payment.update({ where: { id }, data: { status: "failed" } });
      if (status === "abandoned") await db.payment.update({ where: { id }, data: { status: "abandoned" } });
      if (status === "refunded") await db.payment.update({ where: { id }, data: { status: "refunded" } });
    }
    return { id, reference, total: book.listKobo };
  }
  const startRefund = (paymentId: string, amountKobo: bigint) => t.http().post("/v1/admin/refunds").set(auth(staff.finance.token)).send({ paymentId, amountKobo: Number(amountKobo), reason: "Customer asked, checked" });
  const sendRefund = (id: string) => t.http().post(`/v1/admin/refunds/${id}/approve-refund`).set(auth(staff.financeB.token)).send({ reason: "Customer asked, checked" });
  const rows = async (query: string) => {
    const r = await t.http().get(`/v1/admin/payments?limit=50&${query}`).set(auth(staff.finance.token));
    expect(r.status).toBe(200);
    return r.body.items as { reference: string; state: string }[];
  };
  const counts = async (query = "") => {
    const r = await t.http().get(`/v1/admin/payments/counts?${query}`).set(auth(staff.finance.token));
    expect(r.status).toBe(200);
    return r.body as { all: number; paid: number; failed: number; refundStarted: number; refunded: number };
  };

  it("the mapping is written once: each server state is in one group at most, and the four words own these states", () => {
    expect(PAYMENT_GROUP_KEYS).toEqual(["paid", "failed", "refund-started", "refunded"]);
    expect(PAYMENT_GROUPS).toEqual({ paid: ["succeeded"], failed: ["failed"], "refund-started": ["refund-started", "refund-waiting"], refunded: ["refunded", "partly-refunded"] });
    const all = PAYMENT_GROUP_KEYS.flatMap((g) => [...PAYMENT_GROUPS[g]]);
    expect(new Set(all).size).toBe(all.length);
    expect(groupOfState("abandoned")).toBeNull();
    expect(groupOfState("pending")).toBeNull();
    expect(groupOfState("refund-waiting")).toBe("refund-started");
  });

  it("each chip's count equals the rows listed under it, with and without a search, and the rows read the state the chip names", async () => {
    const tag = `${who}-${++seq}`;
    const mk = (n: string) => `${tag}-${n}@example.com`;
    const paid1 = await payment("succeeded", mk("a"));
    await payment("succeeded", mk("a"));
    await payment("failed", mk("a"));
    await payment("abandoned", mk("a"));
    await payment("pending", mk("a"));
    const waiting = await payment("succeeded", mk("a"));
    expect((await startRefund(waiting.id, waiting.total)).status).toBe(201);
    const sent = await payment("succeeded", mk("a"));
    const s = await startRefund(sent.id, sent.total);
    expect((await sendRefund(s.body.id)).status).toBe(200);
    await payment("refunded", mk("a"));
    await payment("succeeded", mk("other"));
    // the search narrows to one payer: the other payer's paid payment is not counted
    const q = `q=${encodeURIComponent(mk("a"))}`;
    const c = await counts(q);
    expect(c).toEqual({ all: 8, paid: 2, failed: 1, refundStarted: 2, refunded: 1 });
    const under = async (g: string, extra = "") => (await rows(`${extra}group=${g}`)).length;
    expect(await under("paid", `${q}&`)).toBe(c.paid);
    expect(await under("failed", `${q}&`)).toBe(c.failed);
    expect(await under("refund-started", `${q}&`)).toBe(c.refundStarted);
    expect(await under("refunded", `${q}&`)).toBe(c.refunded);
    expect((await rows(q)).length).toBe(c.all);
    // the rows say what the chip says
    const started = await rows(`${q}&group=refund-started`);
    expect(started.map((r) => r.state).sort()).toEqual(["refund-started", "refund-waiting"]);
    expect((await rows(`${q}&group=paid`)).every((r) => r.state === "succeeded")).toBe(true);
    expect((await rows(`${q}&group=refunded`)).map((r) => r.state)).toEqual(["refunded"]);
    // a narrower search narrows the counts the same way
    const one = await counts(`q=${encodeURIComponent(paid1.reference)}`);
    expect(one).toEqual({ all: 1, paid: 1, failed: 0, refundStarted: 0, refunded: 0 });
    expect(await under("paid", `q=${encodeURIComponent(paid1.reference)}&`)).toBe(1);
    // the whole list: a chip's count equals its rows with no search too
    const whole = await counts();
    expect(await under("paid")).toBe(Math.min(whole.paid, 50));
    expect(whole.all).toBeGreaterThanOrEqual(c.all + 1);
  });

  it("a flag (Refund due is one) stays its own control: the counts follow it", async () => {
    const tag = `${who}-${++seq}`;
    const mk = `${tag}@example.com`;
    const due = await payment("succeeded", mk);
    await payment("succeeded", mk);
    await db.payment.update({ where: { id: due.id }, data: { flags: ["df3_mark"] } });
    const q = `q=${encodeURIComponent(mk)}`;
    expect(await counts(`${q}&flag=df3_mark`)).toEqual({ all: 1, paid: 1, failed: 0, refundStarted: 0, refunded: 0 });
    expect((await rows(`${q}&flag=df3_mark&group=paid`)).length).toBe(1);
    expect(await counts(q)).toMatchObject({ all: 2, paid: 2 });
  });

  it("one state for a payment: a refund asked for and not sent reads the same in the list row, the one-payment read, and the answer to the refund POST", async () => {
    const mk = `${who}-${++seq}-w@example.com`;
    const p = await payment("succeeded", mk);
    const r = await t.http().post(`/v1/admin/payments/${p.reference}/refund`).set(auth(staff.finance.token)).send({ reason: "Customer asked, checked" });
    expect(r.status).toBe(200);
    expect(r.body.state).toBe("refund-waiting");
    const row = (await rows(`q=${encodeURIComponent(p.reference)}`))[0];
    const one = await t.http().get(`/v1/admin/payments/${p.reference}`).set(auth(staff.finance.token));
    expect(row.state).toBe("refund-waiting");
    expect(one.body.state).toBe(row.state);
  });

  it("the counts route refuses what the list refuses: a q of 3000 characters is 422 on both", async () => {
    const q = "x".repeat(3000);
    expect((await t.http().get(`/v1/admin/payments?q=${q}`).set(auth(staff.finance.token))).status).toBe(422);
    expect((await t.http().get(`/v1/admin/payments/counts?q=${q}`).set(auth(staff.finance.token))).status).toBe(422);
  });

  it("permission is unchanged: a role without payments is refused on the list and the counts; a bad group is 422", async () => {
    expect((await t.http().get("/v1/admin/payments/counts").set(auth(staff.support.token))).status).toBe(403);
    expect((await t.http().get("/v1/admin/payments?group=paid").set(auth(staff.support.token))).status).toBe(403);
    expect((await t.http().get("/v1/admin/payments/counts")).status).toBe(401);
    const bad = await t.http().get("/v1/admin/payments?group=nonsense").set(auth(staff.finance.token));
    expect(bad.status).toBe(422);
    expect((await t.http().get("/v1/admin/payments/counts?flag=Bad Flag").set(auth(staff.finance.token))).status).toBe(422);
  });
});
