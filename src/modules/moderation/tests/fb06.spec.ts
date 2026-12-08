import { PrismaService } from "../../../common/db/prisma.service";
import { ReportsService } from "../reports.service";
import { account, B12App, b13App, bearer, liveWish, staffOf, uniqueAddress } from "../../showing/tests/b13-kit";

/** FB06: staff restore brings the link back; take-downs and declines are mailed; "This is me" is told to both sides. */
describe("FB06: moderation take-down, restore, receiver trust", () => {
  let t: B12App;
  let db: PrismaService;
  let mod: { id: string; token: string };
  let ops: { id: string; token: string };
  beforeAll(async () => {
    t = await b13App();
    db = t.db;
    mod = await staffOf(t, "moderator");
    ops = await staffOf(t, "ops");
  });
  afterAll(() => t.close());

  const mail = () => `fb-${t.id().replace(/[^a-z0-9]/gi, "").slice(-12)}@example.com`;
  const decide = (id: string, body: object) => t.http().post(`/v1/admin/moderation/${id}/decide`).set(bearer(mod.token)).send({ reason: "Looked at it", ...body });
  const sentTo = (to: string, re: RegExp) => t.email.sent.filter((e) => e.to === to.toLowerCase() && re.test(e.subject));
  const link = async (slug: string) => (await t.http().get(`/v1/w/${slug}`)).status;

  async function thisIsMe(slug: string, contact = mail()) {
    const ip = uniqueAddress();
    await t.http().post(`/v1/w/${slug}/take-down`).set("X-Forwarded-For", ip).send({ contact });
    const code = /\b(\d{6})\b/.exec(t.email.sent.filter((e) => e.to === contact).at(-1)?.text ?? "")?.[1];
    const r = await t.http().post(`/v1/w/${slug}/take-down`).set("X-Forwarded-For", ip).send({ contact, code });
    expect(r.status).toBe(200);
    return { id: r.body.id as string, contact };
  }

  it("staff restore reactivates link: the public link answers 200 again after take down then restore", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    expect(await link(w.slug)).toBe(200);
    const url = `/v1/admin/wishes/${w.no}/actions`;
    expect((await t.http().post(url).set(bearer(mod.token)).send({ action: "take_down", reason: "reported twice" })).status).toBe(200);
    expect(await link(w.slug)).toBe(410);
    expect((await t.http().post(url).set(bearer(ops.token)).send({ action: "restore", reason: "was a mistake" })).status).toBe(200);
    expect(await link(w.slug)).toBe(200);
  });

  it("take_down mails sender: the sender is told it was taken down for a report, with the way to write to the team, and no mail says deleted", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    const rep = await t.http().post("/v1/reports").set("X-Forwarded-For", uniqueAddress()).send({ slug: w.slug, reason: "abuse" });
    expect((await decide(rep.body.id, { decision: "take_down" })).status).toBe(200);
    const m = sentTo(owner.email, /taken down after a report/);
    expect(m).toHaveLength(1);
    expect(m[0].text).toContain("report");
    expect(m[0].text).toContain("/contact");
    expect(m[0].text.toLowerCase()).not.toContain("deleted");
    expect(m[0].text).not.toContain("30 days");
  });

  it("declined publish mails sender: with the reason staff wrote", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    expect((await t.http().post(`/v1/wishes/${w.id}/publish-requests`).set(bearer(owner.token)).send({ consent: true })).status).toBe(201);
    const req = await db.publishRequest.findFirstOrThrow({ where: { wishId: w.id } });
    const r = await t.http().post(`/v1/admin/showing/requests/${req.id}/decide`).set(bearer(ops.token)).send({ decision: "decline", reason: "The photo is not clear" });
    expect(r.status).toBe(200);
    const m = sentTo(owner.email, /not put on Now Showing/);
    expect(m).toHaveLength(1);
    expect(m[0].text).toContain("The photo is not clear");
  });

  const list = (wishId: string) => db.publishedWish.create({ data: { id: t.id(), wishId, title: "Shown" } });
  const codeMail = async (slug: string, contact: string) => {
    await t.http().post(`/v1/w/${slug}/take-down`).set("X-Forwarded-For", uniqueAddress()).send({ contact });
    return t.email.sent.filter((e) => e.to === contact).at(-1)!;
  };

  it("this-is-me code email footer: says take-down, not sign-in, in text and html; on Now Showing it says the wish comes off", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    await list(w.id);
    const m = await codeMail(w.slug, mail());
    expect(m.text).toContain("comes off Now Showing at once");
    expect(m.text).toContain("asked to take a wish down");
    expect(m.text).not.toContain("sign-in code");
    expect(m.html ?? "").not.toContain("sign-in code");
    expect(m.html ?? "").toContain("asked to take a wish down");
  });

  it("V-FB06: no take-down code is mailed for a wish that is already taken down", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    const rep = await t.http().post("/v1/reports").set("X-Forwarded-For", uniqueAddress()).send({ slug: w.slug, reason: "abuse" });
    expect((await decide(rep.body.id, { decision: "take_down" })).status).toBe(200);
    const to = mail();
    const r = await t.http().post(`/v1/w/${w.slug}/take-down`).set("X-Forwarded-For", uniqueAddress()).send({ contact: to });
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(t.email.sent.filter((e) => e.to === to)).toHaveLength(0);
  });

  it("this-is-me not on Now Showing: the code email and the confirm mail do not say it came off or that the maker was told", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    const contact = mail();
    const m = await codeMail(w.slug, contact);
    expect(m.text).not.toContain("comes off Now Showing at once");
    expect(m.text).toContain("not on Now Showing");
    expect(m.html ?? "").not.toContain("comes off Now Showing");
    const a = await thisIsMe(w.slug, contact);
    const told = sentTo(contact, /look at your ask/);
    expect(told).toHaveLength(1);
    expect(told[0].text).toContain("has not been told");
    expect(told[0].text).not.toContain("It is off Now Showing now");
    expect(sentTo(contact, /off Now Showing/)).toHaveLength(0);
    expect(sentTo(owner.email, /hidden from Now Showing|hidden/i)).toHaveLength(0);
    expect(a.id).toBeTruthy();
  });

  it("asker told of decision: told when the wish comes down, and when staff put it back; the sender is told both times", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    await list(w.id);
    const a = await thisIsMe(w.slug);
    const first = sentTo(a.contact, /off Now Showing/);
    expect(first).toHaveLength(1);
    expect(first[0].text).toContain("the person who made it has been told");
    expect(sentTo(owner.email, /hidden/i)).toHaveLength(1);
    expect(await db.report.count({ where: { id: a.id, status: "open" } })).toBe(1);
    expect((await decide(a.id, { decision: "keep" })).status).toBe(200);
    expect(sentTo(a.contact, /back on Now Showing/)).toHaveLength(1);
  });

  it("take-down counts: an open this-is-me ask is counted as a take-down request, not as a report", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    const reports = (): Promise<{ reports: number; takedowns: number }> => t.app.get(ReportsService, { strict: false }).counts();
    const before = await reports();
    await thisIsMe(w.slug);
    const mid = await reports();
    expect(mid.takedowns).toBe(before.takedowns + 1);
    expect(mid.reports).toBe(before.reports);
    await t.http().post("/v1/reports").set("X-Forwarded-For", uniqueAddress()).send({ slug: w.slug, reason: "abuse" });
    const after = await reports();
    expect(after.reports).toBe(mid.reports + 1);
    expect(after.takedowns).toBe(mid.takedowns);
  });
});
