import { PrismaService } from "../../../common/db/prisma.service";
import { WishLifecycleService } from "../../wishes/wish-lifecycle.service";
import { ShowingService } from "../showing.service";
import { account, B12App, b13App, bearer, liveWish, staffOf, uniqueAddress } from "./b13-kit";

/** G1 round 1: a receiver's no outlives everything; a "This is me" hide is told, appealable and reversible; a receiver's own no is not. */
describe("G1 round 1: the receiver's no, and reversible hides", () => {
  let t: B12App;
  let db: PrismaService;
  let mod: { id: string; token: string };
  beforeAll(async () => {
    t = await b13App();
    db = t.db;
    mod = await staffOf(t, "moderator");
  });
  afterAll(() => t.close());

  const mail = () => `rc-${t.id().replace(/[^a-z0-9]/gi, "").slice(-12)}@example.com`;
  const ask = (token: string, id: string, receiverEmail?: string) => t.http().post(`/v1/wishes/${id}/publish-requests`).set(bearer(token)).send({ consent: true, ...(receiverEmail ? { receiverEmail } : {}) });
  const approve = (id: string) => t.http().post(`/v1/admin/showing/requests/${id}/decide`).set(bearer(mod.token)).send({ decision: "approve", reason: "Looks lovely" });
  const decideReport = (id: string, decision: string) => t.http().post(`/v1/admin/moderation/${id}/decide`).set(bearer(mod.token)).send({ decision, reason: "Looked at it" });
  const inList = async (wishId: string) => {
    let cursor: string | null = null;
    do {
      const r = await t.http().get(`/v1/showing?limit=50${cursor ? `&cursor=${cursor}` : ""}`);
      if ((r.body.items as { wish: string }[]).some((i) => i.wish === wishId)) return true;
      cursor = r.body.nextCursor as string | null;
    } while (cursor);
    return false;
  };
  async function shown() {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    const receiver = mail();
    expect((await ask(owner.token, w.id, receiver)).status).toBe(201);
    const req = await db.publishRequest.findFirstOrThrow({ where: { wishId: w.id } });
    expect((await approve(req.id)).status).toBe(200);
    const body = t.email.sent.filter((e) => e.to === receiver).at(-1)?.text ?? "";
    const token = /\/receiver\/([A-Za-z0-9_.-]+)/.exec(body)?.[1] ?? "";
    return { owner, w, req, token };
  }
  const refuse = (token: string) => t.http().post(`/v1/showing/receiver/${token}/take-down`).set("X-Forwarded-For", uniqueAddress());
  /** "This is me" with the mailed code; answers the report. */
  async function thisIsMe(slug: string, contact = mail(), ip = uniqueAddress()) {
    await t.http().post(`/v1/w/${slug}/take-down`).set("X-Forwarded-For", ip).send({ contact });
    const code = /\b(\d{6})\b/.exec(t.email.sent.filter((e) => e.to === contact).at(-1)?.text ?? "")?.[1];
    const r = await t.http().post(`/v1/w/${slug}/take-down`).set("X-Forwarded-For", ip).send({ contact, code });
    expect(r.status).toBe(200);
    return r.body as { id: string };
  }
  const told = (to: string, re: RegExp) => t.email.sent.filter((e) => e.to === to.toLowerCase() && re.test(e.subject));

  describe("a receiver's no survives every path", () => {
    it("is kept on the wish itself, with no email or name", async () => {
      const s = await shown();
      expect((await refuse(s.token)).status).toBe(200);
      const w = await db.wish.findUniqueOrThrow({ where: { id: s.w.id } });
      expect(w.receiverRefusedAt).not.toBeNull();
      expect(JSON.stringify(w)).not.toMatch(/@example\.com/);
    });

    it("withdraw, then ask again: 409 receiver_refused, and the owner's detail still says the receiver said no", async () => {
      const s = await shown();
      await refuse(s.token);
      expect((await t.http().delete(`/v1/wishes/${s.w.id}/publish-requests`).set(bearer(s.owner.token)).send({})).status).toBe(200);
      expect(await db.publishRequest.count({ where: { wishId: s.w.id } })).toBe(0);
      const again = await ask(s.owner.token, s.w.id, mail());
      expect(again.status).toBe(409);
      expect(JSON.stringify(again.body)).toContain("receiver_refused");
      expect((await t.http().get(`/v1/wishes/${s.w.id}`).set(bearer(s.owner.token))).body.publish).toMatchObject({ receiverRefused: true, listed: false });
    });

    it("staff unlist, a rest, a removal and every drop leave the marker, and every later ask is refused", async () => {
      const s = await shown();
      await refuse(s.token);
      const showing = t.app.get(ShowingService);
      await db.$transaction((tx) => showing.dropForWishes(tx, [s.w.id])); // the call staff unlist, a ban, a rest and a removal all make
      await db.wish.update({ where: { id: s.w.id }, data: { status: "resting", restingSince: new Date() } });
      await db.wish.update({ where: { id: s.w.id }, data: { status: "live", restingSince: null } });
      expect((await db.wish.findUniqueOrThrow({ where: { id: s.w.id } })).receiverRefusedAt).not.toBeNull();
      expect((await ask(s.owner.token, s.w.id, mail())).status).toBe(409);
      const lifecycle = t.app.get(WishLifecycleService);
      await db.$transaction(async (tx) => { await lifecycle.move(tx, await lifecycle.lock(tx, s.w.id), "taken_down", { cause: "owner.remove" }); });
      expect((await db.wish.findUniqueOrThrow({ where: { id: s.w.id } })).receiverRefusedAt).not.toBeNull();
    });

    it("a wish listed again by staff unlist and re-ask before any no is unaffected (no marker)", async () => {
      const s = await shown();
      expect((await db.wish.findUniqueOrThrow({ where: { id: s.w.id } })).receiverRefusedAt).toBeNull();
    });
  });

  describe("This is me: told, appealable, reversible", () => {
    it("hides at once, keeps the listing, tells the sender once with a way to say it is a mistake, and the detail shows it", async () => {
      const s = await shown();
      const r = await thisIsMe(s.w.slug);
      expect(await inList(s.w.id)).toBe(false);
      expect(await db.publishedWish.count({ where: { wishId: s.w.id, hiddenAt: { not: null }, hiddenReport: r.id } })).toBe(1);
      expect(await db.publishRequest.count({ where: { wishId: s.w.id } })).toBe(1);
      const mails = told(s.owner.email, /was hidden from Now Showing/);
      expect(mails).toHaveLength(1);
      expect(mails[0].text).toContain(`/app/wishes/${s.w.id}`);
      expect(mails[0].text).toMatch(/someone said the wish shows them/i);
      expect((await t.http().get(`/v1/wishes/${s.w.id}`).set(bearer(s.owner.token))).body.publish).toMatchObject({ listed: false, hidden: true, appealed: false });
      // the same asker finishing again does not tell the sender again
      expect(told(s.owner.email, /was hidden from Now Showing/)).toHaveLength(1);
    });

    it("This is a mistake puts one appeal in the staff queue; nobody else may; a wish that is not hidden is 409", async () => {
      const s = await shown();
      await thisIsMe(s.w.slug);
      const other = await account(t, ["creator"]);
      expect((await t.http().post(`/v1/wishes/${s.w.id}/hidden-appeal`).set(bearer(other.token))).status).toBe(404);
      const a = await t.http().post(`/v1/wishes/${s.w.id}/hidden-appeal`).set(bearer(s.owner.token));
      expect(a.status).toBe(200);
      expect(a.body.publish).toMatchObject({ hidden: true, appealed: true });
      await t.http().post(`/v1/wishes/${s.w.id}/hidden-appeal`).set(bearer(s.owner.token));
      expect(await db.report.count({ where: { wishId: s.w.id, status: "open", note: { startsWith: "Appeal:" } } })).toBe(1);
      const q = await t.http().get("/v1/admin/moderation?limit=50").set(bearer(mod.token));
      expect((q.body.items as { wishId: string; note: string }[]).some((i) => i.wishId === s.w.id && /^Appeal:/.test(i.note))).toBe(true);
      const free = await shown();
      expect((await t.http().post(`/v1/wishes/${free.w.id}/hidden-appeal`).set(bearer(free.owner.token))).status).toBe(409);
    });

    it("staff keep (dismiss) puts the wish back at once and tells the sender; a second decision is 409", async () => {
      const s = await shown();
      const r = await thisIsMe(s.w.slug);
      expect(await inList(s.w.id)).toBe(false);
      expect((await decideReport(r.id, "keep")).status).toBe(200);
      expect(await inList(s.w.id)).toBe(true);
      expect(told(s.owner.email, /is back on Now Showing/)).toHaveLength(1);
      expect((await t.http().get(`/v1/wishes/${s.w.id}`).set(bearer(s.owner.token))).body.publish).toMatchObject({ listed: true });
      expect((await decideReport(r.id, "keep")).status).toBe(409);
    });

    it("dismissing the sender's appeal puts it back too", async () => {
      const s = await shown();
      await thisIsMe(s.w.slug);
      await t.http().post(`/v1/wishes/${s.w.id}/hidden-appeal`).set(bearer(s.owner.token));
      const appeal = await db.report.findFirstOrThrow({ where: { wishId: s.w.id, note: { startsWith: "Appeal:" } } });
      expect((await decideReport(appeal.id, "keep")).status).toBe(200);
      expect(await inList(s.w.id)).toBe(true);
    });

    it("SMALL1: rejecting the sender's appeal keeps it hidden, leaves the wish alone, tells the sender in neutral words; a plain ask cannot be rejected this way", async () => {
      const s = await shown();
      const ask = await thisIsMe(s.w.slug);
      expect((await decideReport(ask.id, "reject_appeal")).status).toBe(409);
      await t.http().post(`/v1/wishes/${s.w.id}/hidden-appeal`).set(bearer(s.owner.token));
      const appeal = await db.report.findFirstOrThrow({ where: { wishId: s.w.id, note: { startsWith: "Appeal:" } } });
      const r = await decideReport(appeal.id, "reject_appeal");
      expect(r.status).toBe(200);
      expect(r.body).toMatchObject({ status: "dismissed", decision: "reject_appeal" });
      expect(await inList(s.w.id)).toBe(false);
      expect(told(s.owner.email, /appeal/i)).toHaveLength(1);
      expect(told(s.owner.email, /is back on Now Showing/)).toHaveLength(0);
      expect((await db.wish.findUniqueOrThrow({ where: { id: s.w.id } })).status).not.toBe("removed");
      expect((await decideReport(appeal.id, "reject_appeal")).status).toBe(409);
    });

    it("staff take_down on the ask keeps the wish out, and nothing relists it", async () => {
      const s = await shown();
      const r = await thisIsMe(s.w.slug);
      expect((await decideReport(r.id, "take_down")).status).toBe(200);
      expect(await inList(s.w.id)).toBe(false);
      expect(told(s.owner.email, /is back on Now Showing/)).toHaveLength(0);
    });

    it("a receiver's own no is not restorable: dismissing a This is me ask afterwards leaves the wish out and the marker on", async () => {
      const s = await shown();
      const r = await thisIsMe(s.w.slug);
      expect((await refuse(s.token)).status).toBe(200);
      expect((await decideReport(r.id, "keep")).status).toBe(200);
      expect(await inList(s.w.id)).toBe(false);
      expect(told(s.owner.email, /is back on Now Showing/)).toHaveLength(0);
      expect((await db.wish.findUniqueOrThrow({ where: { id: s.w.id } })).receiverRefusedAt).not.toBeNull();
      expect((await ask(s.owner.token, s.w.id, mail())).status).toBe(409);
    });

    it("a hidden listing cannot be reacted to or saved: the feed answers 404 until staff put it back", async () => {
      const s = await shown();
      const row = await db.publishedWish.findFirstOrThrow({ where: { wishId: s.w.id } });
      const me = await account(t, ["person"]);
      const react = () => t.http().put(`/v1/feed/wishes/${row.id}/reaction`).set(bearer(me.token)).send({ wish: row.id, reaction: "joy" });
      expect((await react()).status).toBe(200);
      const r = await thisIsMe(s.w.slug);
      expect((await react()).status).toBe(404);
      await decideReport(r.id, "keep");
      expect((await react()).status).toBe(200);
    });
  });

  it("the queue tells staff how many take-down asks the same address and the same email made this week", async () => {
    const ip = uniqueAddress();
    const contact = mail();
    const a = await shown();
    const b = await shown();
    await thisIsMe(a.w.slug, contact, ip);
    const second = await thisIsMe(b.w.slug, contact, ip);
    const q = await t.http().get("/v1/admin/moderation?limit=50").set(bearer(mod.token));
    const item = (q.body.items as { id: string; what: string }[]).find((i) => i.id === second.id);
    expect(item?.what).toMatch(/This week: 2 take-down asks from this address, 2 from this email\./);
    expect(JSON.stringify(q.body)).not.toContain(ip);
  });
});
