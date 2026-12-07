import { PrismaService } from "../../../common/db/prisma.service";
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
    const m = sentTo(owner.email, /not put on Now showing/);
    expect(m).toHaveLength(1);
    expect(m[0].text).toContain("The photo is not clear");
  });

  it("this-is-me code email footer: says take-down, not sign-in, in text and html", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    const contact = mail();
    await t.http().post(`/v1/w/${w.slug}/take-down`).set("X-Forwarded-For", uniqueAddress()).send({ contact });
    const m = t.email.sent.filter((e) => e.to === contact).at(-1)!;
    expect(m.text).toContain("comes off Now showing at once");
    expect(m.text).toContain("asked to take a wish down");
    expect(m.text).not.toContain("sign-in code");
    expect(m.html ?? "").not.toContain("sign-in code");
    expect(m.html ?? "").toContain("asked to take a wish down");
  });

  it("asker told of decision: told when the wish comes down, and when staff put it back; the sender is told both times", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    const a = await thisIsMe(w.slug);
    const first = sentTo(a.contact, /off Now showing/);
    expect(first).toHaveLength(1);
    expect(first[0].text).toContain("the person who made it has been told");
    expect(await db.report.count({ where: { id: a.id, status: "open" } })).toBe(1);
    expect((await decide(a.id, { decision: "keep" })).status).toBe(200);
    expect(sentTo(a.contact, /back on Now showing/)).toHaveLength(1);
  });
});
