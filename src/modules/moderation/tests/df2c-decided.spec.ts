import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { account, B12App, b13App, bearer, liveWish, staffOf, uniqueAddress } from "../../showing/tests/b13-kit";

const ids = new UuidV7Maker();

/** DRIFT-FIX-2C: the "Decided" history of three staff queues, and what a staff read of one support thread adds under "Tied to". */
describe("DRIFT-FIX-2C: decided history and a thread's tie", () => {
  let t: B12App;
  let db: PrismaService;
  beforeAll(async () => {
    t = await b13App();
    db = t.db;
  });
  afterAll(() => t.close());

  it("moderation: a decided report is listed with what, the wish, who decided, when and why; the queue itself stays open items only", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner, { name: "Tola" });
    const mod = await staffOf(t, "moderator");
    const rep = await t.http().post("/v1/reports").set("X-Forwarded-For", uniqueAddress()).send({ slug: w.slug, reason: "abuse", note: "rude words" });
    expect((await t.http().get("/v1/admin/moderation/decided").set(bearer(mod.token))).body.items).toEqual(expect.not.arrayContaining([expect.objectContaining({ id: expect.anything(), what: "rude words" })]));
    const d = await t.http().post(`/v1/admin/moderation/${rep.body.id}/decide`).set(bearer(mod.token)).send({ decision: "keep", reason: "It is fine" });
    expect(d.status).toBe(200);
    const open = await t.http().get("/v1/admin/moderation?limit=50").set(bearer(mod.token));
    expect((open.body.items as { id: string }[]).some((i) => i.id === rep.body.id)).toBe(false);
    const got = await t.http().get("/v1/admin/moderation/decided").set(bearer(mod.token));
    expect(got.status).toBe(200);
    expect(got.body.nextCursor).toBeNull();
    const row = (got.body.items as Record<string, unknown>[]).find((i) => i.what === "rude words");
    expect(row).toMatchObject({ wish: w.no, forName: "Tola", decided: { decision: "keep", by: "Staff", reason: "It is fine" } });
    expect(Date.parse((row?.decided as { at: string }).at)).not.toBeNaN();
  });

  it("moderation: a flagged photo a person decided is listed too, as Allowed or Refused, with the reason", async () => {
    const owner = await account(t, ["creator"]);
    const mod = await staffOf(t, "moderator");
    const file = await db.storedFile.create({ data: { id: ids.next(), ownerAccountId: owner.accountId, purpose: "wish_photo", objectKey: `df2c/${ids.next()}`, contentType: "image/jpeg", bytes: 700n, status: "ready", variants: {}, driver: "r2" } as never });
    const res = await db.screeningResult.create({ data: { id: ids.next(), fileId: file.id, provider: "standin", verdict: "review", labels: [], reviewedBy: mod.id, finalVerdict: "pass" } as never });
    await db.auditEntry.create({ data: { id: ids.next(), actorType: "staff", actorId: mod.id, action: "screening.decide", subjectType: "ScreeningResult", subjectId: res.id, requestId: "df2c", section: "/admin/moderation", reason: "Looks fine to me" } as never });
    const got = await t.http().get("/v1/admin/moderation/decided").set(bearer(mod.token));
    expect(got.status).toBe(200);
    const row = (got.body.items as Record<string, unknown>[]).find((i) => i.queue === "flagged");
    expect(row).toMatchObject({ queue: "flagged", decided: { decision: "allow", reason: "Looks fine to me" } });
  });

  it("showing: a decided request is listed as Listed or Declined; a role that does not open the section is refused", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner, { name: "Bayo" });
    await t.http().post(`/v1/wishes/${w.id}/publish-requests`).set(bearer(owner.token)).send({ consent: true });
    const req = await db.publishRequest.findFirstOrThrow({ where: { wishId: w.id } });
    const ops = await staffOf(t, "ops");
    await t.http().post(`/v1/admin/showing/requests/${req.id}/decide`).set(bearer(ops.token)).send({ decision: "decline", reason: "Not this time" });
    const got = await t.http().get("/v1/admin/showing/decided").set(bearer(ops.token));
    expect(got.status).toBe(200);
    expect((got.body.items as Record<string, unknown>[]).find((i) => i.wish === w.no)).toMatchObject({ forName: "Bayo", decided: { decision: "decline", reason: "Not this time" } });
    const support = await staffOf(t, "support");
    expect((await t.http().get("/v1/admin/showing/decided").set(bearer(support.token))).status).toBe(403);
    expect((await t.http().get("/v1/admin/moderation/decided").set(bearer(support.token))).status).toBe(403);
    expect((await t.http().get("/v1/admin/showing/decided")).status).toBe(401);
  });

  it("styles review: the list opens for a reviewer and not for a moderator", async () => {
    const reviewer = await staffOf(t, "reviewer");
    const r = await t.http().get("/v1/admin/styles/review/decided").set(bearer(reviewer.token));
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body.items)).toBe(true);
    expect((await t.http().get("/v1/admin/styles/review/decided").set(bearer((await staffOf(t, "moderator")).token))).status).toBe(403);
  });

  it("support: a staff read of a thread gives the join date and the wish the person wrote about; the person's own read gives neither", async () => {
    const person = await account(t, ["creator"]);
    const w = await liveWish(t, person, { name: "Ife" });
    const sup = await staffOf(t, "support");
    const tid = ids.next();
    const when = new Date("2027-01-02T10:00:00.000Z");
    await db.supportThread.create({ data: { id: tid, accountId: person.accountId, contact: `df2c-${tid}@example.com`, subject: `About wish ${w.no}`, status: "open", priority: "normal", body: "Please look", text: "Please look", createdAt: when, updatedAt: when } });
    await db.supportMessage.create({ data: { id: ids.next(), threadId: tid, from: "customer", body: "Please look", fileIds: [], createdAt: when } });
    const read = await t.http().get(`/v1/admin/support/threads/${tid}`).set(bearer(sup.token));
    expect(read.status).toBe(200);
    expect(read.body).toMatchObject({ wish: w.no, wishFor: "Ife", wishState: "live", joinedAt: expect.any(String), wishOpensAt: expect.any(String) });
    const none = ids.next();
    await db.supportThread.create({ data: { id: none, accountId: person.accountId, contact: `df2c-${none}@example.com`, subject: "No wish named", status: "open", priority: "normal", body: "Hello", text: "Hello", createdAt: when, updatedAt: when } });
    const bare = await t.http().get(`/v1/admin/support/threads/${none}`).set(bearer(sup.token));
    expect(bare.body.wish ?? null).toBeNull();
    expect(bare.body.joinedAt).toEqual(expect.any(String));
    const own = await t.http().get(`/v1/support/threads/${tid}`).set(bearer(person.token));
    expect(own.body).not.toHaveProperty("joinedAt");
    expect(own.body).not.toHaveProperty("wishState");
    expect(own.body).not.toHaveProperty("wishOpensAt");
    expect(own.body).not.toHaveProperty("wishFor");
  });
});
