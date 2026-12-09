import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { JobsService } from "../../jobs/jobs.service";
import { ensureEntitlements } from "../../stored-files/tests/files-kit";
import { NoticesService } from "../notices.service";
import { WishLifecycleService } from "../../wishes/wish-lifecycle.service";
import { AccountErasureService } from "../../accounts/account-erasure.service";
import { testWishNo, RUN } from "../../../../test/kit/unique";

/**
 * ERASE-LATE: a message about a wish that is sent just after the wish (or its owner) is erased, or racing the erase, leaves no row
 * anywhere that holds the receiver's name, address or phone, and the email stand-in gets no line for it.
 */
const ROOT = join(__dirname, "../../../..");
const NOW = new Date("2028-03-10T09:00:00.000Z");
const ids = new UuidV7Maker();
/** Every token this file writes starts with this, so one scan of every table finds what is left. */
const P = `erl${RUN}`;
let seq = 0;

describe("ERASE-LATE: a send after, or racing, an erase leaves nothing behind", () => {
  let t: TestApp;
  let db: PrismaService;
  beforeAll(async () => {
    t = await createTestApp({ now: NOW });
    db = t.app.get(PrismaService);
    await ensureEntitlements(db);
    t.app.get(NoticesService).registerAll(); // the send job is not registered in tests (NODE_ENV=test)
    const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
  });
  afterAll(() => t.close());
  beforeEach(() => t.clock.set(NOW));

  const notices = () => t.app.get(NoticesService);
  const eraseAccount = (accountId: string) => t.app.get(AccountErasureService).erase(accountId, { actor: { type: "system", id: null, requestId: "erl" }, reason: "test" });
  const eraseWish = (wishId: string) => t.app.get(WishLifecycleService).eraseNow(wishId, "test.erase");
  const mine = () => t.email.sent.filter((m) => JSON.stringify(m).includes(P));

  async function make(kind = "a") {
    const n = ++seq;
    const accountId = ids.next();
    await db.account.create({ data: { id: accountId, contact: `${P}-own-${n}@example.com`, name: "Ada Obi", sides: ["person"], lastSide: "person" } });
    const id = ids.next();
    const name = `${P}${kind}n${n}`;
    await db.wish.create({
      data: {
        id, accountId, status: "sealed", ticket: "moment", kind: "love", occasion: "birthday", styleSlug: "noir", timeZone: "Africa/Lagos",
        opensAt: new Date(NOW.getTime() - 60_000), sealedAt: NOW, name, no: testWishNo(), content: { letter: { paras: [`Dear ${name}`] } },
      } as never,
    });
    return { accountId, id, name, email: `${P}-${kind}-rcv-${n}@example.com`, n };
  }
  /** What a send about the wish would write: the receiver's name and address (a gather nudge, a receiver notice) and the owner's mail (a decision). */
  const sends = (w: Awaited<ReturnType<typeof make>>, tag: string) => [
    () => notices().send(undefined, { template: "gather-nudge", toEmail: w.email, wishId: w.id, key: `${P}-g-${tag}-${w.n}`, data: { name: w.name, from: "A friend", for: w.name, link: "x", ask: "Add one.", when: "Soon." } }),
    () => notices().send(undefined, { template: "receiver-notice", toEmail: w.email, wishId: w.id, key: `${P}-r-${tag}-${w.n}`, data: { name: w.name, from: "Someone", wish_link: "x", link: "x", take_down_link: "x" } }),
  ];

  async function rowsHolding(token: string): Promise<string[]> {
    const tables = await db.$queryRaw<{ table_name: string }[]>`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`;
    const found: string[] = [];
    for (const { table_name } of tables) {
      const n = await db.$queryRawUnsafe<{ n: bigint }[]>(`SELECT count(*)::bigint AS n FROM "${table_name}" x WHERE x::text ILIKE $1`, `%${token}%`);
      if (Number(n[0].n) > 0) found.push(`${table_name}: ${JSON.stringify(await db.$queryRawUnsafe(`SELECT x::text AS r FROM "${table_name}" x WHERE x::text ILIKE $1 LIMIT 1`, `%${token}%`)).slice(0, 200)}`);
    }
    return found;
  }
  const deliveriesFor = (w: { id: string }) => db.messageDelivery.count({ where: { vars: { path: ["wishId"], equals: w.id } } });

  it("a send issued after a wish erase writes no delivery; other wishes' mail is untouched", async () => {
    const keep = await make("keep");
    const kept = await sends(keep, "keep")[0]();
    expect(kept.status).toBe("queued");
    const w = await make();
    await eraseWish(w.id);
    const before = mine().length;
    for (const s of sends(w, "after")) expect(await s()).toMatchObject({ status: "skipped", deliveryId: null, reason: "erased" });
    expect(await deliveriesFor(w)).toBe(0);
    expect(await db.messageDelivery.count({ where: { to: w.email } })).toBe(0);
    await t.app.get(JobsService).runDue(50);
    expect(mine().filter((m) => JSON.stringify(m).includes(w.name))).toEqual([]);
    expect(mine().length).toBeGreaterThanOrEqual(before);
    // the other wish's delivery is still whole and went out
    const row = await db.messageDelivery.findUniqueOrThrow({ where: { id: (kept as { deliveryId: string }).deliveryId } });
    expect(row.to).toBe(keep.email);
    expect(mine().some((m) => JSON.stringify(m).includes(keep.name))).toBe(true);
    expect(await rowsHolding(w.name)).toEqual([]);
    expect(await rowsHolding(w.email)).toEqual([]);
  });

  it("a send issued after an account erase writes no delivery", async () => {
    const w = await make();
    await eraseAccount(w.accountId);
    for (const s of sends(w, "after")) expect(await s()).toMatchObject({ status: "skipped", deliveryId: null, reason: "erased" });
    expect(await db.messageDelivery.count({ where: { to: w.email } })).toBe(0);
    await t.app.get(JobsService).runDue(50);
    expect(mine().filter((m) => JSON.stringify(m).includes(w.name))).toEqual([]);
    expect(await rowsHolding(w.name)).toEqual([]);
    expect(await rowsHolding(w.email)).toEqual([]);
  });

  it("a delivery already queued whose wish is erased before the job claims it is dropped, never sent", async () => {
    const w = await make();
    const queued = await sends(w, "job")[1]();
    expect(queued.status).toBe("queued");
    // the erase lands in a way the scrub did not see (the wish row only): the job's own check must still stop the mail
    await db.wish.update({ where: { id: w.id }, data: { erasedAt: NOW } });
    const before = mine().length;
    await t.app.get(JobsService).runDue(50);
    expect(mine().length).toBe(before);
    const row = await db.messageDelivery.findUniqueOrThrow({ where: { id: (queued as { deliveryId: string }).deliveryId } });
    expect(row.status).toBe("dropped");
    expect(row.to).toBe("");
    expect(row.vars).toBeNull();
  });

  it.each(["wish", "account"] as const)("a send racing a %s erase (20 rounds) leaves no name, address or phone anywhere and no mail", async (kind) => {
    const race = () => mine().filter((m) => JSON.stringify(m).includes(`${P}race`)).length;
    const before = race();
    for (let i = 0; i < 20; i++) {
      const w = await make("race");
      const [send] = sends(w, `race${kind}${i}`);
      await Promise.all([(kind === "wish" ? eraseWish : eraseAccount)(kind === "wish" ? w.id : w.accountId), send()]);
      expect(await db.messageDelivery.count({ where: { to: w.email } })).toBe(0);
    }
    await t.app.get(JobsService).runDue(50);
    expect(race()).toBe(before);
    expect(await rowsHolding(`${P}race`)).toEqual([]);
    expect(await rowsHolding(`${P}-race-rcv-`)).toEqual([]);
  });
});
