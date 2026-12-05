import { PrismaService } from "../../../common/db/prisma.service";
import { boot } from "../../concierge/tests/kit";

const NOW = new Date("2027-03-08T09:00:00.000Z");

/** MK3: many photos at once must not leave a draft stuck: a wish read never 500s over a missing or pending file, and a file that is still being sent or was refused never blocks saving the rest. */
describe("MK3: a pending, refused or erased photo never blocks the draft", () => {
  let k: Awaited<ReturnType<typeof boot>>;
  let db: PrismaService;
  beforeAll(async () => {
    k = await boot("mk3", NOW);
    db = k.db;
  });
  afterAll(() => k.t.close());
  const http = () => k.t.http();
  const version = async (id: string) => (await db.wish.findUniqueOrThrow({ where: { id } })).version;
  const patch = async (auth: string, id: string, body: Record<string, unknown>) => http().patch(`/v1/wishes/${id}`).set("Authorization", auth).send({ version: await version(id), ...body });

  async function file(owner: string, status: string): Promise<string> {
    const { ids } = await import("../../concierge/tests/kit");
    const id = ids.next();
    await db.storedFile.create({ data: { cleanAt: new Date(), id, ownerAccountId: owner, purpose: "wish_photo", objectKey: `wish-photo/${id}/k`, contentType: "image/png", bytes: BigInt(100), status, driver: "r2", variants: [] } as never });
    await db.uploadTicket.create({ data: { id, bytes: BigInt(100), contentType: "image/png", purpose: "wish-photo" } });
    return id;
  }
  async function draftWith(statuses: string[]) {
    const { ids } = await import("../../concierge/tests/kit");
    const u = await k.account();
    const files: string[] = [];
    for (const s of statuses) files.push(s === "gone" ? ids.next() : await file(u.id, s));
    const id = await k.wish(u.id, { status: "draft", name: "Ada", styleSlug: "noir", ticket: "keepsake", content: { story: { photos: files.map((photoId) => ({ photoId })) } } });
    for (const f of files) if (statuses[files.indexOf(f)] !== "gone") await db.wishFile.create({ data: { id: ids.next(), wishId: id, fileId: f, role: "photo" } as never });
    return { u, id, files };
  }

  it("saving other words works while the draft names a pending, refused or erased photo", async () => {
    const { u, id } = await draftWith(["ready", "ready", "pending", "rejected", "gone"]);
    const photos = ((await db.wish.findUniqueOrThrow({ where: { id } })).content as { story: { photos: unknown[] } }).story.photos;
    const r = await patch(u.auth, id, { content: { story: { photos } } });
    expect(r.status).toBe(200);
    expect((await patch(u.auth, id, { name: "Ada B" })).status).toBe(200);
  });

  it("a photo not yet named is still refused when it is not the caller's confirmed file", async () => {
    const { u, id } = await draftWith(["ready"]);
    const pending = await file(u.id, "pending");
    const r = await patch(u.auth, id, { content: { story: { photos: [{ photoId: pending }] } } });
    expect(r.status).toBe(422);
  });

  it("A129: a photo already named as a photo is still checked when it is moved into another role (the skip is by file and role)", async () => {
    const { u, id, files } = await draftWith(["pending"]);
    const moved = await patch(u.auth, id, { content: { voices: { items: [{ name: "Ada", voiceId: files[0] }] } } });
    expect(moved.status).toBe(422);
    expect(moved.body.error.fields.content).toMatch(/Not your own confirmed file/);
    const same = await patch(u.auth, id, { content: { story: { photos: [{ photoId: files[0] }] } } });
    expect(same.status).toBe(200);
  });

  it("the wish read is 200 with the good photos when a file is erased while the read runs (the signed-url record fails on the missing file)", async () => {
    const { u, id, files } = await draftWith(["ready", "ready"]);
    const real = db.signedUrl.create.bind(db.signedUrl);
    const spy = jest.spyOn(db.signedUrl, "create").mockImplementation(((args: { data: { fileId: string } }) => {
      if (args.data.fileId === files[0]) return Promise.reject(Object.assign(new Error("FK signed_url_fileId_fkey"), { code: "P2003" }));
      return real(args as never);
    }) as never);
    try {
      const r = await http().get(`/v1/wishes/${id}`).set("Authorization", u.auth);
      expect(r.status).toBe(200);
      expect((r.body.pictures as { fileId: string }[]).map((p) => p.fileId)).toEqual([files[1]]);
    } finally {
      spy.mockRestore();
    }
  });
});
