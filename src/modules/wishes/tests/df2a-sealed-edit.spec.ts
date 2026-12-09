import { IdGenerator } from "../../../common/ports/ids.port";
import { boot } from "../../concierge/tests/kit";

const NOW = new Date("2027-03-08T09:00:00.000Z");

/** DRIFT-FIX-2A: a sealed wish nobody has opened may change its words and open date; nothing else moves, nothing is charged. */
describe("DF2A: editing a sealed wish before it opens", () => {
  let k: Awaited<ReturnType<typeof boot>>;
  beforeAll(async () => {
    k = await boot("df2a", NOW);
  });
  afterAll(() => k.t.close());
  beforeEach(() => k.t.clock.set(NOW));

  const make = async (status: "sealed" | "live") => {
    const u = await k.account();
    const id = await k.wish(u.id, {
      status, name: "Ada", styleSlug: "noir", ticket: "keepsake", opensAt: new Date("2027-03-20T09:00:00.000Z"),
      ...(status === "live" ? { openedAt: new Date("2027-03-07T09:00:00.000Z") } : {}),
      content: { letter: { paras: ["Happy birthday."] } },
    });
    return { u, id };
  };
  const version = async (id: string) => (await k.db.wish.findUniqueOrThrow({ where: { id } })).version;
  const patch = async (u: { auth: string }, id: string, body: Record<string, unknown>) =>
    k.t.http().patch(`/v1/wishes/${id}`).set("Authorization", u.auth).send({ version: await version(id), ...body });

  it("a sealed wish takes new words, a new name and a new date, and keeps its style, ticket, number and link", async () => {
    const { u, id } = await make("sealed");
    const before = await k.db.wish.findUniqueOrThrow({ where: { id } });
    const r = await patch(u, id, { name: "Ada O.", content: { letter: { paras: ["Happy birthday, Ada."] } }, opensAt: "2027-03-25T10:00", timeZone: "Africa/Lagos" });
    expect(r.status).toBe(200);
    const after = await k.db.wish.findUniqueOrThrow({ where: { id } });
    expect(after.name).toBe("Ada O.");
    expect(JSON.stringify(after.content)).toContain("Happy birthday, Ada.");
    expect(after.opensAt!.toISOString()).toBe("2027-03-25T09:00:00.000Z");
    expect(after.status).toBe("sealed");
    expect(after.styleSlug).toBe(before.styleSlug);
    expect(after.ticket).toBe(before.ticket);
    expect(after.accountId).toBe(before.accountId);
    expect(after.no).toBe(before.no);
    expect(after.openedAt).toBeNull();
  });
  it("the style, the kind, the keep time and the opening stay shut on a sealed wish", async () => {
    const { u, id } = await make("sealed");
    for (const body of [{ style: "dawn" }, { kind: "love" }, { occasion: "birthday" }, { keep: "year" }, { content: { opening: { id: "open" } } }]) {
      const r = await patch(u, id, body);
      expect(r.status).toBe(409);
      expect(r.body.error.code).toBe("wish_locked");
    }
    expect((await k.db.wish.findUniqueOrThrow({ where: { id } })).styleSlug).toBe("noir");
  });
  it("an open date in the past, or none, is refused", async () => {
    const { u, id } = await make("sealed");
    expect((await patch(u, id, { opensAt: "2027-03-01T10:00", timeZone: "Africa/Lagos" })).status).toBe(422);
    expect((await patch(u, id, { opensAt: "" })).status).toBe(422);
  });
  it("a wish that has been opened is shut", async () => {
    const { u, id } = await make("live");
    const r = await patch(u, id, { name: "Bea" });
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe("wish_locked");
  });

  /* round 2: a sealed wish after an edit is still a wish the SEAL would have accepted (same status, code and words) */
  const nid = () => k.t.app.get(IdGenerator).id();
  const fileOf = async (accountId: string, over: Record<string, unknown> = {}) => {
    const fid = nid();
    await k.db.storedFile.create({ data: { cleanAt: new Date(), id: fid, ownerAccountId: accountId, purpose: "wish_photo", objectKey: `k/${fid}`, contentType: "image/jpeg", bytes: 10n, status: "ready", variants: {}, driver: "r2", ...over } as never });
    return fid;
  };
  it("a 90 second clip on a Moment ticket (no clip slots) is refused as the seal refuses it", async () => {
    const { u, id } = await make("sealed");
    await k.db.wish.update({ where: { id }, data: { ticket: "moment" } });
    const clip = await fileOf(u.id, { purpose: "video_clip", lengthMs: 90000 });
    const r = await patch(u, id, { content: { story: { clips: [{ clipId: clip }] } } });
    expect(r.status).toBe(422);
    expect(r.body.error.fields.clips).toBeDefined();
    expect(await k.db.wishFile.count({ where: { wishId: id } })).toBe(0);
  });
  it("a name of nothing or spaces, and a wish with every part removed, are refused as the seal refuses them", async () => {
    const { u, id } = await make("sealed");
    for (const name of ["", "   "]) {
      const r = await patch(u, id, { name });
      expect(r.status).toBe(422);
      expect(r.body.error.fields.name).toBe("Who is it for?");
    }
    const r = await patch(u, id, { content: { letter: null } });
    expect(r.status).toBe(422);
    expect(r.body.error.fields.content).toBe("Write at least one part of the wish.");
    expect((await k.db.wish.findUniqueOrThrow({ where: { id } })).name).toBe("Ada");
  });
  it("an open date more than five years ahead is refused with the seal's words", async () => {
    const { u, id } = await make("sealed");
    const r = await patch(u, id, { opensAt: "2099-01-01T09:00", timeZone: "Europe/London" });
    expect(r.status).toBe(422);
    expect(r.body.error.fields.opensAt).toMatch(/at most 5 years/);
  });
  it("the wedding day of a sealed wish cannot move; the same value and the maker's own notes still save", async () => {
    const { u, id } = await make("sealed");
    const r = await patch(u, id, { makerNote: { wedding: "2030-01-01" } });
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe("wish_locked");
    expect((await k.db.wish.findUniqueOrThrow({ where: { id } })).weddingDate).toBeNull();
    expect((await patch(u, id, { makerNote: { at: "name" } })).status).toBe(200);
    expect((await patch(u, id, { makerNote: { wedding: null } })).status).toBe(200);
  });
  it("after a good edit the ticket, number, link, extras, owner, business, keep and secret are exactly as before", async () => {
    const { u, id } = await make("sealed");
    await k.db.wish.update({ where: { id }, data: { no: "FW-DF2A-9", keep: "month", adds: ["extra.portrait-video"] as never, passcodeHash: "hash-x" } });
    await k.db.wishLink.create({ data: { id: nid(), slug: `df2a-${id.slice(-8)}`, wishId: id, active: true } });
    const pick = async () => {
      const w = await k.db.wish.findUniqueOrThrow({ where: { id } });
      const links = await k.db.wishLink.findMany({ where: { wishId: id }, orderBy: { slug: "asc" } });
      return JSON.stringify({ t: w.ticket, no: w.no, adds: w.adds, a: w.accountId, b: w.businessId, keep: w.keep, p: w.passcodeHash, s: w.styleSlug, k: w.kind, o: w.occasion, links: links.map((l) => [l.slug, l.active]) });
    };
    const before = await pick();
    const r = await patch(u, id, { name: "Ada Two", content: { letter: { paras: ["Another line."] } }, opensAt: "2027-03-25T10:00", timeZone: "Africa/Lagos" });
    expect(r.status).toBe(200);
    expect(await pick()).toBe(before);
  });
});
