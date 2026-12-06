import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { AccountErasureService, blankRevealWords } from "../../accounts/account-erasure.service";
import { JobsService } from "../../jobs/jobs.service";
import { RUN, testWishNo } from "../../../../test/kit/unique";

const ROOT = join(__dirname, "../../../..");
const NOW = new Date("2027-08-02T09:00:00.000Z");
const DAY = 24 * 3600 * 1000;
const ids = new UuidV7Maker();
const run = RUN;
let seq = 0;
const auth = (token: string) => ({ authorization: `Bearer ${token}` });

describe("G4: the names of the people on a reveal go with the reveal words (erase, and the end of the term)", () => {
  let t: TestApp;
  let db: PrismaService;

  beforeAll(async () => {
    t = await createTestApp({ now: NOW });
    db = t.app.get(PrismaService);
    const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
  });
  afterAll(() => t.close());
  beforeEach(() => t.clock.set(NOW));

  /** Every text, varchar and json column of every table, searched for each string: the tables and columns that still hold one. */
  async function holders(strings: string[]): Promise<string[]> {
    const cols = await db.$queryRaw<{ t: string; c: string }[]>`
      SELECT table_name AS t, column_name AS c FROM information_schema.columns
       WHERE table_schema = 'public' AND (data_type IN ('text', 'character varying', 'json', 'jsonb') OR data_type = 'ARRAY')`;
    const found: string[] = [];
    for (const { t: table, c } of cols) {
      for (const s of strings) {
        const n = await db.$queryRawUnsafe<{ n: bigint }[]>(`SELECT count(*)::bigint AS n FROM "${table}" WHERE "${c}"::text ILIKE $1`, `%${s}%`);
        if (Number(n[0].n) > 0) found.push(`${table}.${c}:${s}`);
      }
    }
    return found;
  }

  it("the people names and each one's marks are gone from every table once the term ends, and not before", async () => {
    const accountId = ids.next();
    const email = `j6ea4-${run}-${++seq}@example.com`;
    await db.account.create({ data: { id: accountId, contact: email, name: "Ada Obi", sides: ["person", "business"], lastSide: "person" } });
    const token = `j6ea4-${accountId}`;
    t.tokens.set(token, { kind: "user", accountId, sides: ["person", "business"] });
    const businessId = ids.next();
    await db.business.create({ data: { id: businessId, accountId, name: "Studio", business: "Lens House", since: NOW, plan: "starter", renews: new Date("2027-12-01T09:00:00.000Z"), allowance: 10, used: 0, rolled: 0, month: "2027-08" } });
    const shoot = await t.http().post("/v1/business/shoots").set(auth(token)).send({ client: `Zorbaquux${run} Ibeji`, date: "2027-07-20", title: "Wedding" });
    expect(shoot.status).toBe(201);
    const file = ids.next();
    await db.storedFile.create({ data: { cleanAt: new Date(), id: file, ownerAccountId: accountId, businessId, purpose: "vault_file", objectKey: `vault-file/${file}/k`, contentType: "image/jpeg", bytes: 1000n, status: "ready", variants: [], driver: "r2" } });
    expect((await t.http().post(`/v1/business/shoots/${shoot.body.id}/files`).set(auth(token)).send({ files: [file], set: "proofs", shoot: shoot.body.id })).status).toBe(201);
    const cw = ids.next();
    await db.clientWish.create({ data: { id: cw, businessId, client: `Zorbaquux${run} Ibeji`, kind: "photographers", occasion: "wedding", day: new Date("2027-08-02T00:00:00Z"), no: testWishNo(), key: `k-${cw}`, wish: "", shoot: "", hearts: [], sentAt: NOW } });
    const reveal = {
      client: `Zorbaquux${run} Ibeji`, occasion: "Wedding", city: `Ouagadougou${run}`, date: "2027-07-20", note: `Marmalade${run} zebra remembers you.`,
      people: [`Pelagia${run}`, `Rufus${run}`], credits: [{ role: "Made by", name: `Quillfeather${run} Studios`, handle: "" }], booking: "https://example.com/book", style: "golden", email: "zorba@example.com", endsOn: "2027-08-12",
    };
    const sent = await t.http().post(`/v1/business/client-wishes/${cw}/send-reveal`).set(auth(token)).send({ shoot: shoot.body.id, set: "proofs", reveal });
    expect(sent.status).toBe(200);
    const [{ code }] = await db.$queryRaw<{ code: string }[]>`SELECT code FROM reveal_access WHERE "wishId" = ${cw}::uuid`;
    const marked = await t.http().post(`/v1/r/${code}/favourites`).set("x-forwarded-for", `10.9.${seq}.7`).send({ position: 0, marked: true, person: `Rufus${run}` });
    expect(marked.status).toBe(200);
    const strings = [`Pelagia${run}`, `Rufus${run}`];
    expect((await holders(strings)).some((h) => h.startsWith("reveal_access.heartsBy"))).toBe(true);

    await t.app.get(AccountErasureService).erase(accountId, { actor: { type: "system", id: null, requestId: "g4" }, reason: "test" });
    // inside the term the reveal still plays with its people
    expect((await db.$queryRaw<{ h: string }[]>`SELECT "heartsBy"::text AS h FROM reveal_access WHERE "wishId" = ${cw}::uuid`)[0].h).toContain(`Rufus${run}`);
    t.clock.set(new Date(NOW.getTime() + 11 * DAY));
    await t.app.get(JobsService).runDue(50, [`client-wish:${cw}`]);
    expect((await db.$queryRaw<{ h: string }[]>`SELECT "heartsBy"::text AS h FROM reveal_access WHERE "wishId" = ${cw}::uuid`)[0].h).toBe("{}");
    expect(await holders(strings)).toEqual([]);
  }, 35_000);

  it("an erase of a record that is not playing blanks the names at once", async () => {
    const accountId = ids.next();
    await db.account.create({ data: { id: accountId, contact: `g4-${run}-${++seq}@example.com`, name: "Ada Obi", sides: ["person", "business"], lastSide: "person" } });
    const businessId = ids.next();
    await db.business.create({ data: { id: businessId, accountId, name: "Studio", business: "Lens House", since: NOW, plan: "starter", renews: new Date("2027-12-01T09:00:00.000Z"), allowance: 10, used: 0, rolled: 0, month: "2027-08" } });
    const cw = ids.next();
    await db.clientWish.create({ data: { id: cw, businessId, client: "X", kind: "photographers", occasion: "wedding", day: new Date("2027-08-02T00:00:00Z"), no: testWishNo(), key: `k-${cw}`, wish: "", shoot: "", reveal: { client: "X", people: [`Solo${run}`] } } });
    const link = ids.next();
    await db.$executeRaw`INSERT INTO reveal_link (id, link, "set", "businessId") VALUES (${link}::uuid, 'x', 'proofs'::"RevealLinkSet", ${businessId}::uuid)`;
    await db.$executeRaw`INSERT INTO reveal_access ("linkId", "businessId", "wishId", "set", code, "heartsBy") VALUES (${link}::uuid, ${businessId}::uuid, ${cw}::uuid, 'proofs', ${`c${run}${seq}`}, ${JSON.stringify({ [`Solo${run}`]: [] })}::jsonb)`;
    expect(await blankRevealWords(db, [cw])).toBeGreaterThan(0);
    expect((await db.$queryRaw<{ h: string }[]>`SELECT "heartsBy"::text AS h FROM reveal_access WHERE "linkId" = ${link}::uuid`)[0].h).toBe("{}");
  });
});
