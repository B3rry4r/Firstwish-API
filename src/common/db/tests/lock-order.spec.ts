import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../prisma.service";
import { UuidV7Maker } from "../../ids/uuidv7";
import { lockAccount } from "../account-lock";
import { lockAccountsThenWish, lockWish } from "../lock-order";
import { lockOrderCaught } from "../lock-tracker";
import { accountIsLive, wishIsLive } from "../wish-guard";
import { ErrorEnvelopeFilter } from "../../errors/error-envelope.filter";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { WishLifecycleService } from "../../../modules/wishes/wish-lifecycle.service";
import { AccountErasureService } from "../../../modules/accounts/account-erasure.service";
import { NoticesService } from "../../../modules/notices/notices.service";
import { testWishNo, RUN } from "../../../../test/kit/unique";

/* LOCK-ORDER: ONE lock order: ACCOUNT rows first (id order), then WISH rows (id order), then everything else. */

const ROOT = join(__dirname, "../../../..");
const NOW = new Date("2032-06-10T09:00:00.000Z");
const ROUNDS = 40;
const ids = new UuidV7Maker();
const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

describe("LOCK-ORDER", () => {
  let t: TestApp;
  let db: PrismaService;
  let life: WishLifecycleService;
  let notices: NoticesService;
  let erasing: AccountErasureService;

  beforeAll(async () => {
    t = await createTestApp({ now: NOW });
    db = t.app.get(PrismaService);
    life = t.app.get(WishLifecycleService);
    notices = t.app.get(NoticesService);
    erasing = t.app.get(AccountErasureService);
    const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
  });
  afterAll(() => t.close());

  async function person(tag: string): Promise<{ accountId: string; token: string }> {
    const accountId = ids.next();
    await db.account.create({ data: { id: accountId, contact: `lo-${RUN}-${tag}@example.com`, name: "Ada", sides: ["person"], lastSide: "person" } });
    const token = `tok-${accountId}`;
    t.tokens.set(token, { kind: "user", accountId, sides: ["person"] as never });
    return { accountId, token };
  }

  async function wishOf(accountId: string, name: string, over: Record<string, unknown> = {}): Promise<string> {
    const id = ids.next();
    await db.wish.create({
      data: {
        id, accountId, status: "sealed", ticket: "moment", kind: "love", occasion: "birthday", styleSlug: "noir", timeZone: "Africa/Lagos",
        opensAt: new Date(NOW.getTime() - 60_000), sealedAt: NOW, name, no: testWishNo(), content: { letter: { paras: ["Dear V"] } }, ...over,
      } as never,
    });
    return id;
  }

  it("the tripwire throws on a deliberate wrong-order transaction and passes the right one", async () => {
    const { accountId } = await person("trip");
    const w = await wishOf(accountId, `trip${RUN}`);
    // wrong: wish row, then account
    await expect(db.$transaction(async (tx) => { await lockWish(tx, w); await lockAccount(tx, accountId); })).rejects.toThrow(/lock order: account after wish \(/);
    await expect(db.$transaction(async (tx) => { await lockWish(tx, w, "share"); await accountIsLive(tx, accountId); })).rejects.toThrow(/lock order: account after wish/);
    await expect(db.$transaction(async (tx) => { await wishIsLive(tx, w); await lockAccount(tx, accountId, { allowErased: true }); })).rejects.toThrow(/lock order: account after wish/);
    await expect(db.$transaction(async (tx) => { await life.lock(tx, w); await lockAccount(tx, accountId); })).rejects.toThrow(/lock order: account after wish/);
    expect(lockOrderCaught.length).toBeGreaterThanOrEqual(4);
    // right: account, then wish, then the account again (free)
    await db.$transaction(async (tx) => { await lockAccount(tx, accountId); await lockWish(tx, w); await lockAccount(tx, accountId); await accountIsLive(tx, accountId); });
    await db.$transaction(async (tx) => { const o = await lockAccountsThenWish(tx, w); expect(o.accountId).toBe(accountId); await lockAccount(tx, accountId); });
    // a transaction that holds no wish may take any account
    await db.$transaction(async (tx) => { await lockAccount(tx, accountId); });
  });

  it("the tripwire sees every way of locking a wish or an account row, not only the helpers", async () => {
    const { accountId } = await person("blind");
    const other = (await person("blind2")).accountId;
    const w = await wishOf(accountId, `blind${RUN}`);
    const wrong = /lock order: account after wish/;
    // a wish row locked by a bare Prisma write, then an account
    await expect(db.$transaction(async (tx) => { await tx.wish.update({ where: { id: w }, data: { version: { increment: 1 } } }); await lockAccount(tx, accountId); })).rejects.toThrow(wrong);
    await expect(db.$transaction(async (tx) => { await tx.wish.updateMany({ where: { id: w }, data: { version: { increment: 1 } } }); await tx.account.update({ where: { id: accountId }, data: { name: "Bo" } }); })).rejects.toThrow(wrong);
    // raw UPDATE, raw SELECT FOR UPDATE / FOR SHARE (with an alias and with OF), then an account written or locked in any way
    await expect(db.$transaction(async (tx) => { await tx.$executeRaw`UPDATE wish SET version = version + 1 WHERE id = ${w}::uuid`; await tx.$queryRaw`SELECT id FROM account WHERE id = ${accountId}::uuid FOR UPDATE`; })).rejects.toThrow(wrong);
    await expect(db.$transaction(async (tx) => { await tx.$queryRaw`SELECT x.id FROM wish x WHERE x.id = ${w}::uuid FOR SHARE`; await tx.account.updateMany({ where: { id: accountId }, data: { name: "Bo" } }); })).rejects.toThrow(wrong);
    await expect(db.$transaction(async (tx) => { await tx.$queryRaw`SELECT w.id FROM wish w JOIN account a ON a.id = w."accountId" WHERE w.id = ${w}::uuid FOR UPDATE OF w`; await tx.account.delete({ where: { id: other } }); })).rejects.toThrow(wrong);
    await expect(db.$transaction(async (tx) => { await lockWish(tx, w); await tx.$executeRaw`UPDATE account SET name = 'x' WHERE id = ${accountId}::uuid`; })).rejects.toThrow(wrong);
    // the right order through the same statements passes: account (bare write), then wish (bare write), then the account again
    await db.$transaction(async (tx) => {
      await tx.account.update({ where: { id: accountId }, data: { name: "Ada" } });
      await tx.wish.update({ where: { id: w }, data: { version: { increment: 1 } } });
      await tx.account.update({ where: { id: accountId }, data: { name: "Ada" } });
    });
    // a join that only READS both tables locks nothing and is no wrong order
    await db.$transaction(async (tx) => { await lockWish(tx, w); await tx.$queryRaw`SELECT w.id FROM wish w JOIN account a ON a.id = w."accountId" WHERE w.id = ${w}::uuid`; });
  });

  it("the open (markOpened) and the resting job race an account erase of the wish's owner, 40 rounds each: caller deadlocks 0, erase 40 of 40, nothing left", async () => {
    const out = { writerOk: 0, writerDL: 0, writerOther: [] as string[], eraseFail: [] as string[], notErased: 0, nameLeft: 0 };
    for (let r = 0; r < ROUNDS; r++) {
      const { accountId } = await person(`rev${r}`);
      const name = `lor${RUN}x${r}`;
      const resting = r % 2 === 1;
      const w = await wishOf(accountId, name, resting ? { status: "live", openedAt: NOW, endsAt: new Date(NOW.getTime() + 2 * 86_400_000), timeZone: "UTC" } : {});
      const ctx = { jobId: ids.next(), signal: new AbortController().signal, jobRunId: ids.next(), subjectId: w, attempt: 1, now: NOW };
      const delay = (r % 4) * 10;
      const W = (async () => {
        await new Promise((x) => setTimeout(x, delay));
        // the real shapes: the receiver's open (wish row, then mail to the owner) and the resting job (the same)
        if (resting) await notices.restingJob(ctx);
        else await db.$transaction((tx) => life.markOpened(tx, w, NOW), { timeout: 20_000 });
      })().then(() => { out.writerOk++; }, (e: Error) => { const m = String(e.message); if (/deadlock|40P01/i.test(m)) out.writerDL++; else out.writerOther.push(m.replace(/\s+/g, " ").slice(0, 100)); });
      const E = (async () => {
        await new Promise((x) => setTimeout(x, (r % 8) * 5));
        await erasing.erase(accountId, { actor: { type: "system", id: null, requestId: "lo" }, reason: "lock order test erase" });
      })().catch((e: Error) => { out.eraseFail.push(String(e.message).slice(0, 80)); });
      await Promise.all([W, E]);
      if (!(await db.account.findUniqueOrThrow({ where: { id: accountId } })).erasedAt) out.notErased++;
      const n = await db.$queryRawUnsafe<{ n: bigint }[]>(`SELECT count(*)::bigint AS n FROM message_delivery x WHERE x::text ILIKE $1`, `%${name}%`);
      if (Number(n[0]?.n ?? 0) > 0) out.nameLeft++;
    }
    expect(out.writerDL).toBe(0);
    expect(out.writerOther).toEqual([]);
    expect(out.eraseFail).toEqual([]);
    expect(out.notErased).toBe(0);
    expect(out.nameLeft).toBe(0);
    expect(out.writerOk).toBe(ROUNDS);
  }, 400_000);

  it("an owner's refused save of a sealed wish races the receiver's open, 40 rounds: 0 errors, a plain refusal, exactly one open", async () => {
    let bad = 0, refused = 0, errors = 0, wrongOpens = 0;
    for (let r = 0; r < ROUNDS; r++) {
      const u = await person(`save${r}`);
      const w = await wishOf(u.accountId, `los${RUN}x${r}`);
      const v = (await db.wish.findUniqueOrThrow({ where: { id: w }, select: { version: true } })).version;
      const patch = new Promise<{ status: number }>((res) => setTimeout(() => res(t.http().patch(`/v1/wishes/${w}`).set(bearer(u.token)).send({ version: v, name: `New${r}` })), (r % 3) * 7));
      const open = () => db.$transaction((tx) => life.markOpened(tx, w, NOW), { timeout: 20_000 });
      const [p, o1, o2] = await Promise.all([patch, open().catch((e: Error) => e), open().catch((e: Error) => e)]);
      if (p.status === 500) errors++;
      else if (p.status === 409) refused++;
      else bad++;
      for (const o of [o1, o2]) if (o instanceof Error) errors++;
      const opened = [o1, o2].filter((o) => !(o instanceof Error) && (o as { opened: boolean }).opened).length;
      if (opened !== 1) wrongOpens++;
      const mails = await db.messageDelivery.count({ where: { idempotencyKey: `opened:${w}` } });
      if (mails !== 1) wrongOpens++;
    }
    expect({ errors, bad, wrongOpens }).toEqual({ errors: 0, bad: 0, wrongOpens: 0 });
    expect(refused).toBe(ROUNDS);
  }, 400_000);

  it("gather (the owner's order, a path that locks a wish and no account) races an account erase of the owner, 20 rounds: no 500, no 503, the erase completes", async () => {
    const seen: Record<string, number> = {};
    for (let r = 0; r < 20; r++) {
      const u = await person(`gath${r}`);
      const w = await wishOf(u.accountId, `log${RUN}x${r}`, { status: "draft", opensAt: null, sealedAt: null });
      const auth = bearer(u.token);
      expect((await t.http().get(`/v1/wishes/${w}/gather`).set(auth)).status).toBe(200);
      const put = new Promise<{ status: number }>((res) => setTimeout(() => res(t.http().put(`/v1/wishes/${w}/gather/order`).set(auth).send({ ids: [] })), (r % 4) * 8));
      const E = (async () => { await new Promise((x) => setTimeout(x, (r % 5) * 6)); await erasing.erase(u.accountId, { actor: { type: "system", id: null, requestId: "lo" }, reason: "lock order gather erase" }); })().then(() => "ok", () => "failed");
      const [p, e] = await Promise.all([put, E]);
      seen[String(p.status)] = (seen[String(p.status)] ?? 0) + 1;
      expect(e).toBe("ok");
    }
    expect(Object.keys(seen).filter((k) => k !== "200" && k !== "404" && k !== "401")).toEqual([]);
  }, 200_000);

  it("a lost deadlock (two raw transactions) answers the plain refusal: 503 busy_try_again with a retry hint, never 500", async () => {
    const a = (await person("dl1")).accountId;
    const b = (await person("dl2")).accountId;
    const errors: unknown[] = [];
    const lockBoth = (first: string, second: string) =>
      db.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM account WHERE id = ${first}::uuid FOR UPDATE`;
        await new Promise((x) => setTimeout(x, 300));
        await tx.$queryRaw`SELECT id FROM account WHERE id = ${second}::uuid FOR UPDATE`;
      }).catch((e: unknown) => { errors.push(e); });
    await Promise.all([lockBoth(a, b), lockBoth(b, a)]);
    expect(errors.length).toBe(1);
    const filter = new ErrorEnvelopeFilter();
    const req = { method: "POST", path: "/x", originalUrl: "/x" } as never;
    const answer = filter.toEnvelope(errors[0], req, "req-1");
    expect(answer.status).toBe(503);
    expect(answer.body.error.code).toBe("busy_try_again");
    expect(answer.body.error.retryAfterSeconds).toBe(1);
    expect(answer.body.error.message).toMatch(/Try again/);
    // the other spellings: Prisma P2034, P2010 "Raw query failed" carrying 40P01 or 40001, a bare driver error
    for (const e of [
      { code: "P2034", message: "Transaction failed due to a write conflict or a deadlock." },
      { code: "P2010", message: "Raw query failed. Code: `40P01`. Message: `deadlock detected`", meta: { code: "40P01", message: "deadlock detected" } },
      { code: "P2010", message: "Raw query failed.", meta: { code: "40001", message: "could not serialize access" } },
      Object.assign(new Error("deadlock detected"), { code: "40P01" }),
    ]) {
      const x = filter.toEnvelope(e, req, "req-2");
      expect([x.status, x.body.error.code]).toEqual([503, "busy_try_again"]);
    }
    // the answer is decided by the database error's own code fields, never by its text: digits in a message change nothing
    for (const m of ["order 40001 failed", "40P01", "deadlock detected", "could not serialize access"]) {
      expect(filter.toEnvelope(new Error(m), req, "req-4").status).toBe(500);
    }
    expect(filter.toEnvelope({ code: "P2010", message: "Raw query failed. Code: `40001`", meta: { code: "23505" } }, req, "req-5").status).toBe(500);
    // an unrelated error stays what it was
    expect(filter.toEnvelope(new Error("boom"), req, "req-3").status).toBe(500);
  });
});
