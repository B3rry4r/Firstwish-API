import { PrismaService } from "../../common/db/prisma.service";
import type { TestApp } from "../../../test/kit/app";
import { uniqueAddress } from "../../../test/kit/app";
import { ownDatabase } from "../../../test/kit/own-db";
import { testSlug, testWishNo } from "../../../test/kit/unique";
import { ERASE_WISH_FILE_PREFIX } from "../wishes/wish-lifecycle.service";
import { JobsService } from "../jobs/jobs.service";
import { GATHER_ASKS_PER_ADDRESS_PER_HOUR } from "../public-wishes/link-limits";
import { filesApp, ids, makeAccount } from "../stored-files/tests/files-kit";
import { phonePhoto, phonePng } from "../stored-files/tests/ab23-pictures";

/** GW1 (OW1): a friend on a gather link gives pictures and words as well as a voice: the owner's photo path, the wish's photo limit, the owner's removal, the receiver's view, the erase. */
describe("OW1 a friend's pictures and words", () => {
  let t: TestApp;
  let db: PrismaService;
  const own = ownDatabase("gw1");
  beforeAll(async () => {
    own.use();
    ({ t, db } = await filesApp());
  });
  afterAll(async () => {
    await t.close();
    own.drop();
  });

  async function setup(status: "draft" | "sealed" | "live" = "draft", over: Record<string, unknown> = {}) {
    const me = await makeAccount(db, t);
    await db.account.update({ where: { id: me.id }, data: { name: "Ada Obi" } });
    const id = ids.next();
    await db.wish.create({ data: { id, accountId: me.id, status, ticket: "keepsake", kind: "birthday", occasion: "birthday", styleSlug: "classic", timeZone: "Africa/Lagos", name: "Chidi Eze", content: { letter: { paras: ["private words"] } }, ...(status !== "draft" ? { no: testWishNo(), sealedAt: new Date("2026-01-01T00:00:00.000Z"), opensAt: new Date("2099-01-01T00:00:00.000Z") } : {}), ...over } as never });
    const auth = { authorization: `Bearer ${me.token}` };
    const link = await t.http().get(`/v1/wishes/${id}/gather`).set(auth);
    expect(link.status).toBe(200);
    return { me, id, auth, slug: link.body.slug as string, link };
  }
  const address = () => uniqueAddress();
  const ask = (slug: string, body: Record<string, unknown>, from: string = address()) => t.http().post(`/v1/g/${slug}/gift`).set("x-forwarded-for", from).send({ name: "Kemi", ...body });
  const jpeg = async (w = 640, h = 480) => phonePhoto(w, h);
  const put = async (url: string, bytes: Buffer, type = "image/jpeg") => {
    const u = new URL(url);
    expect((await t.http().put(`/v1/standin-storage${u.pathname}${u.search}`).set("content-type", type).send(bytes)).status).toBe(200);
  };
  const confirm = (slug: string, id: string) => t.http().post(`/v1/g/${slug}/photo/${id}/confirm`).set("x-forwarded-for", address()).send({});
  /** a friend gives n pictures (and words) all the way through: ask, signed puts, confirms */
  async function give(slug: string, n: number, words?: string, name = "Kemi") {
    const pics = await Promise.all(Array.from({ length: n }, (_, i) => jpeg(600 + i, 400)));
    const a = await ask(slug, { name, ...(words !== undefined ? { words } : {}), photos: pics.map((b) => ({ contentType: "image/jpeg", bytes: b.length })) });
    expect(a.status).toBe(201);
    const done: Array<{ id: string; confirm: { status: number; body: Record<string, unknown> } }> = [];
    for (let i = 0; i < n; i++) {
      await put(a.body.photos[i].upload.url, pics[i]);
      done.push({ id: a.body.photos[i].id, confirm: await confirm(slug, a.body.photos[i].id) });
    }
    return { ask: a, done };
  }
  const owner = (w: { id: string; auth: Record<string, string> }) => t.http().get(`/v1/wishes/${w.id}/gather`).set(w.auth);

  it("1. a friend with no account gives 2 pictures and words: the owner sees each with the first name; the friend's view says what may be given", async () => {
    const w = await setup("draft");
    const f = await t.http().get(`/v1/g/${w.slug}`).set("x-forwarded-for", address());
    expect(f.body).toMatchObject({ open: true, photosMax: 3, wordsMax: 280, photoRoom: 15, photoMaxBytes: 15 * 1024 * 1024 });
    const g = await give(w.slug, 2, "Happy birthday, Chidi.", "Kemi Bello");
    expect(g.done.map((d) => d.confirm.status)).toEqual([200, 200]);
    expect(g.done.map((d) => d.confirm.body.state)).toEqual(["ready", "ready"]);
    const v = await owner(w);
    expect(v.body.photoRoom).toBe(13);
    expect(v.body.gifts).toHaveLength(3);
    type Gift = { id: string; kind: string; from: string; url: string; variants: Array<{ width: number }> };
    const photos = (v.body.gifts as Gift[]).filter((x) => x.kind === "photo");
    expect(photos.map((p) => p.from)).toEqual(["Kemi", "Kemi"]);
    expect(photos[0]).toMatchObject({ state: "ready" });
    expect(photos[0]?.url).toEqual(expect.any(String));
    expect(photos[0]?.variants.map((s) => s.width)).toEqual([320, 768, 1600]);
    expect((v.body.gifts as Gift[]).find((x) => x.kind === "words")).toMatchObject({ from: "Kemi", words: "Happy birthday, Chidi." });
    // the stored files are the clean copy, made by the owner's own photo path
    const row = await db.storedFile.findUniqueOrThrow({ where: { id: photos[0].id } });
    expect(row).toMatchObject({ purpose: "wish_photo", status: "ready", ownerAccountId: w.me.id });
    expect(row.cleanAt).not.toBeNull();
    // words alone, and a picture alone, are enough
    expect((await ask(w.slug, { words: "Just words." })).status).toBe(201);
    expect((await give(w.slug, 1)).done[0]?.confirm.status).toBe(200);
  });

  it("2. refusals in words: a 4th picture, 281 characters, a HEIC, nothing at all, a bad name", async () => {
    const w = await setup("draft");
    const four = await ask(w.slug, { photos: [1, 2, 3, 4].map(() => ({ contentType: "image/jpeg", bytes: 1000 })) });
    expect(four.status).toBe(422);
    expect(JSON.stringify(four.body)).toContain("Up to 3 pictures at a time");
    const long = await ask(w.slug, { words: "a".repeat(281) });
    expect(long.status).toBe(422);
    expect(JSON.stringify(long.body)).toContain("Up to 280 characters");
    expect((await ask(w.slug, { words: "é".repeat(280) })).status).toBe(201); // characters, not bytes
    const heic = await ask(w.slug, { photos: [{ contentType: "image/heic", bytes: 1000 }] });
    expect(heic.status).toBe(422);
    expect(JSON.stringify(heic.body)).toContain("Send a JPEG or PNG");
    expect((await ask(w.slug, { photos: [{ contentType: "image/svg+xml", bytes: 1000 }] })).status).toBe(422);
    expect((await ask(w.slug, {})).status).toBe(422);
    expect((await ask(w.slug, { words: "   " })).status).toBe(422);
    expect((await ask(w.slug, { name: "", words: "hi" })).status).toBe(422);
    expect((await ask(w.slug, { name: "<b>x</b>", words: "hi" })).status).toBe(422);
    expect((await ask(w.slug, { photos: [{ contentType: "image/jpeg", bytes: 16 * 1024 * 1024 }] })).status).toBe(422);
    // a refused ask leaves nothing behind (the HEIC ask made no row, the 3-then-bad ask made none)
    const bad = await ask(w.slug, { words: "mixed", photos: [{ contentType: "image/jpeg", bytes: 1000 }, { contentType: "image/heic", bytes: 1000 }] });
    expect(bad.status).toBe(422);
    expect(await db.wishGatherGift.count({ where: { wishId: w.id, words: "mixed" } })).toBe(0);
    expect(await db.storedFile.count({ where: { ownerAccountId: w.me.id, status: "pending" } })).toBe(0);
    // a picture that is not a picture is refused at confirm, in words, and leaves no row
    const a = await ask(w.slug, { photos: [{ contentType: "image/jpeg", bytes: 40 }] });
    expect(a.status).toBe(201);
    await put(a.body.photos[0].upload.url, Buffer.alloc(40, 1));
    const c = await confirm(w.slug, a.body.photos[0].id);
    expect(c.body.state === "refused" || c.status >= 400).toBe(true);
    expect(await db.wishGatherGift.count({ where: { id: a.body.photos[0].id } })).toBe(0);
  });

  it("3. the link's rules are HS1's: off, no longer taking, another link, an unknown link", async () => {
    const w = await setup("draft");
    const x = await setup("draft");
    const a = await ask(w.slug, { photos: [{ contentType: "image/jpeg", bytes: 1000 }] });
    expect(a.status).toBe(201);
    // another link cannot confirm (or add to) this wish's picture
    expect((await confirm(x.slug, a.body.photos[0].id)).status).toBe(404);
    expect((await t.http().delete(`/v1/wishes/${x.id}/gather/gifts/${a.body.photos[0].id}`).set(x.auth)).status).toBe(404);
    expect((await ask("gNoSuchLinkAtAll", { words: "hi" })).status).toBe(404);
    // turned off
    expect((await t.http().post(`/v1/wishes/${w.id}/gather/off`).set(w.auth).send({})).status).toBe(200);
    const off = await ask(w.slug, { words: "hi" });
    expect(off.status).toBe(409);
    expect(off.body.error.code).toBe("gather_off");
    expect((await confirm(w.slug, a.body.photos[0].id)).status).toBe(409);
    // turned on again: the same link works, what was given stays
    await t.http().post(`/v1/wishes/${w.id}/gather/on`).set(w.auth).send({});
    expect((await ask(w.slug, { words: "hi again" })).status).toBe(201);
    // a wish that was opened takes none
    const o = await setup("live", { openedAt: new Date("2026-01-02T00:00:00.000Z"), opensAt: new Date("2026-01-01T00:00:00.000Z"), endsAt: new Date("2099-01-01T00:00:00.000Z") });
    const closed = await ask(o.slug, { words: "late" });
    expect(closed.status).toBe(409);
    expect(closed.body.error.code).toBe("gather_closed");
    // a sealed wish that is not open yet takes them
    const s = await setup("sealed");
    expect((await ask(s.slug, { words: "early" })).status).toBe(201);
  });

  it("4. asks are limited per address (shared with voices) and per link; only a picture that arrived holds a place", async () => {
    const w = await setup("draft");
    const me = address();
    for (let i = 0; i < GATHER_ASKS_PER_ADDRESS_PER_HOUR; i++) expect((await ask(w.slug, { words: `w${i}` }, me)).status).toBe(201);
    const over = await ask(w.slug, { words: "one more" }, me);
    expect(over.status).toBe(429);
    // an ask that never uploads holds no place against the photo limit
    const m = await setup("draft", { ticket: "moment" }); // 6 photos
    for (let i = 0; i < 3; i++) await ask(m.slug, { photos: [{ contentType: "image/jpeg", bytes: 1000 }, { contentType: "image/jpeg", bytes: 1000 }] });
    expect((await owner(m)).body.photoRoom).toBe(6);
    expect((await owner(m)).body.gifts).toHaveLength(0);
  });

  it("5. pictures count against the wish's photo limit with the owner's own, only what arrived", async () => {
    const w = await setup("draft", { ticket: "moment" }); // the Moment line holds 6 photos
    const mine: string[] = [];
    for (let i = 0; i < 4; i++) {
      const id = ids.next();
      mine.push(id);
      await db.storedFile.create({ data: { id, ownerAccountId: w.me.id, purpose: "wish_photo", objectKey: `files/${id}`, contentType: "image/jpeg", bytes: 1000n, status: "ready", variants: [], driver: "r2", cleanAt: new Date() } as never });
      await db.wishFile.create({ data: { id: ids.next(), wishId: w.id, fileId: id, role: "photo" } as never });
    }
    await db.wish.update({ where: { id: w.id }, data: { content: { story: { photos: mine.map((photoId) => ({ photoId })) } } } });
    expect((await owner(w)).body.photoRoom).toBe(2);
    expect((await t.http().get(`/v1/g/${w.slug}`).set("x-forwarded-for", address())).body.photoRoom).toBe(2);
    const three = await ask(w.slug, { photos: [1, 2, 3].map(() => ({ contentType: "image/jpeg", bytes: 1000 })) });
    expect(three.status).toBe(409);
    expect(three.body.error.code).toBe("photos_full");
    expect(JSON.stringify(three.body)).toContain("room for 2 more");
    expect((await give(w.slug, 2)).done.map((d) => d.confirm.body.state)).toEqual(["ready", "ready"]);
    expect((await owner(w)).body.photoRoom).toBe(0);
    const full = await ask(w.slug, { photos: [{ contentType: "image/jpeg", bytes: 1000 }] });
    expect(full.status).toBe(409);
    expect(full.body.error.code).toBe("photos_full");
    expect((await ask(w.slug, { words: "words still fit" })).status).toBe(201);
    // the owner cannot go over with their own photos either: the friends' two are counted
    const ownId = ids.next();
    await db.storedFile.create({ data: { id: ownId, ownerAccountId: w.me.id, purpose: "wish_photo", objectKey: `files/${ownId}`, contentType: "image/jpeg", bytes: 1000n, status: "ready", variants: [], driver: "r2", cleanAt: new Date() } as never });
    const added = await t.http().post(`/v1/wishes/${w.id}/add-photos`).set(w.auth).send({ files: [ownId] });
    expect(added.status).toBe(422);
    expect(JSON.stringify(added.body)).toContain("Remove one of theirs");
    // two confirms racing for the last place: one arrives, the other is refused with words
    const r = await setup("draft", { ticket: "moment" });
    const pics = [await jpeg(500, 400), await jpeg(501, 400), await jpeg(502, 400), await jpeg(503, 400), await jpeg(504, 400)];
    const a = await ask(r.slug, { photos: pics.slice(0, 3).map((b) => ({ contentType: "image/jpeg", bytes: b.length })) });
    const b = await ask(r.slug, { photos: pics.slice(3, 5).map((p) => ({ contentType: "image/jpeg", bytes: p.length })) });
    expect([a.status, b.status]).toEqual([201, 201]);
    const both = [...a.body.photos, ...b.body.photos] as Array<{ id: string; upload: { url: string } }>;
    for (let i = 0; i < 5; i++) await put(both[i].upload.url, pics[i]);
    for (let i = 0; i < 5; i++) expect((await confirm(r.slug, both[i].id)).body.state).toBe("ready");
    for (const x of [await setup("draft", { ticket: "moment" })]) {
      for (let i = 0; i < 5; i++) {
        const id = ids.next();
        await db.storedFile.create({ data: { id, ownerAccountId: x.me.id, purpose: "wish_photo", objectKey: `files/${id}`, contentType: "image/jpeg", bytes: 1000n, status: "ready", variants: [], driver: "r2", cleanAt: new Date() } as never });
        await db.wishFile.create({ data: { id: ids.next(), wishId: x.id, fileId: id, role: "photo" } as never });
      }
      const one = await Promise.all([jpeg(300, 300), jpeg(301, 300)]);
      const t1 = await ask(x.slug, { photos: [{ contentType: "image/jpeg", bytes: one[0].length }] });
      const t2 = await ask(x.slug, { photos: [{ contentType: "image/jpeg", bytes: one[1].length }] });
      expect([t1.status, t2.status]).toEqual([201, 201]);
      await put(t1.body.photos[0].upload.url, one[0]);
      await put(t2.body.photos[0].upload.url, one[1]);
      const cs = await Promise.all([confirm(x.slug, t1.body.photos[0].id), confirm(x.slug, t2.body.photos[0].id)]);
      const states = cs.map((c) => String((c.body as { state?: string; error?: { code?: string } }).state ?? (c.body as { error?: { code?: string } }).error?.code)).sort();
      expect(states.filter((s) => s === "ready")).toHaveLength(1);
      expect(cs.map((c) => c.status).sort()).toEqual([200, 409]);
      expect((await owner(x)).body.photoRoom).toBe(0);
    }
  });

  it("6. an ask never uploaded lapses with its signed put; a picture held for review is 'checking' to the owner and not shown to a receiver", async () => {
    const w = await setup("draft");
    const a = await ask(w.slug, { photos: [{ contentType: "image/jpeg", bytes: 1000 }] });
    expect(a.status).toBe(201);
    expect(await db.wishGatherGift.count({ where: { wishId: w.id } })).toBe(1);
    t.clock.set(new Date(t.clock.now().getTime() + 20 * 60 * 1000));
    await owner(w); // the owner's read lapses what was never uploaded
    expect(await db.wishGatherGift.count({ where: { wishId: w.id } })).toBe(0);
    expect(await db.storedFile.count({ where: { id: a.body.photos[0].id } })).toBe(0);
    const g = await give(w.slug, 1);
    const id = g.done[0].id;
    await db.storedFile.update({ where: { id }, data: { status: "screening" } });
    const held = (await owner(w)).body.gifts[0];
    expect(held).toMatchObject({ id, state: "checking", url: null });
  });

  it("7. the owner removes one picture and one set of words: row, name, words and stored files go; another person cannot", async () => {
    const w = await setup("draft");
    const g = await give(w.slug, 2, "Mine to remove.");
    const [p1, p2] = g.done.map((d) => d.id) as [string, string];
    const keys = async (id: string) => {
      const f = await db.storedFile.findUnique({ where: { id } });
      return f ? [f.objectKey, `incoming/${f.objectKey}`, ...((f.variants as Array<{ key: string }>) ?? []).map((v) => v.key)] : [];
    };
    const before = await keys(p1);
    expect(await t.storage.head(before[0])).not.toBeNull();
    const other = await makeAccount(db, t);
    expect((await t.http().delete(`/v1/wishes/${w.id}/gather/gifts/${p1}`).set({ authorization: `Bearer ${other.token}` })).status).toBe(404);
    expect((await t.http().delete(`/v1/wishes/${w.id}/gather/gifts/${p1}`)).status).toBe(401);
    expect((await t.http().delete(`/v1/wishes/${w.id}/gather/gifts/not-an-id`).set(w.auth)).status).toBe(404);
    expect((await t.http().delete(`/v1/wishes/${w.id}/gather/gifts/${p1}`).set(w.auth)).status).toBe(204);
    expect(await db.wishGatherGift.count({ where: { id: p1 } })).toBe(0);
    expect(await db.storedFile.count({ where: { id: p1 } })).toBe(0);
    for (const k of before) expect(await t.storage.head(k)).toBeNull();
    expect((await t.http().delete(`/v1/wishes/${w.id}/gather/gifts/${p1}`).set(w.auth)).status).toBe(404); // twice
    const words = await db.wishGatherGift.findFirstOrThrow({ where: { wishId: w.id, kind: "words" } });
    expect((await t.http().delete(`/v1/wishes/${w.id}/gather/gifts/${words.id}`).set(w.auth)).status).toBe(204);
    expect(await db.wishGatherGift.count({ where: { wishId: w.id, kind: "words" } })).toBe(0);
    const v = (await owner(w)).body;
    expect((v.gifts as Array<{ id: string }>).map((x) => x.id)).toEqual([p2]);
    expect(v.photoRoom).toBe(14); // the room came back
  });

  it("8. a receiver sees the friends' pictures and words marked with the first name, once the wish is open and not before", async () => {
    const w = await setup("sealed");
    const g = await give(w.slug, 2, "From all of us.", "Tobi");
    await give(w.slug, 1, undefined, "Kemi");
    const slug = testSlug("gw1");
    await db.wishLink.create({ data: { id: ids.next(), slug, wishId: w.id, active: true } });
    // before the opening: the countdown or the opening view says nothing of what friends gave
    await db.wish.update({ where: { id: w.id }, data: { opensAt: new Date("2020-01-01T00:00:00.000Z") } });
    const first = await t.http().get(`/v1/w/${slug}`).set("x-forwarded-for", address());
    expect(first.status).toBe(200);
    expect(JSON.stringify(first.body)).not.toContain("From all of us");
    expect(first.body.friends).toBeUndefined();
    await db.wish.update({ where: { id: w.id }, data: { status: "live", openedAt: new Date("2020-01-02T00:00:00.000Z"), endsAt: new Date("2099-01-01T00:00:00.000Z") } });
    const open = await t.http().get(`/v1/w/${slug}`).set("x-forwarded-for", address());
    expect(open.status).toBe(200);
    expect(open.body.state).toBe("open");
    const friends = open.body.friends as Array<{ id: string; from: string; kind: string; words: string | null; url: string | null; variants?: Array<{ width: number }> }>;
    expect(friends.map((f) => [f.kind, f.from])).toEqual([["photo", "Tobi"], ["photo", "Tobi"], ["words", "Tobi"], ["photo", "Kemi"]]);
    expect(friends.find((f) => f.kind === "words")?.words).toBe("From all of us.");
    expect(friends[0]?.url).toEqual(expect.any(String));
    expect(friends[0]?.variants?.map((s) => s.width)).toEqual([320, 768, 1600]);
    // the owner's removal takes one off the receiver's page; a picture held for review is not shown
    expect((await t.http().delete(`/v1/wishes/${w.id}/gather/gifts/${g.done[0].id}`).set(w.auth)).status).toBe(204);
    await db.storedFile.update({ where: { id: g.done[1].id }, data: { status: "screening" } });
    const later = await t.http().get(`/v1/w/${slug}`).set("x-forwarded-for", address());
    expect((later.body.friends as Array<{ kind: string; from: string }>).map((f) => [f.kind, f.from])).toEqual([["words", "Tobi"], ["photo", "Kemi"]]);
    // a wish with nothing given has an empty list
    const e = await setup("live", { openedAt: new Date("2020-01-02T00:00:00.000Z"), opensAt: new Date("2020-01-01T00:00:00.000Z"), endsAt: new Date("2099-01-01T00:00:00.000Z") });
    const es = testSlug("gw1");
    await db.wishLink.create({ data: { id: ids.next(), slug: es, wishId: e.id, active: true } });
    expect((await t.http().get(`/v1/w/${es}`).set("x-forwarded-for", address())).body.friends).toEqual([]);
  });

  it("9. a wish's erase removes the rows, the names, the words and the stored files; so does the account's", async () => {
    const jobs = t.app.get(JobsService);
    const w = await setup("draft");
    const g = await give(w.slug, 2, "Erase these words.");
    const ids2 = g.done.map((d) => d.id);
    const files = await db.storedFile.findMany({ where: { id: { in: ids2 } } });
    const keys = files.flatMap((f) => [f.objectKey, ...((f.variants as Array<{ key: string }>) ?? []).map((v) => v.key)]);
    for (const k of keys) expect(await t.storage.head(k)).not.toBeNull();
    // the wish is removed for good (its restore window ends): the same erase the window job and the account's erase use
    const { WishLifecycleService } = await import("../wishes/wish-lifecycle.service");
    const life = t.app.get(WishLifecycleService);
    await db.$transaction(async (tx) => {
      await (life as unknown as { releaseFiles(tx: unknown, id: string, now: Date): Promise<void> }).releaseFiles(tx, w.id, t.clock.now());
    });
    expect(await db.wishGatherGift.count({ where: { wishId: w.id } })).toBe(0);
    expect(await jobs.runDue(20, ids2.map((id) => `${ERASE_WISH_FILE_PREFIX}${id}`))).toBe(ids2.length);
    for (const k of keys) expect(await t.storage.head(k)).toBeNull();
    expect(await db.storedFile.count({ where: { id: { in: ids2 } } })).toBe(0);
    // the account's erase
    const x = await setup("draft");
    const h = await give(x.slug, 1, "Gone with the account.");
    const hid = h.done[0].id;
    const hf = await db.storedFile.findUniqueOrThrow({ where: { id: hid } });
    const { AccountErasureService } = await import("../accounts/account-erasure.service");
    await t.app.get(AccountErasureService).erase(x.me.id, { actor: { type: "staff" as const, id: null, requestId: "gw1" }, reason: "test" });
    expect(await db.wishGatherGift.count({ where: { wishId: x.id } })).toBe(0);
    const { FileJobs } = await import("../stored-files/file-jobs");
    await jobs.runDue(50, [`${ERASE_WISH_FILE_PREFIX}${hid}`]);
    await t.app.get(FileJobs).cleanupUnconfirmed();
    expect(await t.storage.head(hf.objectKey)).toBeNull();
    expect(await db.storedFile.count({ where: { id: hid } })).toBe(0);
    expect(await db.wishGatherGift.count({ where: { fromName: "Kemi", wishId: x.id } })).toBe(0);
  });

  it("10. a PNG is taken too (its own type, the clean copy made)", async () => {
    const w = await setup("draft");
    const png = await phonePng(500, 400);
    const a = await ask(w.slug, { photos: [{ contentType: "image/png", bytes: png.length }] });
    expect(a.status).toBe(201);
    await put(a.body.photos[0].upload.url, png, "image/png");
    expect((await confirm(w.slug, a.body.photos[0].id)).body.state).toBe("ready");
  });

  it("11. 20 parallel asks for words from 20 addresses leave exactly 12 sets", async () => {
    const w = await setup("draft");
    const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => ask(w.slug, { name: `Friend${i}`, words: `hello ${i}` }, address())));
    expect(rs.filter((r) => r.status === 201)).toHaveLength(12);
    expect(rs.filter((r) => r.status === 409)).toHaveLength(8);
    expect(await db.wishGatherGift.count({ where: { wishId: w.id, kind: "words" } })).toBe(12);
  });
});
