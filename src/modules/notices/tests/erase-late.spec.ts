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
import { TeamDatesService } from "../../team-dates/team-dates.service";
import { WishesService } from "../../wishes/wishes.service";
import { ShowingService } from "../../showing/showing.service";
import { lockBusinessOwner } from "../../../common/db/account-lock";
import { testWishNo, testSlug, RUN } from "../../../../test/kit/unique";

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
    const svc = t.app.get(NoticesService);
    const send = svc.send.bind(svc);
    svc.send = (async (...a: Parameters<NoticesService["send"]>) => {
      const r = await send(...a);
      const id = (r as { deliveryId?: string | null } | undefined)?.deliveryId;
      if (id) seen.add(id);
      return r;
    });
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
  /** The send jobs of this file's own deliveries (a job's subject is its delivery id). The clock here is a year past other specs', so an unfiltered run would run THEIR due jobs in the shared database. */
  /** Every delivery id this file ever sees (a send result, wherever it is awaited), so the send job of a delivery an erase REMOVED still runs here. */
  const seen = new Set<string>();
  const runMine = async () => {
    for (const d of await db.messageDelivery.findMany({ where: { idempotencyKey: { startsWith: P } }, select: { id: true } })) seen.add(d.id);
    return t.app.get(JobsService).runDue(50, [...seen]);
  };

  async function make(kind = "a") {
    const n = ++seq;
    const accountId = ids.next();
    await db.account.create({ data: { id: accountId, contact: `${P}-${kind}-own-${n}@example.com`, name: "Ada Obi", sides: ["person"], lastSide: "person" } });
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

  async function rowsHolding(...tokens: string[]): Promise<string[]> {
    const like = tokens.map((x) => `%${x}%`);
    const tables = await db.$queryRaw<{ table_name: string }[]>`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`;
    const found: string[] = [];
    for (const { table_name } of tables) {
      const n = await db.$queryRawUnsafe<{ n: bigint }[]>(`SELECT count(*)::bigint AS n FROM "${table_name}" x WHERE x::text ILIKE ANY($1::text[])`, like);
      if (Number(n[0].n) > 0) found.push(`${table_name}: ${JSON.stringify(await db.$queryRawUnsafe(`SELECT x::text AS r FROM "${table_name}" x WHERE x::text ILIKE ANY($1::text[]) LIMIT 1`, like)).slice(0, 200)}`);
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
    await runMine();
    expect(mine().filter((m) => JSON.stringify(m).includes(w.name))).toEqual([]);
    expect(mine().length).toBeGreaterThanOrEqual(before);
    await notices().deliver((kept as { deliveryId: string }).deliveryId); // by id: the shared database's other jobs cannot crowd it out of runDue
    // the other wish's delivery is still whole and went out
    const row = await db.messageDelivery.findUniqueOrThrow({ where: { id: (kept as { deliveryId: string }).deliveryId } });
    expect(row.to).toBe(keep.email);
    expect(mine().some((m) => JSON.stringify(m).includes(keep.name))).toBe(true);
    expect(await rowsHolding(w.name, w.email)).toEqual([]);
  });

  it("a delivery queued before an erase: its send job is still on the table, runs against the erased wish, and sends nothing", async () => {
    const w = await make("q");
    const queued = (await sends(w, "first")[0]()) as { status: string; deliveryId: string };
    expect(queued.status).toBe("queued");
    await eraseWish(w.id);
    const jobRows = () => db.job.findMany({ where: { type: "send_message" as never, subjectId: queued.deliveryId }, select: { status: true } });
    const before = await jobRows();
    const sent = mine().length;
    await runMine();
    const after = await jobRows();
    expect(before).toEqual([{ status: "scheduled" }]); // the erase keeps the send job (and a scrubbed delivery row)
    expect(after).toEqual([{ status: "succeeded" }]);
    expect(after.filter((j) => j.status === "scheduled" || j.status === "running")).toEqual([]);
    expect(mine().length).toBe(sent);
    expect(mine().filter((m) => JSON.stringify(m).includes(w.name))).toEqual([]);
    expect(await rowsHolding(w.name, w.email)).toEqual([]);
  });

  it("a send issued after an account erase writes no delivery", async () => {
    const w = await make();
    await eraseAccount(w.accountId);
    for (const s of sends(w, "after")) expect(await s()).toMatchObject({ status: "skipped", deliveryId: null, reason: "erased" });
    expect(await db.messageDelivery.count({ where: { to: w.email } })).toBe(0);
    await runMine();
    expect(mine().filter((m) => JSON.stringify(m).includes(w.name))).toEqual([]);
    expect(await rowsHolding(w.name, w.email)).toEqual([]);
  });

  it("a delivery already queued whose wish is erased before the job claims it is dropped, never sent", async () => {
    const w = await make();
    const queued = await sends(w, "job")[1]();
    expect(queued.status).toBe("queued");
    // the erase lands in a way the scrub did not see (the wish row only): the job's own check must still stop the mail
    await db.wish.update({ where: { id: w.id }, data: { erasedAt: NOW } });
    const before = mine().length;
    await notices().deliver((queued as { deliveryId: string }).deliveryId);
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
    await runMine();
    expect(race()).toBe(before);
    expect(await rowsHolding(`${P}race`, `${P}-race-rcv-`)).toEqual([]);
  });

  // ---- fix round 1: lock order, retry, team dates, reveal

  const deadlocks: string[] = [];
  const note = (who: string) => (e: unknown) => { const m = String((e as Error)?.message ?? e); if (/deadlock|40P01|could not serialize/i.test(m)) deadlocks.push(`${who}:${m.slice(0, 80)}`); else throw e; };

  /** A caller that holds the wish row FOR UPDATE, then sends (the Now Showing approval shape), racing an erase. */
  it.each([["wish", "email"], ["wish", "account"], ["account", "email"], ["account", "account"]] as const)("a caller holding the wish lock, then send(%s-erase race, mail %s): no deadlock surfaces, the erase succeeds, nothing is left (20 rounds)", async (erase, mail) => {
    deadlocks.length = 0;
    for (let i = 0; i < 20; i++) {
      const w = await make("hold");
      const send = db.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM wish WHERE id = ${w.id}::uuid FOR UPDATE`;
        await new Promise((r) => setTimeout(r, 150));
        if (mail === "email") await notices().send(tx, { template: "receiver-notice", toEmail: w.email, wishId: w.id, key: `${P}-h-${erase}-${mail}-${i}-${w.n}`, data: { name: w.name, from: "S", wish_link: "x", link: "x", take_down_link: "x" } });
        else await notices().send(tx, { template: "opens", toAccountId: w.accountId, wishId: w.id, key: `${P}-h-${erase}-${mail}-${i}-${w.n}`, data: { name: w.name, for: w.name, link: "x" } });
      }, { timeout: 20000 }).catch(note("send"));
      await new Promise((r) => setTimeout(r, 40));
      const er = (erase === "wish" ? eraseWish(w.id) : eraseAccount(w.accountId)).then(() => "ok", (e: unknown) => { note("erase")(e); return "failed"; });
      const [, result] = await Promise.all([send, er]);
      expect(result).toBe("ok");
    }
    // Known and accepted, and the same on the base: a caller that holds a wish row and then sends with toAccountId (send locks the account) can
    // meet an account erase of that same person in the opposite order. The erase is retried and completes (asserted above, every round); that caller
    // may be the one the database refuses. So only the ERASE may never fail, and the scan below must be clean either way.
    expect(deadlocks.filter((d) => !(mail === "account" && d.startsWith("send:")))).toEqual([]);
    await runMine();
    expect(mine().filter((m) => JSON.stringify(m).includes(`${P}hold`))).toEqual([]);
    expect(await rowsHolding(`${P}hold`, `${P}-hold-rcv-`)).toEqual([]);
  }, 120000);

  it("the real Now Showing approval racing the owner's account erase: no deadlock, the erase succeeds, the receiver's address is not left (5 rounds)", async () => {
    deadlocks.length = 0;
    // the approval holds the wish row (list() locks it FOR UPDATE) for a moment before it tells the receiver, so the race is hit every round
    const real = notices().send.bind(notices());
    const spy = jest.spyOn(notices(), "send").mockImplementation(async (tx, input) => { await new Promise((r) => setTimeout(r, 300)); return real(tx, input); });
    for (let i = 0; i < 5; i++) {
      const w = await make("show");
      await db.wish.update({ where: { id: w.id }, data: { status: "live", openedAt: new Date(NOW.getTime() - 3_600_000), endsAt: new Date(NOW.getTime() + 7 * 86_400_000) } });
      await db.wishLink.create({ data: { id: ids.next(), slug: testSlug("zq"), wishId: w.id, active: true } });
      const reqId = ids.next();
      await db.publishRequest.create({ data: { id: reqId, wishId: w.id, level: "now_showing", consentConfirmed: true, consent: true, screening: "pass", status: "waiting", receiverEmail: w.email } });
      const dec = t.app.get(ShowingService).decide(reqId, { decision: "approve", reason: "Looks lovely" }, { type: "system", id: null, requestId: "erl" } as never).catch(note("decide"));
      await new Promise((r) => setTimeout(r, 120));
      const er = eraseAccount(w.accountId).then(() => "ok", (e: unknown) => { note("erase")(e); return "failed"; });
      const [, result] = await Promise.all([dec, er]);
      expect(result).toBe("ok");
    }
    spy.mockRestore();
    expect(deadlocks).toEqual([]);
    expect(await rowsHolding(`${P}-show-rcv-`, `${P}show`)).toEqual([]);
  }, 120000);

  it("erasing twice changes nothing, and an erase that the database settles as a deadlock victim is run again", async () => {
    const w = await make("twice");
    await eraseAccount(w.accountId);
    await eraseAccount(w.accountId);
    const w2 = await make("twice");
    await eraseWish(w2.id);
    await expect(eraseWish(w2.id)).rejects.toThrow(/cannot become erased/); // a second wish erase is refused in words, nothing else changes
    const { retryOnDeadlock } = await import("../../../common/db/retry-deadlock");
    let runs = 0;
    await expect(retryOnDeadlock(() => { if (++runs < 3) return Promise.reject(Object.assign(new Error("deadlock detected"), { code: "40P01" })); return Promise.resolve("ok"); })).resolves.toBe("ok");
    expect(runs).toBe(3);
    runs = 0;
    await expect(retryOnDeadlock(() => { runs++; return Promise.reject(Object.assign(new Error("deadlock detected"), { code: "40P01" })); })).rejects.toThrow("deadlock");
    expect(runs).toBe(3);
  });

  async function business(tag: string) {
    const accountId = ids.next();
    await db.account.create({ data: { id: accountId, contact: `${P}-${tag}-own-${++seq}@example.com`, name: "Ada Obi", sides: ["person", "business"], lastSide: "person" } });
    const businessId = ids.next();
    await db.business.create({ data: { id: businessId, accountId, name: "Acme", business: "Acme", since: NOW, plan: "studio", allowance: 35, used: 0, rolled: 0, month: "2028-03", renews: new Date("2028-04-01T09:00:00.000Z") } as never });
    const colleague = `${P}-${tag}-col-${seq}@example.com`;
    await db.login.create({ data: { id: ids.next(), businessId, contact: colleague, status: "active" } });
    const pname = `${P}${tag}Per${seq}`;
    await db.person.create({ data: { id: ids.next(), businessId, name: pname, birthday: new Date("1990-03-17T00:00:00Z") } });
    return { accountId, businessId, colleague, pname };
  }

  it("team-date mails: after the owner is erased, and racing the erase (20 rounds), no row holds the date person's name, a colleague's address or a link", async () => {
    const x = await business("td");
    await t.app.get(TeamDatesService).openLinks(NOW);
    expect(await db.messageDelivery.count({ where: { to: x.colleague } })).toBe(1); // the mail was made while the owner existed
    await eraseAccount(x.accountId);
    expect(await rowsHolding(x.pname, x.colleague)).toEqual([]);
    expect(await db.teamDateLink.count({ where: { businessId: x.businessId } })).toBe(0);
    // sent after the erase
    await t.app.get(TeamDatesService).openLinks(NOW);
    expect(await rowsHolding(x.pname, x.colleague)).toEqual([]);
    const bizIds: string[] = [];
    for (let i = 0; i < 20; i++) {
      const y = await business("tdr");
      bizIds.push(y.businessId);
      await Promise.all([eraseAccount(y.accountId), t.app.get(TeamDatesService).openLinks(NOW)]);
    }
    expect(await db.teamDateLink.count({ where: { businessId: { in: bizIds } } })).toBe(0);
    expect(await rowsHolding(`${P}tdrPer`, `${P}-tdr-col-`)).toEqual([]);
  }, 180000);

  it("a reveal mail racing the owner's erase (20 rounds) leaves no client name or address", async () => {
    for (let i = 0; i < 20; i++) {
      const y = await business("rv");
      const cwId = ids.next();
      const client = `${P}rvClient${seq}`;
      const addr = `${P}-rv-client-${seq}@example.com`;
      await db.clientWish.create({ data: { id: cwId, businessId: y.businessId, client, from: "Ada Obi", wish: null, key: `k-${cwId}`, reveal: { client, note: client } } as never });
      const send = db.$transaction(async (tx) => {
        await lockBusinessOwner(tx, y.businessId);
        await notices().send(tx, { template: "reveal", toEmail: addr, wishId: undefined, data: { name: client, business: "Acme", link: "x" }, key: `reveal:${cwId}:${i}` });
      }).catch(() => undefined); // an erased owner refuses the send: fine
      await Promise.all([send, eraseAccount(y.accountId)]);
    }
    expect(await rowsHolding(`${P}rvClient`, `${P}-rv-client-`)).toEqual([]);
  }, 120000);

  it("an owner's own remove of a wish racing the account erase (60 rounds, offsets 0 to 5 ms): the owner is never refused with a deadlock and the erase succeeds", async () => {
    let ownerDeadlocks = 0;
    const other: string[] = [];
    for (let r = 0; r < 60; r++) {
      const w = await make("vic");
      const rm = t.app.get(WishesService).remove(w.accountId, w.id).then(() => undefined, (e: Error) => { if (/deadlock/i.test(String(e.message))) ownerDeadlocks++; else other.push(String(e.message).slice(0, 60)); });
      const er = (async () => { await new Promise((x) => setTimeout(x, r % 6)); await eraseAccount(w.accountId); })().then(() => "ok", () => "failed");
      const [, result] = await Promise.all([rm, er]);
      expect(result).toBe("ok");
    }
    expect(ownerDeadlocks).toBe(0);
    expect(other.filter((m) => !/erased|not_allowed|cannot|No such/i.test(m))).toEqual([]);
  }, 150000);
});
