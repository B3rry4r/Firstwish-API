import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { holdSettingLock } from "../../../../test/kit/setting-lock";
import { RUN } from "../../../../test/kit/unique";
import { JobsService } from "../../jobs/jobs.service";
import { makeStaff, seedRoleTable, tag } from "../../staff-accounts/tests/staff-kit";
import { SubmissionsService } from "../submissions.service";

/* FB07 (STY-sh02, STY-sh03, STY-sh04, STY-F3 and the privacy of the review): the public line of an approved style is never the private brief, every decision
   tells the creator, a refusal keeps its review used, and no other creator can decide, read or see the brief of a style. */
const ROOT = join(__dirname, "../../../..");
const NOW = new Date("2034-08-10T09:00:00.000Z");
const DAY = 86_400_000;
const ids = new UuidV7Maker();
type Body = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

let t: TestApp;
let db: PrismaService;
let jobs: JobsService;
const staff: Record<string, string> = {};
let seq = 0;
// the upload checks read the price book's file limits, which the Prices specs change: this spec holds the same lock they do
let releaseSetting: () => Promise<void>;

const goodDoc = (over: Body = {}): Body => ({
  name: "Gold hour", base: "noir", brief: "Warm light.", theme: {}, scenes: { letter: { layers: {} } }, art: [],
  made: { kinds: ["love"], occasions: {}, best: "portrait" }, tags: { mood: ["warm"], palette: "gold", family: "noir" }, still: "fade",
  poster: { frame: "cover" }, holds: { portrait: "bars", landscape: "fills" }, rights: { confirmed: true, words: "Mine." }, ...over,
});

beforeAll(async () => {
  releaseSetting = await holdSettingLock();
  t = await createTestApp({ now: NOW });
  db = t.app.get(PrismaService);
  jobs = t.app.get(JobsService);
  t.app.get(SubmissionsService).registerAll();
  const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
  await seedRoleTable(db);
  for (const role of ["owner", "reviewer"] as const) {
    const s = await makeStaff(db, [role]);
    staff[role] = `staff-${role}-${tag()}`;
    t.tokens.set(staff[role], { kind: "staff", staffId: s.id, roles: [role] });
  }
});
afterAll(async () => {
  await t.close();
  await releaseSetting();
});
beforeEach(() => t.clock.set(NOW));

const sh = (role: string) => ({ Authorization: `Bearer ${staff[role]}` });

async function creator() {
  const id = ids.next();
  await db.account.create({ data: { id, contact: `ab13-${RUN}-${++seq}@example.com`, handle: `ab13${tag()}`, sides: ["person", "creator"], lastSide: "creator" } });
  await db.creator.create({ data: { id: ids.next(), accountId: id, name: `Maker ${seq}` } });
  await db.creatorState.create({
    data: { id: ids.next(), accountId: id, plan: "creator", credits: 3, reviewsLeft: 5, extraReviews: 0, packs: 0, renews: new Date(NOW.getTime() + 20 * DAY), periodEndsAt: new Date(NOW.getTime() + 20 * DAY), on: true, signed: false },
  });
  const token = `c-${tag()}`;
  t.tokens.set(token, { kind: "user", accountId: id, sides: ["person", "creator"] });
  return { id, h: { Authorization: `Bearer ${token}` } };
}
type Creator = Awaited<ReturnType<typeof creator>>;

const post = (c: Creator, path: string, body: Body = {}) => t.http().post(`/v1${path}`).set(c.h).send(body);
const get = (c: Creator, path: string) => t.http().get(`/v1${path}`).set(c.h);

async function draft(c: Creator, over: Body = {}): Promise<Body> {
  const r = await post(c, "/studio/styles", { style: goodDoc(over) });
  expect(r.status).toBe(201);
  return r.body as Body;
}
async function submit(c: Creator, d: Body): Promise<string> {
  const r = await post(c, `/studio/styles/${d.id}/submissions`);
  expect(r.status).toBe(201);
  return r.body.submission.id as string;
}
async function checked(c: Creator, d: Body): Promise<string> {
  const sid = await submit(c, d);
  await jobs.runDue(5, [`check:${sid}`]);
  return sid;
}
const decide = (sid: string, body: Body) => t.http().post(`/v1/admin/styles/review/${sid}/decide`).set(sh("reviewer")).send(body);
async function approved(c: Creator, over: Body = {}): Promise<Body> {
  const d = await draft(c, over);
  expect((await decide(await checked(c, d), { decision: "approve", reason: "Looks good" })).status).toBe(200);
  return d;
}
const slugOf = (d: Body) => `studio-${d.id}`;
const BRIEF = "PRIVATE-BRIEF a soft gold look for my sister Ada, keep her name out of it";
const stateOf = (accountId: string) => db.creatorState.findUniqueOrThrow({ where: { accountId } });
const mailsTo = async (accountId: string) => {
  const rows = await db.messageDelivery.findMany({ where: { templateKey: "decision", vars: { path: ["accountId"], equals: accountId } }, orderBy: { createdAt: "asc" } });
  return rows.map((r) => ({ status: r.status, subject: (r.vars as Body).data.subject as string, text: (r.vars as Body).data.text as string, key: r.idempotencyKey as string }));
};
const noticesOf = (accountId: string) => db.notice.findMany({ where: { accountId, kind: "publish_notice" }, orderBy: { createdAt: "asc" } });
/** every page of the public style list, as one body */
async function allStyles(): Promise<{ status: number; body: { items: Body[] } }> {
  const items: Body[] = [];
  let cursor = "";
  for (let i = 0; i < 40; i++) {
    const r = await t.http().get(`/v1/styles?limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
    if (r.status !== 200) return { status: r.status, body: { items } };
    items.push(...(r.body.items as Body[]));
    if (!r.body.nextCursor) break;
    cursor = r.body.nextCursor as string;
  }
  return { status: 200, body: { items } };
}
const everything = (x: unknown) => JSON.stringify(x);

describe("STY-sh02: the public line of a style is its own, never the brief", () => {
  it("approved style line is not the brief: lists, the creator's page and the style read give a neutral line (or the creator's own) and no brief", async () => {
    const c = await creator();
    const d = await approved(c, { brief: BRIEF });
    const slug = slugOf(d);
    const one = await t.http().get(`/v1/styles/${slug}`);
    expect(one.status).toBe(200);
    expect(one.body.line).not.toContain("PRIVATE-BRIEF");
    expect(one.body.line).toBe("Gold hour, a style for love wishes.");
    expect(one.body.feel).toBe(one.body.line);
    expect(one.body.document.brief).toBeNull();
    expect(one.body.document.rights).toBeNull();
    // STY-F5: the byline can name and link the creator
    const who = await db.account.findUniqueOrThrow({ where: { id: c.id } });
    expect(one.body.creator).toMatchObject({ handle: who.handle, name: expect.stringContaining("Maker") });
    expect(one.body.by).toBe(who.handle);
    const list = await allStyles();
    expect(list.status).toBe(200);
    const mine = list.body.items.find((s) => s.slug === slug);
    expect(mine?.line).toBe(one.body.line);
    const handle = (await db.account.findUniqueOrThrow({ where: { id: c.id } })).handle as string;
    const page = await t.http().get(`/v1/creators/${handle}/styles`);
    expect(page.status).toBe(200);
    expect((page.body.items as Body[]).map((s): unknown => s.line)).toEqual([one.body.line]);
    for (const r of [one, list, page]) expect(everything(r.body)).not.toContain("PRIVATE-BRIEF");
  });

  it("the creator's own line is the public line, unless it is the brief itself", async () => {
    const c = await creator();
    const d = await approved(c, { brief: BRIEF, line: "Warm gold for a birthday letter." });
    expect((await t.http().get(`/v1/styles/${slugOf(d)}`)).body.line).toBe("Warm gold for a birthday letter.");
    const same = await approved(c, { brief: BRIEF, line: BRIEF });
    expect((await t.http().get(`/v1/styles/${slugOf(same)}`)).body.line).toBe("Gold hour, a style for love wishes.");
  });

  it("a style approved before this fix, whose stored line is the brief, reads with the neutral line", async () => {
    const c = await creator();
    const d = await approved(c, { brief: BRIEF });
    await db.style.update({ where: { id: d.id }, data: { line: BRIEF, feel: BRIEF } });
    const one = await t.http().get(`/v1/styles/${slugOf(d)}`);
    expect(one.body.line).toBe("Gold hour, a style for love wishes.");
    expect(everything((await allStyles()).body)).not.toContain("PRIVATE-BRIEF");
    expect(everything((await t.http().get(`/v1/creators/${(await db.account.findUniqueOrThrow({ where: { id: c.id } })).handle}/styles`)).body)).not.toContain("PRIVATE-BRIEF");
  });
});

describe("STY-sh03 and STY-sh04: every decision tells the creator; only the checks give a review back", () => {
  it("decide notifies creator: approve", async () => {
    const c = await creator();
    const d = await draft(c);
    const sid = await checked(c, d);
    expect((await decide(sid, { decision: "approve", reason: "Looks good" })).status).toBe(200);
    const mails = await mailsTo(c.id);
    expect(mails).toHaveLength(1);
    expect(mails[0]).toMatchObject({ subject: "Your style was approved", status: "delivered", key: `style-approved:${sid}` });
    expect(mails[0].text).toContain('"Gold hour" was approved');
    const contact = (await db.account.findUniqueOrThrow({ where: { id: c.id } })).contact;
    const sent = t.email.sent.filter((m) => m.subject === "Your style was approved" && m.to === contact);
    expect(sent).toHaveLength(1);
    expect(sent[0].html).toContain("<table");
    const notes = await noticesOf(c.id);
    expect(notes.map((n) => [n.subject, n.status])).toEqual([["Your style was approved", "sent"]]);
    expect(notes[0].body).toContain("approved");
    const feed = await get(c, "/me/notices");
    expect((feed.body.items as Body[]).map((i): unknown => i.subject)).toContain("Your style was approved");
  });

  it("decide notifies creator: return, and the words the team wrote reach the creator", async () => {
    const c = await creator();
    const sid = await checked(c, await draft(c));
    expect((await decide(sid, { decision: "return", reason: "Change it", note: "The first scene is too dim." })).status).toBe(200);
    const mails = await mailsTo(c.id);
    expect(mails.map((m) => m.subject)).toEqual(["Your style was sent back"]);
    expect(mails[0].text).toContain("The first scene is too dim.");
    expect((await noticesOf(c.id)).map((n) => n.subject)).toEqual(["Your style was sent back"]);
  });

  it("decide notifies creator: refuse, and a refused style keeps its review used", async () => {
    const c = await creator();
    const before = (await stateOf(c.id)).reviewsLeft ?? 0;
    const sid = await checked(c, await draft(c));
    expect((await stateOf(c.id)).reviewsLeft).toBe(before - 1);
    expect((await decide(sid, { decision: "refuse", reason: "Not for us", note: "We cannot use this one." })).status).toBe(200);
    const mails = await mailsTo(c.id);
    expect(mails.map((m) => m.subject)).toEqual(["Your style was not accepted"]);
    expect(mails[0].text).toContain("This review is used.");
    expect((await noticesOf(c.id)).map((n) => n.subject)).toEqual(["Your style was not accepted"]);
    expect((await stateOf(c.id)).reviewsLeft).toBe(before - 1);
  });

  it("decide notifies creator: auto-return, and the checks give the review back", async () => {
    const c = await creator();
    const before = (await stateOf(c.id)).reviewsLeft ?? 0;
    const d = await draft(c, { still: "", scenes: { ending: { layers: { "action#1": { hidden: true } } } }, theme: { ink: "#777777", ground: "#888888" } });
    const sid = await submit(c, d);
    expect((await stateOf(c.id)).reviewsLeft).toBe(before - 1);
    await jobs.runDue(5, [`check:${sid}`]);
    expect((await get(c, `/studio/styles/${d.id}`)).body.status).toBe("returned");
    expect((await stateOf(c.id)).reviewsLeft).toBe(before);
    const mails = await mailsTo(c.id);
    expect(mails.map((m) => m.subject)).toEqual(["Your style was sent back by the checks"]);
    expect(mails[0].text).toContain("This review is given back to you.");
    expect((await noticesOf(c.id)).map((n) => n.subject)).toEqual(["Your style was sent back by the checks"]);
  });
});

describe("STY-F3: a style that carries the rights tick can be approved", () => {
  it("the review shows rights confirmed and Approve succeeds; the tick is the creator's own word", async () => {
    const c = await creator();
    const d = await draft(c, { rights: { confirmed: true } });
    const sid = await checked(c, d);
    const q = await t.http().get("/v1/admin/styles/review?limit=50").set(sh("reviewer"));
    const row = (q.body.items as Body[]).find((s) => s.id === sid);
    expect(row?.rights).toEqual({ confirmed: true });
    expect((await decide(sid, { decision: "approve", reason: "Fine" })).status).toBe(200);
    expect((await get(c, `/studio/styles/${d.id}`)).body.rights).toEqual({ confirmed: true });
  });
});

describe("FB07: the server's own rules on a send-in and on the style line", () => {
  it("a send-in without the rights tick is 422 and uses no review; a line over 120 letters is 422 with words, not cut", async () => {
    const c = await creator();
    const d = await draft(c, { rights: { confirmed: false } });
    const r = await post(c, `/studio/styles/${d.id}/submissions`);
    expect(r.status).toBe(422);
    expect(r.body.error.fields["rights.confirmed"]).toMatch(/rights/);
    const tick = await t.http().patch(`/v1/studio/styles/${d.id}`).set(c.h).send({ style: goodDoc({ version: d.version, rights: { confirmed: true } }) });
    expect(tick.status).toBe(200);
    expect((await post(c, `/studio/styles/${d.id}/submissions`)).status).toBe(201);
    const long = await post(c, "/studio/styles", { style: goodDoc({ line: "x".repeat(121) }) });
    expect(long.status).toBe(422);
    expect(JSON.stringify(long.body.error.fields)).toMatch(/at most 120/);
    expect((await post(c, "/studio/styles", { style: goodDoc({ line: "x".repeat(120) }) })).status).toBe(201);
  });
});

describe("T2: no other creator can decide, read or see the brief of a style", () => {
  it("another creator cannot decide, cannot read the review queue, cannot read the style, and no public read has the brief", async () => {
    const owner = await creator();
    const other = await creator();
    const d = await draft(owner, { brief: BRIEF });
    const sid = await checked(owner, d);
    expect((await t.http().post(`/v1/admin/styles/review/${sid}/decide`).set(other.h).send({ decision: "approve", reason: "mine now" })).status).toBe(403);
    expect((await t.http().get("/v1/admin/styles/review").set(other.h)).status).toBe(403);
    expect((await t.http().get("/v1/admin/styles/review")).status).toBe(401);
    expect((await get(other, `/studio/styles/${d.id}`)).status).toBe(404);
    expect((await get(other, "/studio/styles")).body.items).toEqual([]);
    expect((await post(other, `/studio/styles/${d.id}/withdraw`)).status).toBe(404);
    expect((await post(other, `/studio/styles/${d.id}/submissions`)).status).toBe(404);
    expect((await get(other, `/studio/styles/${d.id}/files`)).status).toBe(404);
    // while it waits for review, and after it is approved, no public read carries the brief
    const handle = (await db.account.findUniqueOrThrow({ where: { id: owner.id } })).handle as string;
    const reads = async () => [await t.http().get(`/v1/styles/studio-${d.id}`), await allStyles(), await t.http().get(`/v1/creators/${handle}/styles`), await t.http().get(`/v1/creators/${handle}`), await t.http().get("/v1/creators?limit=50"), await t.http().get("/v1/styles/levels")];
    for (const r of await reads()) expect(everything(r.body)).not.toContain("PRIVATE-BRIEF");
    expect((await decide(sid, { decision: "approve", reason: "Fine" })).status).toBe(200);
    for (const r of await reads()) expect(everything(r.body)).not.toContain("PRIVATE-BRIEF");
  });
});
