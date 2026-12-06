import { deflateRawSync } from "node:zlib";
import { PrismaService } from "../../../common/db/prisma.service";
import { SettlementService } from "../../payments/settlement.service";
import { boot, ids } from "./kit";

const NOW = new Date("2026-12-07T09:00:00.000Z");
type Kit = Awaited<ReturnType<typeof boot>>;

/** A one-sheet .xlsx made by hand: a zip with the shared strings and one worksheet (deflated). */
function xlsx(values: string[]): string {
  const strings = `<?xml version="1.0"?><sst>${values.map((v) => `<si><t>${v.replace(/&/g, "&amp;")}</t></si>`).join("")}</sst>`;
  const sheet = `<?xml version="1.0"?><worksheet><sheetData>${values.map((_v, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="s"><v>${i}</v></c></row>`).join("")}</sheetData></worksheet>`;
  const files: [string, Buffer][] = [["xl/sharedStrings.xml", Buffer.from(strings)], ["xl/worksheets/sheet1.xml", Buffer.from(sheet)]];
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let at = 0;
  for (const [name, plain] of files) {
    const body = deflateRawSync(plain);
    const n = Buffer.from(name);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(8, 8); lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(plain.length, 22); lh.writeUInt16LE(n.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(8, 10); ch.writeUInt32LE(body.length, 20); ch.writeUInt32LE(plain.length, 24); ch.writeUInt16LE(n.length, 28); ch.writeUInt32LE(at, 42);
    locals.push(lh, n, body);
    central.push(ch, n);
    at += 30 + n.length + body.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...locals, cd, end]).toString("base64");
}

type Sheet = { rows: { row: number; name: string; ok: boolean; reason: string }[]; good: number; bad: number; tooMany: boolean };
type Names = { name: string; state: string }[];

describe("G7 Concierge: the customer's side", () => {
  let k: Kit;
  let db: PrismaService;
  let settle: SettlementService;
  beforeAll(async () => {
    k = await boot("g7c", NOW);
    db = k.db;
    settle = k.t.app.get(SettlementService);
  });
  afterAll(async () => { await k.t.close(); });
  beforeEach(() => k.t.clock.set(NOW));

  const http = () => k.t.http();
  const place = (auth: string, over: Record<string, unknown> = {}) =>
    http().post("/v1/concierge-orders").set("Authorization", auth).send({ brief: "For my team", count: 1, kind: "single", rush: false, ...over });
  const check = (auth: string, body: Record<string, unknown>) => http().post("/v1/concierge-orders/names-check").set("Authorization", auth).send(body);
  const sheet = (n: number) => Array.from({ length: n }, (_x, i) => `Person${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26) % 26)}${i}x`.replace(/\d/g, (d) => "abcdefghij"[Number(d)]));
  const unit = async () => {
    const p = await db.price.findFirstOrThrow({ where: { sku: "concierge.single" }, orderBy: { version: "desc" } });
    return p.promoKobo ?? p.listKobo;
  };
  async function pay(accountId: string, orderId: string, amount?: bigint) {
    const order = await db.$queryRaw<{ amountKobo: bigint }[]>`SELECT "amountKobo" FROM concierge_order_ext WHERE "orderId" = ${orderId}::uuid`;
    const total = amount ?? order[0]?.amountKobo ?? 100n;
    const id = ids.next();
    const reference = `fw-${id}`;
    const book = await db.price.findFirstOrThrow({ where: { sku: "concierge.single" }, orderBy: { version: "desc" } });
    await db.payment.create({
      data: {
        id, accountId, businessId: null, payerContact: "x@example.com", purpose: "concierge", subjectId: orderId,
        lines: [{ sku: "concierge.single", name: "Concierge", qty: 1, unitKobo: Number(total), totalKobo: Number(total) }], amountKobo: total, currency: "NGN",
        priceBookVersion: book.version, status: "pending", provider: "paystack", providerReference: reference, idempotencyKey: `${accountId}:${id}`, channel: "card",
        options: { request: { purpose: "concierge", id: "single", subjectId: orderId }, server: { fingerprint: id, flags: [] } },
      },
    });
    await settle.settle({ reference, status: "success", amountKobo: total, currency: "NGN", paidAt: k.t.clock.now() });
    return db.payment.findUniqueOrThrow({ where: { id } });
  }
  const statusOf = async (id: string) => (await db.conciergeOrder.findUniqueOrThrow({ where: { id } })).status;

  it("1. names-check: csv with a header, bad rows with their reasons, paste, xlsx; signed in only; nothing stored", async () => {
    const a = await k.account();
    await http().post("/v1/concierge-orders/names-check").send({ format: "paste", text: "Ada" }).expect(401);
    const csv = 'Name,Phone\nAda Obi,1\n"Okafor, Bola",2\n,3\n=SUM(A1),4\nAda Obi,5\n12345,6\n' + `${"x".repeat(121)},7\n`;
    const r = (await check(a.auth, { format: "csv", text: csv }).expect(200)).body as Sheet;
    expect(r.rows.map((x: { name: string; ok: boolean }) => [x.name.slice(0, 12), x.ok])).toEqual([
      ["Ada Obi", true], ["Okafor, Bola", true], ["", false], ["=SUM(A1)", false], ["Ada Obi", false], ["12345", false], ["x".repeat(12), false],
    ]);
    expect(r.rows[4].reason).toBe("The same name as row 2.");
    expect(r.rows[3].reason).toMatch(/cannot start/);
    expect(r.rows[6].reason).toMatch(/longer than 120/);
    expect(r).toMatchObject({ good: 2, bad: 5, max: 500, tooMany: false });
    expect(r.rows[0].row).toBe(2);
    const p = (await check(a.auth, { format: "paste", text: "name\nAda\n\n  Bola   Obi \nAda" }).expect(200)).body as Sheet;
    expect(p.rows.map((x: { name: string; ok: boolean }) => [x.name, x.ok])).toEqual([["Ada", true], ["Bola Obi", true], ["Ada", false]]);
    const x = (await check(a.auth, { format: "xlsx", data: xlsx(["Names", "Ada", "Bola & Co", "Chi"]) }).expect(200)).body as Sheet;
    expect(x.rows.map((y: { name: string }) => y.name)).toEqual(["Ada", "Bola & Co", "Chi"]);
    expect(x.good).toBe(3);
    expect((await check(a.auth, { format: "xlsx", data: Buffer.from("not a zip at all").toString("base64") }).expect(422)).body.error.fields.data).toMatch(/could not read/);
    expect((await check(a.auth, { format: "csv" }).expect(422)).body.error.fields.text).toBeDefined();
    expect((await check(a.auth, { format: "pdf", text: "x" }).expect(422)).body.error.code).toBeDefined();
    const big = (await check(a.auth, { format: "paste", text: sheet(501).join("\n") }).expect(200)).body as Sheet;
    expect(big.tooMany).toBe(true);
    expect(big.rows).toHaveLength(500);
    expect(await db.conciergeOrder.count({ where: { accountId: a.id } })).toBe(0);
  });

  it("2. a names sheet of 0, 1, 2 and 500 names; 501 and a count that says otherwise are refused in words", async () => {
    const a = await k.account();
    const none = await place(a.auth, { kind: "list", count: 2, names: [] }).expect(422);
    expect(none.body.error.fields.names).toMatch(/no names/);
    const one = await place(a.auth, { kind: "list", count: 2, names: ["Ada"] }).expect(422);
    expect(one.body.error.fields.names).toMatch(/single wish/);
    expect((await place(a.auth, { kind: "list", count: 2, names: ["Ada", "Bola", "Chi"] }).expect(422)).body.error.fields.count).toMatch(/3 names/);
    expect((await place(a.auth, { kind: "list", count: 2, names: ["Ada", "ada"] }).expect(422)).body.error.fields.names).toMatch(/same as name 1/);
    expect((await place(a.auth, { kind: "list", count: 2, names: ["Ada", "=cmd"] }).expect(422)).body.error.fields.names).toMatch(/Name 2/);
    expect((await place(a.auth, { kind: "single", count: 1, names: ["Ada", "Bola"] }).expect(422)).body.error.fields.names).toBeDefined();
    const names501 = sheet(501);
    expect((await place(a.auth, { kind: "list", count: 501, names: names501 }).expect(422)).body.error.fields.names).toMatch(/500/);
    expect(await db.conciergeOrder.count({ where: { accountId: a.id } })).toBe(0);
    const two = await place(a.auth, { kind: "list", count: 2, names: [" Ada  Obi ", "Bola"] }).expect(201);
    expect((two.body.names as Names).map((n) => [n.name, n.state])).toEqual([["Ada Obi", "waiting"], ["Bola", "waiting"]]);
    const u = Number(await unit());
    expect(two.body.amount).toBe(u * 2);
    const b = await k.account();
    const five = sheet(500);
    const big = await place(b.auth, { kind: "list", count: 500, names: five }).expect(201);
    expect(big.body.names).toHaveLength(500);
    expect(big.body.amount).toBeGreaterThan(0);
    // a list read leaves the sheet out; the one order read has it
    const list = (await http().get("/v1/concierge-orders").set("Authorization", b.auth).expect(200)).body;
    expect(list.items[0].names).toEqual([]);
    expect((await http().get(`/v1/concierge-orders/${big.body.id}`).set("Authorization", b.auth).expect(200)).body.names).toHaveLength(500);
    const single = await place((await k.account()).auth, { names: ["Chi"] }).expect(201);
    expect(single.body.names).toHaveLength(1);
    // a list with no names at all is refused (G7 round 1); a single wish with none still works
    expect((await place((await k.account()).auth, { kind: "list", count: 3 }).expect(422)).body.error.code).toBe("names_needed");
  });

  it("3. money: price tampering, another's order, double pay, cancel after pay", async () => {
    const a = await k.account();
    const stranger = await k.account();
    const u = await unit();
    const t = await place(a.auth, { amount: 1, amountKobo: 1 });
    expect(t.status).toBe(422);
    const id = (await place(a.auth).expect(201)).body.id;
    expect((await http().get(`/v1/concierge-orders/${id}`).set("Authorization", a.auth)).body.amount).toBe(Number(u));
    // a payment for less than the stored price is not taken as payment; another account's payment for it is not either
    expect((await pay(a.id, id, 100n)).flags).toContain("refund_due:amount_mismatch");
    expect((await pay(stranger.id, id)).flags).toContain("refund_due:order_not_payers");
    expect(await statusOf(id)).toBe("brief");
    expect((await http().get(`/v1/concierge-orders/${id}`).set("Authorization", stranger.auth)).status).toBe(404);
    expect((await http().post(`/v1/concierge-orders/${id}/cancel`).set("Authorization", stranger.auth)).status).toBe(404);
    // the payment sheet's start for another's order is refused
    const start = await http().post("/v1/payments").set("Authorization", stranger.auth).set("Idempotency-Key", `k-${ids.next()}`).send({ purpose: "concierge", subjectId: id, way: "card", returnPath: `/app/concierge/${id}` });
    expect(start.status).toBe(422);
    const paid = await pay(a.id, id);
    expect(paid.flags).not.toContain("refund_due");
    expect(await statusOf(id)).toBe("paid");
    const again = await pay(a.id, id);
    expect(again.flags).toContain("refund_due:order_not_open");
    expect(await statusOf(id)).toBe("paid");
    const own = (await http().get(`/v1/concierge-orders/${id}`).set("Authorization", a.auth)).body;
    expect(own.state).toBe("paid");
    // a paid order cannot be paid again through the start
    const second = await http().post("/v1/payments").set("Authorization", a.auth).set("Idempotency-Key", `k-${ids.next()}`).send({ purpose: "concierge", subjectId: id, way: "card", returnPath: `/app/concierge/${id}` });
    expect(second.status).toBe(409);
    // cancel after pay: the order ends and the payment is marked for a refund by a person; nothing is refunded here
    await http().post(`/v1/concierge-orders/${id}/cancel`).set("Authorization", a.auth).expect(200);
    expect(await statusOf(id)).toBe("cancelled");
    expect((await db.payment.findUniqueOrThrow({ where: { id: paid.id } })).flags).toContain("refund_due");
    expect((await http().post(`/v1/concierge-orders/${id}/cancel`).set("Authorization", a.auth)).status).toBe(409);
  });

  it("4. at most 3 open unpaid orders: the 4th says so; paying or cancelling one makes room; another account is not counted", async () => {
    const a = await k.account();
    const ids3: string[] = [];
    for (let i = 0; i < 3; i++) ids3.push((await place(a.auth).expect(201)).body.id);
    const fourth = await place(a.auth).expect(409);
    expect(fourth.body.error.code).toBe("too_many_unpaid");
    expect(fourth.body.error.message).toMatch(/3 Concierge orders waiting for payment/);
    await place((await k.account()).auth).expect(201);
    await pay(a.id, ids3[0]);
    await place(a.auth).expect(201);
    await place(a.auth).expect(409);
    await http().post(`/v1/concierge-orders/${ids3[1]}/cancel`).set("Authorization", a.auth).expect(200);
    await place(a.auth).expect(201);
  });

  it("5. invoice: only the buyer's own paid order, VAT shown, one per order", async () => {
    const a = await k.account();
    const other = await k.account();
    const id = (await place(a.auth).expect(201)).body.id;
    expect((await http().get(`/v1/concierge-orders/${id}/invoice`).set("Authorization", a.auth)).status).toBe(404);
    await pay(a.id, id);
    expect((await http().get(`/v1/concierge-orders/${id}/invoice`).set("Authorization", other.auth)).status).toBe(404);
    expect((await http().get(`/v1/concierge-orders/${id}/invoice`)).status).toBe(401);
    const r = (await http().get(`/v1/concierge-orders/${id}/invoice`).set("Authorization", a.auth).expect(200)).body;
    expect(r.type).toBe("text/html");
    expect(r.name).toMatch(/^invoice-C-[0-9A-F]{6}\.html$/);
    expect(r.text).toMatch(/VAT included in the total/);
    expect(r.text).toMatch(/Paid/);
    const again = (await http().get(`/v1/concierge-orders/${id}/invoice`).set("Authorization", a.auth).expect(200)).body;
    expect(again.name).toBe(r.name);
    expect((await http().get(`/v1/concierge-orders/not-an-id/invoice`).set("Authorization", a.auth)).status).toBe(404);
  });

  it("6. the report: each name waiting, ready, sent, opened or reacted, from what the API already records", async () => {
    const a = await k.account();
    const id = (await place(a.auth, { kind: "list", count: 4, names: ["Ada", "Bola", "Chi", "Dayo"] }).expect(201)).body.id;
    await pay(a.id, id);
    const ready = await k.wish(a.id, { name: "Ada", status: "sealed", conciergeOrderId: id });
    const sent = await k.wish(a.id, { name: "Bola", status: "live", conciergeOrderId: id });
    const opened = await k.wish(a.id, { name: "Chi", status: "live", conciergeOrderId: id });
    await db.wishOpen.create({ data: { id: ids.next(), wishId: opened, kind: "read", first: true, createdAt: NOW } });
    const names = async () => ((await http().get(`/v1/concierge-orders/${id}`).set("Authorization", a.auth).expect(200)).body.names as Names).map((n) => [n.name, n.state]);
    await db.$executeRaw`INSERT INTO concierge_order_wish ("orderId", "wishId", "deliveredAt") VALUES (${id}::uuid, ${ready}::uuid, ${NOW}), (${id}::uuid, ${sent}::uuid, ${NOW}), (${id}::uuid, ${opened}::uuid, ${NOW})`;
    expect(await names()).toEqual([["Ada", "ready"], ["Bola", "sent"], ["Chi", "opened"], ["Dayo", "waiting"]]);
    await db.wishReaction.create({ data: { id: ids.next(), wishId: opened, session: "s1", reaction: "heart", createdAt: NOW, updatedAt: NOW } });
    expect(await names()).toEqual([["Ada", "ready"], ["Bola", "sent"], ["Chi", "reacted"], ["Dayo", "waiting"]]);
    // another account never reads it
    expect((await http().get(`/v1/concierge-orders/${id}`).set("Authorization", (await k.account()).auth)).status).toBe(404);
  });
});
