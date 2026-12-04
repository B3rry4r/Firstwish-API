import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { ownDatabase } from "../../../../test/kit/own-db";
import { discounted } from "../price-math";

const ROOT = join(__dirname, "../../../..");

/** Pro lines whose sale price is not list x 0.6 today (35,000 against 34,800; 17,500 against 17,400). OW5 ruled the Pass only, so they are left as they are
 *  and named here, not hidden: the owner has to rule on them (Default (lead), owner may override). The spec fails if any OTHER line is off, or if one of these is
 *  put right and not removed from this list. */
const OPEN_PRO_EXCEPTIONS: Record<string, number> = { "pro.starter": 3500000, "pro.pack": 1750000 };

/** PB1 (OW5): every item in the promotion is exactly list x (100 - percentOff) / 100, to the naira; the Pass is 21,000; a live book gets it as a new version. */
describe("PB1 promotion math and the Pass price", () => {
  const own = ownDatabase("pb1");
  let t: TestApp;
  let db: PrismaService;
  const seed = () => expect(spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { env: process.env, encoding: "utf8" }).status).toBe(0);

  beforeAll(async () => {
    own.use();
    t = await createTestApp({ now: new Date(Date.now() + 60_000) });
    db = t.app.get(PrismaService);
    seed();
  });
  afterAll(async () => {
    await t.close();
    own.drop();
  });

  const readAll = async () => {
    const out: { sku: string; listKobo: number; promoKobo: number | null; price: number }[] = [];
    let cursor: string | null = null;
    do {
      const r = await t.http().get("/v1/price-book").query(cursor ? { limit: 10, cursor } : { limit: 10 });
      if (r.status !== 200) throw new Error(`price-book ${r.status} ${JSON.stringify(r.body)}`);
      out.push(...r.body.items);
      cursor = r.body.nextCursor;
    } while (cursor);
    return out;
  };

  it("every promoted item's sale price is list x (100 - percentOff) / 100, to the naira, and the Pass is 2100000 kobo", async () => {
    const promo = await db.promotion.findFirstOrThrow();
    expect(promo.percentOff).toBe(40);
    const lines = await readAll();
    const promoted = lines.filter((l) => promo.appliesTo.includes(l.sku));
    expect(promoted.length).toBeGreaterThan(10);
    for (const l of promoted) {
      const want = (BigInt(l.listKobo) * BigInt(100 - promo.percentOff)) / 100n;
      if (l.sku in OPEN_PRO_EXCEPTIONS) {
        expect([l.sku, l.promoKobo]).toEqual([l.sku, OPEN_PRO_EXCEPTIONS[l.sku]]);
        expect(Number(want)).not.toBe(l.promoKobo);
        continue;
      }
      expect([l.sku, l.promoKobo, l.promoKobo! % 100]).toEqual([l.sku, Number(want), 0]);
      expect(discounted(BigInt(l.listKobo), promo.percentOff)).toBe(BigInt(l.promoKobo!));
    }
    expect(lines.find((l) => l.sku === "pass.year")).toMatchObject({ listKobo: 3500000, promoKobo: 2100000, price: 2100000 });
  });

  it("a live book at the old 2000000 gets a new version at 2100000 once; the old version and a staff price are left alone", async () => {
    const before = await db.priceBookVersion.count();
    seed();
    expect(await db.priceBookVersion.count()).toBe(before); // already 21,000: nothing written
    // Put the book back as production has it: one version, the Pass at 20,000, no marker.
    await db.price.updateMany({ where: { sku: "pass.year", version: 1 }, data: { promoKobo: 2000000n } });
    await db.settings.deleteMany({ where: { key: { equals: "price.pass21k.ow5" } } });
    seed();
    seed();
    expect(await db.priceBookVersion.count()).toBe(before + 1);
    const v1 = await db.price.findUniqueOrThrow({ where: { sku_version: { sku: "pass.year", version: 1 } } });
    const v2 = await db.price.findUniqueOrThrow({ where: { sku_version: { sku: "pass.year", version: before + 1 } } });
    expect([v1.promoKobo, v2.promoKobo]).toEqual([2000000n, 2100000n]);
    expect(await db.price.count({ where: { version: before + 1 } })).toBe(await db.price.count({ where: { version: 1 } }));
    expect((await readAll()).find((l) => l.sku === "pass.year")?.price).toBe(2100000);
    // A staff price is never put back.
    await db.price.updateMany({ where: { sku: "pass.year", version: before + 1 }, data: { promoKobo: 1900000n } });
    await db.settings.deleteMany({ where: { key: { equals: "price.pass21k.ow5" } } });
    seed();
    expect(await db.priceBookVersion.count()).toBe(before + 1);
  });
});
