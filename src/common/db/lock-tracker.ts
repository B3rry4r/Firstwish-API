import { appendFileSync } from "node:fs";
import { Logger } from "@nestjs/common";

/**
 * LOCK-ORDER: the server has ONE lock order: ACCOUNT rows first (in id order), then WISH rows (in id order), then everything else.
 * This is the tripwire that keeps it so. Every wish lock (lockWish, wishIsLive) and every account lock (lockAccount, accountIsLive) is
 * recorded here per transaction client. An account lock asked for on a transaction that already holds a wish row, and does not
 * already hold that account, is a wrong-order lock: in tests it throws, in production it logs one warning line and goes on.
 * The record lives in a WeakMap keyed by the transaction client, so it goes with the transaction. A client that is not a
 * transaction (it has $transaction: the root client) is never recorded, since its locks are released at once.
 */
interface Held {
  /** The first caller that locked a wish in this transaction (for LOCK_SEEN_OUT). */
  wishSite?: string;
  wishes: Set<string>;
  accounts: Set<string>;
}

const held = new WeakMap<object, Held>();
const log = new Logger("LockOrder");
const warned = new Set<string>();
/** Every wrong-order caller the tripwire has seen in this process (a test reads it). */
export const lockOrderCaught: string[] = [];

function isTx(tx: unknown): tx is object {
  return !!tx && typeof tx === "object" && typeof (tx as { $transaction?: unknown }).$transaction !== "function";
}

function entry(tx: object): Held {
  let h = held.get(tx);
  if (!h) held.set(tx, (h = { wishes: new Set(), accounts: new Set() }));
  return h;
}

/** The first stack frame outside the lock helpers: who asked. */
function callerOf(): string {
  const lines = (new Error().stack ?? "").split("\n").slice(2);
  for (const l of lines) {
    if (/lock-tracker|lock-watch|prisma\.service|account-lock|wish-guard|lock-order\.ts/.test(l)) continue;
    const m = l.match(/at (?:async )?(.+?) \(?(?:file:\/\/)?[^()]*?([^/\\()]+:\d+):\d+\)?$/);
    if (m) return `${m[1]} ${m[2]}`;
    return l.trim().replace(/^at\s+/, "");
  }
  return "unknown";
}

export function noteWishLock(tx: unknown, wishIds: string | string[]): void {
  if (!isTx(tx)) return;
  const h = entry(tx);
  if (process.env.LOCK_SEEN_OUT) {
    const who = callerOf();
    if (!h.wishSite) h.wishSite = who;
    if (h.accounts.size > 0 && !h.wishes.size) appendFileSync(process.env.LOCK_SEEN_OUT, `account first, then wish: ${who}\n`);
  }
  for (const id of Array.isArray(wishIds) ? wishIds : [wishIds]) h.wishes.add(id.toLowerCase());
}

export function holdsWishLock(tx: unknown): boolean {
  return isTx(tx) && (held.get(tx)?.wishes.size ?? 0) > 0;
}

export function holdsAnyAccountLock(tx: unknown): boolean {
  return isTx(tx) && (held.get(tx)?.accounts.size ?? 0) > 0;
}

export function holdsAccountLock(tx: unknown, accountId: string): boolean {
  return isTx(tx) && !!held.get(tx)?.accounts.has(accountId.toLowerCase());
}

/** Called by every account lock BEFORE it asks the database. */
export function checkAccountLock(tx: unknown, accountId: string): void {
  if (!isTx(tx)) return;
  const h = held.get(tx);
  if (!h || h.wishes.size === 0) return;
  if (h.accounts.has(accountId.toLowerCase())) {
    // a test that took both locks in the right order, so the tripwire saw it (LOCK_SEEN_OUT names the file that collects them)
    if (process.env.LOCK_SEEN_OUT && h.wishSite) appendFileSync(process.env.LOCK_SEEN_OUT, `${h.wishSite} -> ${callerOf()}\n`);
    return;
  }
  const who = callerOf();
  lockOrderCaught.push(who);
  if (process.env.NODE_ENV === "test") throw new Error(`lock order: account after wish (${who})`);
  if (!warned.has(who)) {
    warned.add(who);
    log.warn(`lock order: account after wish (${who})`);
  }
}

/** Called by every account lock AFTER the database granted it. */
export function noteAccountLock(tx: unknown, accountId: string): void {
  if (isTx(tx)) entry(tx).accounts.add(accountId.toLowerCase());
}
