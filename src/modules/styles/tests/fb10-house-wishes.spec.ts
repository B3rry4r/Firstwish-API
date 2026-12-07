import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { ownDatabase } from "../../../../test/kit/own-db";
import { kindHasOccasion } from "../../wishes/kind-occasions";
import { offeredForWish } from "../../wishes/style-rule";

const ROOT = join(__dirname, "../../../..");

/** FB10 (MK-S3, MK-PW7): every seeded house wish has a kind and occasion its own style supports, and says words that read as a wish. */
describe("FB10 house wishes", () => {
  const own = ownDatabase("fb10");
  let t: TestApp;
  let db: PrismaService;

  beforeAll(async () => {
    own.use();
    t = await createTestApp();
    db = t.app.get(PrismaService);
    const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { env: process.env, encoding: "utf8" });
    expect(r.status).toBe(0);
  });
  afterAll(async () => {
    await t.close();
    own.drop();
  });

  const house = () => db.wish.findMany({ where: { account: { handle: "firstwish" }, content: { path: ["house"], equals: true } } });

  it("house wishes have supported occasions", async () => {
    const wishes = await house();
    expect(wishes.length).toBeGreaterThanOrEqual(43);
    const styles = new Map((await db.style.findMany()).map((s) => [s.slug, s]));
    const bad: string[] = [];
    for (const w of wishes) {
      const st = styles.get(w.styleSlug ?? "");
      if (!st || !kindHasOccasion(w.kind, w.occasion ?? "") || !offeredForWish(st.kinds, st.occasions, w.kind, w.occasion)) bad.push(`${w.styleSlug}: ${w.kind}/${w.occasion}`);
    }
    expect(bad).toEqual([]);
  });

  it("the Now Showing row of each house wish names the same kind and occasion", async () => {
    const wishes = await house();
    const rows = new Map((await db.publishedWish.findMany({ where: { wishId: { in: wishes.map((w) => w.id) } } })).map((r) => [r.wishId, r]));
    const off = wishes.filter((w) => { const r = rows.get(w.id); return !r || r.kind !== w.kind || r.occasion !== w.occasion; }).map((w) => w.styleSlug);
    expect(off).toEqual([]);
  });

  it("house wish text is not the style description", async () => {
    const styles = new Map((await db.style.findMany()).map((s) => [s.slug, s]));
    for (const w of await house()) {
      const st = styles.get(w.styleSlug ?? "");
      const letter = ((w.content as { letter?: { paras?: string[] } }).letter?.paras ?? []);
      expect(letter.length).toBeGreaterThan(0);
      for (const p of letter) { expect(p).not.toBe(st?.feel); expect(p).not.toBe(st?.say); expect(p).not.toBe(st?.line); }
    }
  });
});
