import { PrismaService } from "../../../common/db/prisma.service";
import { TestApp } from "../../../../test/kit/app";
import { RUN } from "../../../../test/kit/unique";
import { WishLifecycleService } from "../../wishes/wish-lifecycle.service";
import { filesApp, ids, JPEG, makeAccount, makeBusiness, stage } from "./files-kit";

const auth = (token: string) => ({ authorization: `Bearer ${token}` });

/** DRIFT-FIX-2A: whoever may edit a sealed wish nobody has opened may upload a picture for it; everyone else is answered as before. */
describe("DF2A: uploading a picture for a sealed wish that has not opened", () => {
  let t: TestApp;
  let db: PrismaService;
  let life: WishLifecycleService;
  beforeAll(async () => {
    ({ t, db } = await filesApp());
    life = t.app.get(WishLifecycleService);
  });
  afterAll(() => t.close());

  const sealedWish = async (accountId: string, over: Record<string, unknown> = {}) => {
    const id = ids.next();
    await db.wish.create({
      data: {
        id, accountId, status: "sealed", ticket: "keepsake", kind: "birthday", occasion: "birthday", styleSlug: "classic", timeZone: "Africa/Lagos",
        name: "Ada", opensAt: new Date(Date.now() + 20 * 86_400_000), content: { letter: { paras: ["Happy birthday."] } }, ...over,
      } as never,
    });
    return id;
  };
  const ticket = (token: string, wish: string) => t.http().post("/v1/uploads").set(auth(token)).send({ purpose: "photo", contentType: "image/jpeg", bytes: 100, subjectId: wish });
  /** The whole upload: the ticket, the bytes, the confirm. */
  const upload = async (token: string, wish: string): Promise<{ status: number; id?: string; body: { error?: { code: string } } }> => {
    const r = await ticket(token, wish);
    if (r.status !== 201) return { status: r.status, body: r.body as never };
    const id = (r.body as { id: string }).id;
    await stage(t, db, id, JPEG(100), "image/jpeg");
    const c = await t.http().post(`/v1/uploads/${id}/confirm`).set(auth(token)).send({ fileId: id });
    return { status: c.status, id, body: c.body as never };
  };
  const version = async (id: string) => (await db.wish.findUniqueOrThrow({ where: { id } })).version;

  it("the owner uploads for a sealed unopened wish (201), and the file goes in through add-photos and through a save", async () => {
    const u = await makeAccount(db, t);
    const w = await sealedWish(u.id);
    const a = await upload(u.token, w);
    expect([a.status, a.body.error?.code]).toEqual([200, undefined]);
    const add = await t.http().post(`/v1/wishes/${w}/add-photos`).set(auth(u.token)).send({ files: [a.id], result: null });
    expect(add.status).toBe(200);
    expect(await db.wishFile.count({ where: { wishId: w, fileId: a.id } })).toBe(1);
    const b = await upload(u.token, w);
    const save = await t.http().patch(`/v1/wishes/${w}`).set(auth(u.token)).send({ version: await version(w), content: { story: { photos: [{ photoId: a.id }, { photoId: b.id }] } } });
    expect(save.status).toBe(200);
    expect(await db.wishFile.count({ where: { wishId: w, role: "photo" } })).toBe(2);
  });

  it("the same call after the wish opened is 409 wish_sealed, as today", async () => {
    const u = await makeAccount(db, t);
    const w = await sealedWish(u.id, { opensAt: new Date(Date.now() - 60_000) });
    await db.$transaction((tx) => life.markOpened(tx, w, new Date()));
    const r = await ticket(u.token, w);
    expect([r.status, r.body.error.code]).toEqual([409, "wish_sealed"]);
  });

  it("a stranger gets what a stranger gets for a draft that is not theirs (404); a removed or an erased wish is refused", async () => {
    const u = await makeAccount(db, t);
    const stranger = await makeAccount(db, t);
    const draft = await sealedWish(u.id, { status: "draft", ticket: null });
    const sealed = await sealedWish(u.id);
    const onDraft = await ticket(stranger.token, draft);
    const onSealed = await ticket(stranger.token, sealed);
    expect(onDraft.status).toBe(404);
    expect(onSealed.status).toBe(404);
    expect(onSealed.body.error).toMatchObject({ code: "not_found", message: onDraft.body.error.message });
    const removed = await sealedWish(u.id, { status: "removed" });
    expect((await ticket(u.token, removed)).status).toBe(409);
    const erased = await sealedWish(u.id, { status: "removed", erasedAt: new Date() });
    expect((await ticket(u.token, erased)).status).toBe(409);
  });

  it("an erased caller is 401", async () => {
    const u = await makeAccount(db, t);
    const w = await sealedWish(u.id);
    await db.account.update({ where: { id: u.id }, data: { erasedAt: new Date() } });
    const r = await ticket(u.token, w);
    expect([r.status, r.body.error.code]).toEqual([401, "account_erased"]);
  });

  it("a business wish: the member with a live login uploads, one whose login was removed does not", async () => {
    const owner = await makeAccount(db, t, ["person", "business"]);
    const biz = await makeBusiness(db, owner.id);
    const client = await makeAccount(db, t);
    const w = await sealedWish(client.id, { businessId: biz });
    const member = await makeAccount(db, t);
    const gone = await makeAccount(db, t);
    for (const [m, status] of [[member, "active"], [gone, "removed"]] as const) {
      const contact = `df2a-up-${RUN}-${m.id.slice(-12)}@example.com`;
      await db.account.update({ where: { id: m.id }, data: { contact } });
      await db.login.create({ data: { id: ids.next(), contact, status, businessId: biz } });
    }
    expect((await upload(member.token, w)).status).toBe(200);
    expect((await ticket(gone.token, w)).status).toBe(404);
    // the same member on a DRAFT of the business gets today's answer (404): only the sealed edit's own rule widens
    const draft = await sealedWish(client.id, { businessId: biz, status: "draft", ticket: null });
    expect((await ticket(member.token, draft)).status).toBe(404);
    expect((await upload(owner.token, w)).status).toBe(200);
  });

  it("the upload and the save race the receiver's open (20 rounds): the picture is in the wish exactly when the save answered 200; no 500; none on an opened wish", async () => {
    const seen: Record<string, number> = {};
    for (let i = 0; i < 20; i++) {
      const u = await makeAccount(db, t);
      const w = await sealedWish(u.id, { opensAt: new Date(Date.now() - 60_000) });
      const mine = (async () => {
        const a = await upload(u.token, w);
        if (a.status !== 200) return { up: a.status, add: 0 };
        const add = await t.http().post(`/v1/wishes/${w}/add-photos`).set(auth(u.token)).send({ files: [a.id], result: null });
        return { up: 200, add: add.status };
      })();
      const open = (async () => {
        await new Promise((r) => setTimeout(r, i * 6));
        await db.$transaction((tx) => life.markOpened(tx, w, new Date()));
      })();
      const [r] = await Promise.all([mine, open]);
      const key = `${r.up}/${r.add}`;
      seen[key] = (seen[key] ?? 0) + 1;
      expect([409, 200]).toContain(r.up);
      if (r.up === 200) expect([200, 409]).toContain(r.add);
      expect(await db.wishFile.count({ where: { wishId: w, role: "photo" } })).toBe(r.add === 200 ? 1 : 0);
      expect((await db.wish.findUniqueOrThrow({ where: { id: w } })).status).toBe("live");
    }
    process.stdout.write(`DF2A-UPLOAD-RACE upload/add: ${JSON.stringify(seen)}\n`);
  }, 120_000);
});
