import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { RUN } from "../../../../test/kit/unique";
import { NoticesService } from "../../notices/notices.service";
import { PublicWishesService } from "../../public-wishes/public-wishes.service";
import { TeamDatesService } from "../team-dates.service";

const ROOT = join(__dirname, "../../../..");
const ids = new UuidV7Maker();
const D = 86_400_000;
/** 10:00 in Lagos on 10 June 2032. */
const NOW = new Date("2032-06-10T09:00:00.000Z");
const bearer = (token: string) => ({ authorization: `Bearer ${token}` });
let seq = 0;

/** G9: the team link seven days before a date (once), the approve step the day before, the words carried into the wish, a key on a client wish, the business logo only on that business's wishes. */
describe("G9 teams", () => {
  let t: TestApp;
  let db: PrismaService;
  let team: TeamDatesService;
  let notices: NoticesService;

  beforeAll(async () => {
    t = await createTestApp({ now: NOW });
    db = t.app.get(PrismaService);
    team = t.app.get(TeamDatesService);
    notices = t.app.get(NoticesService);
    notices.registerAll();
    const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
  });
  afterAll(() => t.close());
  beforeEach(() => t.clock.set(NOW));

  async function owner(over: Record<string, unknown> = {}) {
    const accountId = ids.next();
    const email = `g9-${RUN}-${++seq}@example.com`;
    await db.account.create({ data: { id: accountId, contact: email, sides: ["person", "business"], lastSide: "person" } });
    const token = `g9-${accountId}`;
    t.tokens.set(token, { kind: "user", accountId, sides: ["person", "business"] });
    const businessId = ids.next();
    await db.business.create({
      data: { id: businessId, accountId, name: "Acme", business: "Acme", since: NOW, plan: "studio", allowance: 35, used: 0, rolled: 0, month: "2032-06", renews: new Date("2032-07-01T09:00:00.000Z"), ...over },
    });
    return { accountId, token, businessId, email };
  }
  const login = async (businessId: string, status = "active") => {
    const contact = `g9l-${RUN}-${++seq}@example.com`;
    await db.login.create({ data: { id: ids.next(), businessId, contact, status } });
    return contact;
  };
  const person = async (businessId: string, name: string, birthday: string | null, start: string | null = null) => {
    const id = ids.next();
    await db.person.create({ data: { id, businessId, name, birthday: birthday ? new Date(`${birthday}T00:00:00Z`) : null, start: start ? new Date(`${start}T00:00:00Z`) : null } });
    return id;
  };
  const sentTo = async (prefix: string) => {
    const rows = await db.messageDelivery.findMany({ where: { idempotencyKey: { startsWith: prefix }, status: "queued" } });
    for (const r of rows) await notices.deliverNow(r.id);
    return rows.length;
  };

  const linkOf = (businessId: string) => db.teamDateLink.findMany({ where: { businessId } });
  const mailsOf = (linkId: string) => db.messageDelivery.count({ where: { idempotencyKey: { startsWith: `team-date:${linkId}:` } } });

  it("seven days before: ONE link, one email to each person the business listed, once per date", async () => {
    const o = await owner();
    await login(o.businessId);
    await login(o.businessId);
    await login(o.businessId, "invited"); // not a member yet: gets nothing
    await person(o.businessId, "Amaka Obi", "1990-06-17");
    await person(o.businessId, "Later One", "1990-06-18"); // 8 days away: no link yet
    const other = await owner();
    await person(other.businessId, "Elsewhere", "1991-06-17");
    await team.openLinks(NOW);
    const mine = await linkOf(o.businessId);
    expect(mine).toHaveLength(1);
    expect(mine[0].key.endsWith(":b:2032")).toBe(true);
    expect(await mailsOf(mine[0].id)).toBe(3); // the owner and two active logins
    expect((await linkOf(other.businessId))).toHaveLength(1);
    // a second run, a late run the same day and a replay send nothing more
    expect(await team.openLinks(NOW)).toBe(0);
    expect(await team.openLinks(new Date(NOW.getTime() + 3_600_000))).toBe(0);
    expect(await linkOf(o.businessId)).toHaveLength(1);
    expect(await mailsOf(mine[0].id)).toBe(3);
    expect(await sentTo(`team-date:${mine[0].id}:`)).toBe(3);
    const mail = t.email.sent.find((e) => e.to === o.email && e.text.includes(`/t/${mine[0].slug}`));
    expect(mail?.subject).toBe("Add your words to the wish for Amaka Obi");
    // the day after, the next person's date gets its own link
    t.clock.set(new Date(NOW.getTime() + D));
    await team.openLinks(t.clock.now());
    expect(await linkOf(o.businessId)).toHaveLength(2);
  });

  it("a work anniversary needs a year behind it: a start date this year gets no link", async () => {
    const o = await owner();
    await person(o.businessId, "New Starter", null, "2032-06-17");
    await person(o.businessId, "Old Hand", null, "2020-06-17");
    await team.openLinks(NOW);
    const links = await linkOf(o.businessId);
    expect(links.map((l) => l.forName)).toEqual(["Old Hand"]);
    expect(links[0].key.includes(":s:2032")).toBe(true);
  });

  it("the link takes words from a colleague with no account, at most 12, and closes when the date is approved", async () => {
    const o = await owner();
    const pid = await person(o.businessId, "Tolu Ade", "1992-06-17");
    await team.openLinks(NOW);
    const [link] = await linkOf(o.businessId);
    const view = await t.http().get(`/v1/team/${link.slug}`);
    expect(view.status).toBe(200);
    expect(view.body).toEqual({ forName: "Tolu", business: "Acme", day: "2032-06-17", open: true, count: 0 });
    expect((await t.http().post(`/v1/team/${link.slug}/message`).send({ name: "", words: "Hi" })).status).toBe(422);
    expect((await t.http().post(`/v1/team/${link.slug}/message`).send({ name: "Bola", words: "" })).status).toBe(422);
    expect((await t.http().post(`/v1/team/${link.slug}/message`).send({ name: "Bola", words: "x".repeat(281) })).status).toBe(422);
    expect((await t.http().get("/v1/team/tnotalinkatall")).status).toBe(404);
    for (let i = 0; i < 12; i++) {
      await db.teamDateMessage.create({ data: { id: ids.next(), linkId: link.id, fromName: `F${i}`, words: `words ${i}` } });
    }
    expect((await t.http().post(`/v1/team/${link.slug}/message`).send({ name: "Bola", words: "One too many" })).status).toBe(409);
    await db.teamDateMessage.deleteMany({ where: { linkId: link.id } });
    const ok = await t.http().post(`/v1/team/${link.slug}/message`).send({ name: "Bola Ige", words: "You make Mondays better." });
    expect(ok.status).toBe(201);
    expect((await t.http().get(`/v1/team/${link.slug}`)).body.count).toBe(1);
    // the owner approves: the words go into the wish, once
    const body = { client: "Tolu Ade", day: "2032-06-17", key: link.key, kind: "teams", occasion: "Staff birthday" };
    const a = await t.http().post(`/v1/business/client-wishes/${pid}/approve-date`).set(bearer(o.token)).send(body);
    expect(a.status).toBe(201);
    const b = await t.http().post(`/v1/business/client-wishes/${pid}/approve-date`).set(bearer(o.token)).send(body);
    expect(b.body.id).toBe(a.body.id);
    const gifts = await db.wishGatherGift.findMany({ where: { wishId: a.body.wishId } });
    expect(gifts).toHaveLength(1);
    expect(gifts[0]).toMatchObject({ kind: "words", fromName: "Bola", words: "You make Mondays better." });
    // the link is closed now
    expect((await t.http().get(`/v1/team/${link.slug}`)).body.open).toBe(false);
    expect((await t.http().post(`/v1/team/${link.slug}/message`).send({ name: "Late", words: "Too late" })).status).toBe(409);
  });

  it("the day before: the owner gets the approve step once, and none once the date is approved", async () => {
    const o = await owner();
    const p1 = await person(o.businessId, "Ife Ola", "1988-06-11");
    const p2 = await person(o.businessId, "Seun Ola", "1987-06-11");
    const approved = `${p2}:b:2032`;
    await db.approvedDate.create({ data: { id: ids.next(), businessId: o.businessId, key: approved } });
    expect(await team.askApprovers(NOW)).toBe(1);
    expect(await team.askApprovers(NOW)).toBe(0);
    expect(await team.askApprovers(new Date(NOW.getTime() + 3_600_000))).toBe(0);
    const links = await linkOf(o.businessId);
    expect(links).toHaveLength(2);
    const asked = await db.messageDelivery.findMany({ where: { templateKey: "team-approve", idempotencyKey: { in: links.map((l) => `team-approve:${l.id}`) } } });
    expect(asked).toHaveLength(1);
    await notices.deliverNow(asked[0].id);
    const mail = t.email.sent.find((e) => e.to === o.email && e.subject === "Approve the wish for Ife Ola");
    expect(mail?.text).toContain("/app/pro/people");
    expect(p1).toBeTruthy();
  });

  it("a key makes the same client wish once; a batch past the plan stops at the plan", async () => {
    const o = await owner({ allowance: 3 });
    const make = (i: number, key?: string) => t.http().post("/v1/business/client-wishes").set(bearer(o.token)).send({ client: `Person ${i}`, kind: "teams", occasion: "seasons-greetings", day: "2032-12-20", ...(key ? { key } : {}) });
    const a = await make(1, "greet:b1:p1");
    expect(a.status).toBe(201);
    const again = await make(1, "greet:b1:p1");
    expect(again.body.id).toBe(a.body.id);
    expect((await make(2, "greet:b1:p2")).status).toBe(201);
    expect((await make(3, "greet:b1:p3")).status).toBe(201);
    const full = await make(4, "greet:b1:p4");
    expect(full.status).toBe(402);
    expect(await db.clientWish.count({ where: { businessId: o.businessId } })).toBe(3);
    expect((await t.http().post("/v1/business/client-wishes").set(bearer(o.token)).send({ client: "X", kind: "teams", occasion: "seasons-greetings", day: "2032-12-20", key: "" })).status).toBe(422);
  });

  it("the logo and colours reach only that business's wishes", async () => {
    const svc = t.app.get<PublicWishesService>(PublicWishesService) as unknown as { businessOf(id: string | null): Promise<{ name: string; logo: unknown; colours: unknown } | null> };
    const o = await owner();
    const logo = ids.next();
    await db.storedFile.create({ data: { cleanAt: new Date(), id: logo, ownerAccountId: o.accountId, businessId: o.businessId, purpose: "brand_logo", objectKey: `files/${logo}`, contentType: "image/png", bytes: BigInt(10), status: "ready", variants: [], driver: "r2" } as never });
    await db.business.update({ where: { id: o.businessId }, data: { brand: { business: "Acme Ltd", logo, colours: ["#112233", "#445566"] } } });
    const plain = await owner();
    await db.business.update({ where: { id: plain.businessId }, data: { brand: { business: "Plain Co", line: "Made by" } } });
    const mine = await svc.businessOf(o.businessId);
    expect(mine?.name).toBe("Acme Ltd");
    expect(mine?.colours).toEqual(["#112233", "#445566"]);
    expect((mine?.logo as { url: string }).url).toContain("http");
    expect(await svc.businessOf(plain.businessId)).toBeNull(); // no logo, no colours: unchanged
    expect(await svc.businessOf(null)).toBeNull();
    // another business that names this logo gets no address for it
    const thief = await owner();
    await db.business.update({ where: { id: thief.businessId }, data: { brand: { business: "Thief", logo } } });
    expect(await svc.businessOf(thief.businessId)).toBeNull();
  });

  it("R1 M1: an office on one address adds 12 colleagues (30 an hour a link); a full link says 409 before any limit", async () => {
    const o = await owner();
    await person(o.businessId, "Rate Person", "1992-06-17");
    await team.openLinks(NOW);
    const [link] = await linkOf(o.businessId);
    for (let i = 0; i < 12; i++) {
      const r = await t.http().post(`/v1/team/${link.slug}/message`).send({ name: `Col${i}`, words: `hello ${i}` });
      expect(r.status).toBe(201);
    }
    const full = await t.http().post(`/v1/team/${link.slug}/message`).send({ name: "Extra", words: "one more" });
    expect(full.status).toBe(409);
    expect(JSON.stringify(full.body)).toContain("at most 12");
  });

  it("R1 M2: the logo and colours show on a played wish only while the plan includes branding", async () => {
    const svc = t.app.get<PublicWishesService>(PublicWishesService) as unknown as { businessOf(id: string | null): Promise<unknown> };
    const o = await owner();
    await db.business.update({ where: { id: o.businessId }, data: { brand: { business: "Acme", colours: ["#112233", "#445566"] } } });
    expect(await svc.businessOf(o.businessId)).not.toBeNull();
    await db.business.update({ where: { id: o.businessId }, data: { plan: "starter" } });
    expect(await svc.businessOf(o.businessId)).toBeNull();
    await db.business.update({ where: { id: o.businessId }, data: { plan: "studio", renews: new Date(NOW.getTime() - D) } });
    expect(await svc.businessOf(o.businessId)).toBeNull();
  });

  it("R1 L2: an owner who is also an active login gets the team email once", async () => {
    const o = await owner();
    await db.login.create({ data: { id: ids.next(), businessId: o.businessId, contact: o.email.toUpperCase(), status: "active" } });
    await person(o.businessId, "Twice Person", "1992-06-17");
    await team.openLinks(NOW);
    const [link] = await linkOf(o.businessId);
    expect(await mailsOf(link.id)).toBe(1);
  });

  it("R1 L3: a missed sweep is caught up for dates 1 to 7 days ahead, one link a date", async () => {
    const o = await owner();
    await person(o.businessId, "Missed One", "1992-06-13"); // 3 days ahead
    await person(o.businessId, "Far One", "1992-06-20"); // 10 days ahead: not yet
    await team.openLinks(NOW);
    const links = await linkOf(o.businessId);
    expect(links.map((l) => l.forName)).toEqual(["Missed One"]);
    await team.openLinks(NOW);
    await team.openLinks(new Date(NOW.getTime() + 3_600_000));
    expect(await linkOf(o.businessId)).toHaveLength(1);
    expect(await mailsOf(links[0].id)).toBe(1);
  });
});
