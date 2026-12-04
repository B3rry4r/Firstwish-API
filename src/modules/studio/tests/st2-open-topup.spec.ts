import { spawn, spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { createTestApp, TestApp, uniqueAddress } from "../../../../test/kit/app";
import { ownDatabase } from "../../../../test/kit/own-db";

const ROOT = join(__dirname, "../../../..");
const ids = new UuidV7Maker();

/** ST2 (OW3): Open starts with 6; creators made with the old 3 get +3 once; buyers are left alone. */
describe("ST2 Open credits top-up", () => {
  // The top-up marker is a shared row, so this spec has a database of its own.
  const own = ownDatabase("st2");
  let t: TestApp;
  let db: PrismaService;
  const seedScript = join(ROOT, "scripts/seed.mjs");
  const seed = () => expect(spawnSync(process.execPath, [seedScript], { env: process.env, encoding: "utf8" }).status).toBe(0);
  const seedTwice = () =>
    Promise.all(
      [0, 1].map(
        () =>
          new Promise<number | null>((res) => {
            const p = spawn(process.execPath, [seedScript], { env: process.env });
            p.on("close", res);
          }),
      ),
    );
  const row = async (data: Record<string, unknown>) => {
    const accountId = ids.next();
    await db.account.create({ data: { id: accountId, contact: `${uniqueAddress()}`, sides: ["person", "creator"] as never, lastSide: "creator" } });
    await db.creatorState.create({ data: { id: ids.next(), accountId, plan: "open", credits: 3, extraReviews: 0, packs: 0, reviewsLeft: 1, on: true, signed: false, ...data } as never });
    return accountId;
  };
  const credits = async (id: string) => (await db.creatorState.findUniqueOrThrow({ where: { accountId: id } })).credits;

  beforeAll(async () => {
    own.use();
    t = await createTestApp();
    db = t.app.get(PrismaService);
    seed(); // the price book (6) and the marker, with nobody to top up yet
    await db.settings.deleteMany({ where: { key: { equals: "creditsOnce.topup.ow3" } } });
  });
  afterAll(async () => {
    await t.close();
    own.drop();
  });

  it("the price book gives Open 6 once", async () => {
    const e = await db.entitlements.findFirstOrThrow();
    expect((e.creator as { open: { creditsOnce: number } }).open.creditsOnce).toBe(6);
  });

  it("tops up an Open creator who bought nothing by 3, buyers untouched, and only once; two deploys at once add 3 not 6", async () => {
    const plain = await row({});
    const spent = await row({ credits: 0 });
    const pack = await row({ packs: 1, credits: 8 });
    const pro = await row({ plan: "creator", credits: 10 });
    const signed = await row({ signed: true });
    const review = await row({ extraReviews: 1 });
    await seedTwice();
    expect(await credits(plain)).toBe(6);
    expect(await credits(spent)).toBe(3);
    expect(await credits(pack)).toBe(8);
    expect(await credits(pro)).toBe(10);
    expect(await credits(signed)).toBe(3);
    expect(await credits(review)).toBe(3);
    seed();
    seed();
    expect(await credits(plain)).toBe(6);
    const late = await row({}); // made after the deploy: not topped up by a later run
    seed();
    expect(await credits(late)).toBe(3);
  });
});
