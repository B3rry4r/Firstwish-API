import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../src/common/db/prisma.service";
import { createTestApp, TestApp } from "../kit/app";
import { seedId } from "../kit/seed-id";

const ROOT = join(__dirname, "../..");
const runSeed = () => {
  const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
};

describe("seed: message templates", () => {
  let t: TestApp;
  let db: PrismaService;
  const unedited = seedId("MessageTemplate:bank-changed:en-NG:1");
  const edited = seedId("MessageTemplate:receipt:en-NG:1");

  beforeAll(async () => {
    t = await createTestApp({});
    db = t.app.get(PrismaService);
    runSeed();
  });
  afterAll(async () => { await t.app.close(); });

  it("updates an unedited template to the seed wording, keeps a staff-edited one, and a second seed changes nothing", async () => {
    const seeded = await db.messageTemplate.findUniqueOrThrow({ where: { id: unedited } });
    const keptEdit = await db.messageTemplate.findUniqueOrThrow({ where: { id: edited } });
    // an old database: the unedited row has older wording; the other row was edited by staff
    await db.messageTemplate.update({ where: { id: unedited }, data: { body: "old wording", subject: "old subject" } });
    await db.messageTemplate.update({ where: { id: edited }, data: { body: "staff wording", editedAt: new Date(), version: keptEdit.version + 1 } });

    runSeed();
    const a = await db.messageTemplate.findUniqueOrThrow({ where: { id: unedited } });
    expect(a.body).toBe(seeded.body);
    expect(a.subject).toBe(seeded.subject);
    expect(a.version).toBe(seeded.version + 1);
    const b = await db.messageTemplate.findUniqueOrThrow({ where: { id: edited } });
    expect(b.body).toBe("staff wording");
    expect(b.version).toBe(keptEdit.version + 1);

    runSeed();
    const a2 = await db.messageTemplate.findUniqueOrThrow({ where: { id: unedited } });
    expect(a2.version).toBe(a.version);
    expect(a2.body).toBe(a.body);
    expect((await db.messageTemplate.findUniqueOrThrow({ where: { id: edited } })).body).toBe("staff wording");
  });
});
