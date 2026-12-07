import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaService } from "../../common/db/prisma.service";
import type { TestApp } from "../../../test/kit/app";
import { uniqueAddress } from "../../../test/kit/app";
import { ownDatabase } from "../../../test/kit/own-db";
import { RUN, testSlug, testWishNo } from "../../../test/kit/unique";
import { NoticesService } from "../notices/notices.service";
import { filesApp, ids, makeAccount, WEBM } from "../stored-files/tests/files-kit";

/** G8 (DOC-GAP row 2): the group wish's gather link has one question and a deadline, hides and orders what friends gave, nudges the late, and tells friends when the wish is opened. */
describe("G8 the gather link, Acts I to III", () => {
  let t: TestApp;
  let db: PrismaService;
  const own = ownDatabase("g8");
  beforeAll(async () => {
    own.use();
    ({ t, db } = await filesApp());
    t.app.get(NoticesService).registerAll();
    // the messages' wording is seeded data (the same seed the app runs)
    const root = join(__dirname, "../../..");
    const r = spawnSync(process.execPath, [join(root, "scripts/seed.mjs")], { cwd: root, env: process.env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
  });
  afterAll(async () => {
    await t.close();
    own.drop();
  });
  let n = 0;
  const mail = () => `g8-${RUN}-${++n}@example.test`.toLowerCase();
  const NOW = new Date("2026-01-01T09:00:00.000Z");
  beforeEach(() => t.clock.set(NOW));

  async function setup(status: "draft" | "sealed" | "live" = "draft", over: Record<string, unknown> = {}) {
    const me = await makeAccount(db, t);
    await db.account.update({ where: { id: me.id }, data: { name: "Ada Obi" } });
    const id = ids.next();
    await db.wish.create({ data: { id, accountId: me.id, status, ticket: "keepsake", kind: "group", occasion: "birthday", styleSlug: "classic", timeZone: "Africa/Lagos", name: "Chidi Eze", content: { letter: { paras: ["private words"] } }, ...(status !== "draft" ? { no: testWishNo(), sealedAt: new Date("2025-12-01T00:00:00.000Z"), opensAt: new Date("2099-01-01T00:00:00.000Z") } : {}), ...over } as never });
    const auth = { authorization: `Bearer ${me.token}` };
    const link = await t.http().get(`/v1/wishes/${id}/gather`).set(auth);
    expect(link.status).toBe(200);
    return { me, id, auth, slug: link.body.slug as string };
  }
  type W = Awaited<ReturnType<typeof setup>>;
  const owner = (w: W) => t.http().get(`/v1/wishes/${w.id}/gather`).set(w.auth);
  const friend = (slug: string) => t.http().get(`/v1/g/${slug}`).set("x-forwarded-for", uniqueAddress());
  const words = (slug: string, name: string, text: string) => t.http().post(`/v1/g/${slug}/gift`).set("x-forwarded-for", uniqueAddress()).send({ name, words: text });
  async function voice(slug: string, name = "Kemi") {
    const a = await t.http().post(`/v1/g/${slug}/voice`).set("x-forwarded-for", uniqueAddress()).send({ name, contentType: "audio/webm", bytes: 4000, seconds: 4 });
    expect(a.status).toBe(201);
    const u = new URL(a.body.upload.url as string);
    expect((await t.http().put(`/v1/standin-storage${u.pathname}${u.search}`).set("content-type", "audio/webm").send(WEBM(4000))).status).toBe(200);
    const c = await t.http().post(`/v1/g/${slug}/voice/${a.body.id}/confirm`).set("x-forwarded-for", uniqueAddress()).send({});
    expect(c.body.state).toBe("ready");
    return a.body.id as string;
  }
  /** the wish is open now, with a public link; its public read as a receiver gets it */
  async function open(w: W) {
    const slug = testSlug("g8");
    await db.wishLink.create({ data: { id: ids.next(), slug, wishId: w.id, active: true } });
    await db.wish.update({ where: { id: w.id }, data: { opensAt: new Date("2020-01-01T00:00:00.000Z") } });
    return slug;
  }
  const read = (slug: string) => t.http().get(`/v1/w/${slug}`).set("x-forwarded-for", uniqueAddress());
  const send = async (prefix: string) => {
    const notices = t.app.get(NoticesService);
    for (const r of await db.messageDelivery.findMany({ where: { idempotencyKey: { startsWith: prefix }, status: "queued" } })) await notices.deliverNow(r.id);
  };

  it("1. the owner sets one question and a deadline; the friend page shows both; bad values and strangers are refused", async () => {
    const w = await setup("draft");
    expect((await friend(w.slug)).body).toMatchObject({ question: null, deadline: null, open: true });
    const at = new Date(NOW.getTime() + 3 * 86_400_000).toISOString();
    const set = await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ question: "  What do you love most about her?  ", deadline: at });
    expect(set.status).toBe(200);
    expect(set.body).toMatchObject({ question: "What do you love most about her?", deadline: at, open: true });
    expect((await friend(w.slug)).body).toMatchObject({ question: "What do you love most about her?", deadline: at, open: true, reason: null });
    // one field alone leaves the other as it was
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ question: "Tell us a story." })).body).toMatchObject({ question: "Tell us a story.", deadline: at });
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ question: "x".repeat(141) })).status).toBe(422);
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ deadline: NOW.toISOString() })).status).toBe(422); // not in the future
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ deadline: "soon" })).status).toBe(422);
    const other = await makeAccount(db, t);
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set({ authorization: `Bearer ${other.token}` }).send({ question: "Mine now" })).status).toBe(404);
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/settings`).send({ question: "Mine now" })).status).toBe(401);
    expect((await owner(w)).body.question).toBe("Tell us a story.");
    const clear = await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ question: null, deadline: null });
    expect(clear.body).toMatchObject({ question: null, deadline: null });
  });

  it("2. deadline edges: one second before it a friend adds; at it and after it the link says it closed, in words, for the page and for every add", async () => {
    const w = await setup("draft");
    const at = new Date(NOW.getTime() + 60_000);
    await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ deadline: at.toISOString() }).expect(200);
    t.clock.set(new Date(at.getTime() - 1000));
    expect((await words(w.slug, "Kemi", "Before the time.")).status).toBe(201);
    expect((await friend(w.slug)).body.open).toBe(true);
    t.clock.set(at); // the very instant: closed
    const f = await friend(w.slug);
    expect(f.body.open).toBe(false);
    expect(f.body.reason).toMatch(/closed on 1 January 2026/);
    const late = await words(w.slug, "Tobi", "Too late.");
    expect(late.status).toBe(409);
    expect(JSON.stringify(late.body)).toMatch(/closed on 1 January 2026/);
    expect((await t.http().post(`/v1/g/${w.slug}/voice`).set("x-forwarded-for", uniqueAddress()).send({ name: "Tobi", contentType: "audio/webm", bytes: 4000, seconds: 4 })).status).toBe(409);
    expect((await owner(w)).body.open).toBe(false);
    // the owner moves the deadline out and the link is open again; what came before is kept
    t.clock.set(new Date(at.getTime() + 1000));
    const later = new Date(at.getTime() + 86_400_000).toISOString();
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ deadline: later })).body.open).toBe(true);
    expect((await words(w.slug, "Tobi", "In time now.")).status).toBe(201);
    expect(((await owner(w)).body.gifts as unknown[]).length).toBe(2);
  });

  it("3. a hidden piece is kept for the owner and never in the public read; shown again it returns; a stranger cannot hide", async () => {
    const w = await setup("sealed");
    const a = await words(w.slug, "Kemi", "Kemi's words.");
    const b = await words(w.slug, "Tobi", "Tobi's words.");
    const v = await voice(w.slug, "Ngozi");
    const slug = await open(w);
    const names = async () => ((await t.http().post(`/v1/w/${slug}/opens`).set("x-forwarded-for", uniqueAddress())).body.friends as Array<{ from: string; kind: string }>).map((f) => `${f.kind}:${f.from}`);
    expect(await names()).toEqual(["words:Kemi", "words:Tobi", "voice:Ngozi"]);
    const other = await makeAccount(db, t);
    expect((await t.http().patch(`/v1/wishes/${w.id}/gather/pieces/${a.body.id}`).set({ authorization: `Bearer ${other.token}` }).send({ hidden: true })).status).toBe(404);
    expect((await t.http().patch(`/v1/wishes/${w.id}/gather/pieces/${a.body.id}`).send({ hidden: true })).status).toBe(401);
    expect((await t.http().patch(`/v1/wishes/${w.id}/gather/pieces/not-an-id`).set(w.auth).send({ hidden: true })).status).toBe(404);
    expect((await t.http().patch(`/v1/wishes/${w.id}/gather/pieces/${ids.next()}`).set(w.auth).send({ hidden: true })).status).toBe(404);
    expect((await t.http().patch(`/v1/wishes/${w.id}/gather/pieces/${a.body.id}`).set(w.auth).send({ hidden: "yes" })).status).toBe(422);
    for (const id of [a.body.id, v]) expect((await t.http().patch(`/v1/wishes/${w.id}/gather/pieces/${id}`).set(w.auth).send({ hidden: true })).status).toBe(200);
    const kept = (await owner(w)).body;
    expect((kept.gifts as Array<{ id: string; hidden: boolean }>).map((g) => [g.id === a.body.id, g.hidden])).toEqual([[true, true], [false, false]]);
    expect(kept.voices[0]).toMatchObject({ id: v, hidden: true });
    expect(kept.order).toHaveLength(3); // still listed for the owner
    const shown = await names();
    expect(shown).toEqual(["words:Tobi"]);
    const raw = JSON.stringify((await read(slug)).body);
    expect(raw).not.toContain("Kemi's words");
    expect(raw).not.toContain(a.body.id);
    expect(raw).not.toContain(v);
    expect(await db.wishGatherGift.count({ where: { id: a.body.id } })).toBe(1); // kept, not erased
    await t.http().patch(`/v1/wishes/${w.id}/gather/pieces/${a.body.id}`).set(w.auth).send({ hidden: false }).expect(200);
    expect(await names()).toContain("words:Kemi");
    expect(b.status).toBe(201);
  });

  it("4. the owner reorders; the order is kept and the played wish follows it; unknown, repeated and stranger's ids are refused", async () => {
    const w = await setup("sealed");
    const ids3 = [] as string[];
    for (const [who, text] of [["Kemi", "One."], ["Tobi", "Two."], ["Ife", "Three."]]) ids3.push((await words(w.slug, who, text)).body.id as string);
    const slug = await open(w);
    const played = async () => ((await t.http().post(`/v1/w/${slug}/opens`).set("x-forwarded-for", uniqueAddress())).body.friends as Array<{ words: string }>).map((f) => f.words);
    expect(await played()).toEqual(["One.", "Two.", "Three."]);
    const want = [ids3[2], ids3[0], ids3[1]];
    const r = await t.http().put(`/v1/wishes/${w.id}/gather/order`).set(w.auth).send({ ids: want });
    expect(r.status).toBe(200);
    expect(r.body.order).toEqual(want);
    expect((await owner(w)).body.order).toEqual(want); // persisted
    expect(await played()).toEqual(["Three.", "One.", "Two."]);
    // a piece named alone goes first; the others follow as they came
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/order`).set(w.auth).send({ ids: [ids3[1]] })).body.order).toEqual([ids3[1], ids3[0], ids3[2]]);
    // a hidden piece is skipped in the played wish and keeps its place in the owner's list
    await t.http().put(`/v1/wishes/${w.id}/gather/order`).set(w.auth).send({ ids: want }).expect(200);
    await t.http().patch(`/v1/wishes/${w.id}/gather/pieces/${ids3[0]}`).set(w.auth).send({ hidden: true }).expect(200);
    expect(await played()).toEqual(["Three.", "Two."]);
    expect((await owner(w)).body.order).toEqual(want);
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/order`).set(w.auth).send({ ids: [ids3[0], ids3[0]] })).status).toBe(422);
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/order`).set(w.auth).send({ ids: [ids.next()] })).status).toBe(404);
    const other = await makeAccount(db, t);
    const o = { authorization: `Bearer ${other.token}` };
    expect((await t.http().put(`/v1/wishes/${w.id}/gather/order`).set(o).send({ ids: want })).status).toBe(404);
    const w2 = await setup("draft");
    expect((await t.http().put(`/v1/wishes/${w2.id}/gather/order`).set(w2.auth).send({ ids: [ids3[0]] })).status).toBe(404); // another wish's piece
    expect((await owner(w)).body.order).toEqual(want);
  });

  it("5. nudge: one reminder each, at most once a day; friends who already added, and a friend with no email, are not mailed; closed link and strangers refused", async () => {
    const w = await setup("draft");
    await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ question: "What do you love most about her?", deadline: new Date(NOW.getTime() + 5 * 86_400_000).toISOString() }).expect(200);
    await words(w.slug, "Kemi", "I already added.");
    const ana = mail(), kemi = mail();
    const friends = [{ name: "Ana Bello", email: ana }, { name: "Kemi Ade", email: kemi }, { name: "Tolu Ojo", phone: "08031472093" }];
    const r = await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends });
    expect(r.status).toBe(200);
    expect(r.body.sent).toBe(1);
    expect(r.body.results).toEqual([{ name: "Ana Bello", state: "sent" }, { name: "Kemi Ade", state: "added" }, { name: "Tolu Ojo", state: "no-email" }]);
    expect((r.body.view.friends as Array<{ name: string; how: string; state: string }>).map((f) => [f.name, f.how, f.state])).toEqual([["Ana Bello", "email", "nudged-today"], ["Kemi Ade", "email", "added"], ["Tolu Ojo", "phone", "waiting"]]);
    expect(JSON.stringify(r.body)).not.toContain(ana);
    await send("gather-nudge:");
    const got = t.email.sent.filter((e) => e.to === ana);
    expect(got).toHaveLength(1);
    expect(got[0].text).toContain("What do you love most about her?");
    expect(got[0].text).toContain(`/g/${w.slug}`);
    expect(got[0].text).toContain("Hi Ana");
    expect(t.email.sent.some((e) => e.to === kemi)).toBe(false);
    // the same day again: nobody more is mailed
    const again = await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends });
    expect(again.body.sent).toBe(0);
    expect((again.body.results as Array<{ state: string }>).map((x) => x.state)).toEqual(["already-today", "added", "no-email"]);
    await send("gather-nudge:");
    expect(t.email.sent.filter((e) => e.to === ana)).toHaveLength(1);
    // two taps at once send one
    const next = new Date(NOW.getTime() + 86_400_000);
    t.clock.set(next);
    const both = await Promise.all([1, 2].map(() => t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [friends[0]] })));
    expect(both.map((x) => x.body.sent as number).sort()).toEqual([0, 1]);
    await send("gather-nudge:");
    expect(t.email.sent.filter((e) => e.to === ana)).toHaveLength(2); // the next day: one more
    expect(await db.wishGatherFriend.count({ where: { wishId: w.id } })).toBe(3); // the named friends are kept once each
    // bad input, strangers
    expect((await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [{ name: "Bad", email: "not-an-email" }] })).status).toBe(422);
    expect((await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [{ name: "Nothing" }] })).status).toBe(422);
    // no one named: the friends named before are nudged again (the next day, with nothing sent from the page)
    t.clock.set(new Date(NOW.getTime() + 2 * 86_400_000));
    const redo = await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [] });
    expect((redo.body.results as Array<{ state: string }>).map((x) => x.state)).toEqual(["sent", "added", "no-email"]);
    const empty = await setup("draft");
    expect((await t.http().post(`/v1/wishes/${empty.id}/gather/nudge`).set(empty.auth).send({ friends: [] })).status).toBe(422);
    const other = await makeAccount(db, t);
    expect((await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set({ authorization: `Bearer ${other.token}` }).send({ friends })).status).toBe(404);
    expect((await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).send({ friends })).status).toBe(401);
    // the deadline has passed or the link is off: nothing is sent
    t.clock.set(new Date(NOW.getTime() + 6 * 86_400_000));
    expect((await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [{ name: "Late", email: mail() }] })).status).toBe(409);
    await t.http().put(`/v1/wishes/${w.id}/gather/settings`).set(w.auth).send({ deadline: null }).expect(200);
    await t.http().post(`/v1/wishes/${w.id}/gather/off`).set(w.auth).send({}).expect(200);
    expect((await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [{ name: "Late", email: mail() }] })).status).toBe(409);
  });

  it("5a. E11: a wish whose opening time has come (job not yet run) takes no nudge: 409 and nothing queued", async () => {
    const w = await setup("sealed");
    const who = mail();
    await open(w);
    const r = await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [{ name: "Late Friend", email: who }] });
    expect(r.status).toBe(409);
    expect(await db.messageDelivery.count({ where: { templateKey: "gather-nudge", to: who } })).toBe(0);
  });

  it("5a2. SW4: a draft with a past date still takes voices; a sealed wish past its date does not", async () => {
    const d = await setup("draft");
    await db.wish.update({ where: { id: d.id }, data: { opensAt: new Date("2020-01-01T00:00:00.000Z") } });
    expect((await words(d.slug, "Early Friend", "still writing this one")).status).toBe(201);
    const s = await setup("sealed");
    await open(s);
    expect((await words(s.slug, "Late Friend", "too late")).status).toBe(409);
  });

  it("5b. many nudges at the same moment to one new address send exactly one mail, and keep one friend row", async () => {
    for (const count of [2, 10, 10, 10]) {
      const w = await setup("draft");
      const who = mail();
      const rs = await Promise.all(Array.from({ length: count }, () => t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [{ name: "Fresh Friend", email: who }] })));
      expect(rs.map((x) => x.status)).toEqual(Array(count).fill(200));
      expect(rs.reduce((a, x) => a + (x.body.sent as number), 0)).toBe(1);
      await send("gather-nudge:");
      expect(t.email.sent.filter((e) => e.to === who)).toHaveLength(1);
      expect(await db.wishGatherFriend.count({ where: { wishId: w.id, email: who } })).toBe(1);
    }
  });

  it("5c. a nudge for a friend whose email and phone sit on two earlier rows merges them into one and sends exactly one mail (no 500)", async () => {
    const w = await setup("draft");
    const a = mail();
    const old = new Date("2025-12-01T00:00:00.000Z");
    const rowA = ids.next();
    await db.wishGatherFriend.create({ data: { id: rowA, wishId: w.id, name: "Cee", email: a, createdAt: old } });
    await db.wishGatherFriend.create({ data: { id: ids.next(), wishId: w.id, name: "Cee", phone: "+2348031472093", createdAt: new Date(old.getTime() + 1000) } });
    const r = await t.http().post(`/v1/wishes/${w.id}/gather/nudge`).set(w.auth).send({ friends: [{ name: "Cee", email: a.toUpperCase(), phone: "08031472093" }] });
    expect(r.status).toBe(200);
    expect(r.body.sent).toBe(1);
    await send("gather-nudge:");
    expect(t.email.sent.filter((e) => e.to === a)).toHaveLength(1);
    const rows = await db.wishGatherFriend.findMany({ where: { wishId: w.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: rowA, email: a, phone: "+2348031472093" });
  });

  it("5d. the unique-friend migration treats emails without regard to case and phones without spaces, and the indexes then hold", async () => {
    const w = await setup("draft");
    const a = mail();
    await db.$executeRawUnsafe(`DROP INDEX "wish_gather_friend_wishId_email_key"`);
    await db.$executeRawUnsafe(`DROP INDEX "wish_gather_friend_wishId_phone_key"`);
    try {
      await db.wishGatherFriend.create({ data: { id: ids.next(), wishId: w.id, name: "Old", email: a, phone: "+234 803 147 2093", createdAt: new Date("2025-12-01T00:00:00.000Z") } });
      await db.wishGatherFriend.create({ data: { id: ids.next(), wishId: w.id, name: "New", email: a.toUpperCase(), phone: "+2348031472093", createdAt: new Date("2025-12-02T00:00:00.000Z") } });
      const sql = readFileSync(join(__dirname, "../../../prisma/migrations/20261221090000_gather_friend_unique_g8r1/migration.sql"), "utf8").split("\n").filter((l) => !l.startsWith("--")).join("\n");
      for (const stmt of sql.split(";").map((x) => x.trim()).filter(Boolean)) await db.$executeRawUnsafe(stmt);
      const rows = await db.wishGatherFriend.findMany({ where: { wishId: w.id } });
      expect(rows.map((x) => [x.name, x.email, x.phone])).toEqual([["Old", a, "+2348031472093"]]);
    } finally {
      for (const i of ["email", "phone"]) await db.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "wish_gather_friend_wishId_${i}_key" ON "wish_gather_friend"("wishId", "${i}")`);
    }
  });

  it("6. a friend leaves an email; the receiver's first opening sends each one mail, once; a second opening, or a repeat, sends none", async () => {
    const w = await setup("sealed");
    const a = mail(), b = mail();
    const ok = await t.http().post(`/v1/g/${w.slug}/notify`).set("x-forwarded-for", uniqueAddress()).send({ email: ` ${a.toUpperCase()} ` });
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({ saved: true });
    expect((await t.http().post(`/v1/g/${w.slug}/notify`).set("x-forwarded-for", uniqueAddress()).send({ email: a })).status).toBe(200); // the same again
    expect((await t.http().post(`/v1/g/${w.slug}/notify`).set("x-forwarded-for", uniqueAddress()).send({ email: b })).status).toBe(200);
    expect(await db.wishGatherNotify.count({ where: { wishId: w.id } })).toBe(2);
    expect((await t.http().post(`/v1/g/${w.slug}/notify`).set("x-forwarded-for", uniqueAddress()).send({ email: "nope" })).status).toBe(422);
    expect((await t.http().post(`/v1/g/gnotalink12345/notify`).set("x-forwarded-for", uniqueAddress()).send({ email: a })).status).toBe(404);
    // nothing goes before the wish is opened
    expect(t.email.sent.some((e) => e.to === a)).toBe(false);
    const slug = await open(w);
    expect((await t.http().post(`/v1/w/${slug}/opens`).set("x-forwarded-for", uniqueAddress())).status).toBe(200);
    await send("gather-opened:");
    for (const to of [a, b]) {
      const got = t.email.sent.filter((e) => e.to === to);
      expect(got).toHaveLength(1);
      expect(got[0].text).toContain("Chidi");
      expect(got[0].text).toContain("Ada");
    }
    expect((await t.http().post(`/v1/w/${slug}/opens`).set("x-forwarded-for", uniqueAddress())).status).toBe(200);
    await send("gather-opened:");
    expect(t.email.sent.filter((e) => e.to === a)).toHaveLength(1);
    expect(await db.wishGatherNotify.count({ where: { wishId: w.id, notifiedAt: { not: null } } })).toBe(2);
    // an opened wish takes no more emails
    expect((await t.http().post(`/v1/g/${w.slug}/notify`).set("x-forwarded-for", uniqueAddress()).send({ email: mail() })).status).toBe(409);
  });

  it("7. words reach the limit of 280 characters, a friend's voice plays with the rest, and a stranger cannot edit or read the owner's side", async () => {
    const w = await setup("sealed");
    expect((await words(w.slug, "Kemi", "a".repeat(280))).status).toBe(201);
    expect((await words(w.slug, "Kemi", "a".repeat(281))).status).toBe(422);
    const v = await voice(w.slug, "Ngozi");
    const slug = await open(w);
    const f = (await t.http().post(`/v1/w/${slug}/opens`).set("x-forwarded-for", uniqueAddress())).body.friends as Array<{ kind: string; from: string; url: string | null; id: string }>;
    const mine = f.find((x) => x.kind === "voice");
    expect(mine).toMatchObject({ id: v, from: "Ngozi", url: expect.any(String) });
    // a friend (no account) cannot reach any owner route
    for (const [method, path, body] of [["put", `/v1/wishes/${w.id}/gather/settings`, { question: "x" }], ["put", `/v1/wishes/${w.id}/gather/order`, { ids: [] }], ["patch", `/v1/wishes/${w.id}/gather/pieces/${v}`, { hidden: true }], ["post", `/v1/wishes/${w.id}/gather/nudge`, { friends: [{ name: "A", email: mail() }] }]] as const) {
      expect((await t.http()[method](path).send(body)).status).toBe(401);
    }
    expect((await t.http().get(`/v1/wishes/${w.id}/gather`)).status).toBe(401);
  });
});
