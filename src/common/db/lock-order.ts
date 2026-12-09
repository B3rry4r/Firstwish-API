import { AppError } from "../errors/app-error";
import { lockAccount, type LockDb } from "./account-lock";
import { noteWishLock } from "./lock-tracker";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * LOCK-ORDER: the one place a wish row is locked on purpose (every raw `FROM wish ... FOR UPDATE|SHARE` goes through here, so the
 * tripwire in lock-tracker.ts knows the transaction holds a wish). Locks the rows in id order. Answers the ids that exist.
 * It takes NO account lock: a caller that will ask for an account afterwards must use lockAccountsThenWish instead.
 */
export async function lockWish(tx: LockDb, ids: string | string[], mode: "update" | "share" = "update"): Promise<string[]> {
  const list = [...new Set((Array.isArray(ids) ? ids : [ids]).filter((x) => UUID.test(x ?? "")).map((x) => x.toLowerCase()))].sort();
  if (list.length === 0) return [];
  noteWishLock(tx, list);
  const rows =
    mode === "share"
      ? await tx.$queryRaw<{ id: string }[]>`SELECT id::text AS id FROM wish WHERE id = ANY(${list}::uuid[]) ORDER BY id FOR SHARE`
      : await tx.$queryRaw<{ id: string }[]>`SELECT id::text AS id FROM wish WHERE id = ANY(${list}::uuid[]) ORDER BY id FOR UPDATE`;
  return rows.map((r) => r.id);
}

export interface LockedOwner {
  /** The wish's own account. */
  accountId: string;
  /** The account that owns the wish business (null for a wish without a business); filled only when the caller asked for it. */
  businessAccountId: string | null;
}

export interface AccountsThenWishOptions {
  /** Accounts the caller will also ask for after the wish (a mail's recipient, a business owner). They are locked with the owner, in id order. */
  extraAccountIds?: (string | null | undefined)[];
  /** Also lock the account that owns the wish's business (a mail that goes to the business owner). */
  businessOwner?: boolean;
  /** The caller must go on to drop or skip an erased account (the default is to refuse it with 401 account_erased). */
  allowErased?: boolean;
}

async function ownerOf(tx: LockDb, wishId: string): Promise<LockedOwner | null> {
  const r = await tx.$queryRaw<{ accountId: string; businessAccountId: string | null }[]>`
    SELECT w."accountId"::text AS "accountId", b."accountId"::text AS "businessAccountId"
      FROM wish w LEFT JOIN business b ON b.id = w."businessId" WHERE w.id = ${wishId}::uuid`;
  return r[0] ?? null;
}

/** Thrown (as a retryable database error, so retryOnDeadlock runs the transaction again) when the wish changed hands between the read and the lock. */
export class WishOwnerChanged extends Error {
  readonly code = "40001";
  constructor() {
    super("lock order: the wish changed owner while it was being locked (40001)");
  }
}

/**
 * LOCK-ORDER: for a transaction that will hold a wish AND ask for an account (a transition that sends mail to the owner, a job).
 * 1. reads the wish's owner (and business owner, and the extra accounts the caller names) WITHOUT a lock;
 * 2. locks those accounts FOR UPDATE in id order;
 * 3. locks the wish row FOR UPDATE;
 * 4. reads the owner again: if it changed, nothing is done on the wrong account (it throws a retryable 40001; run under retryOnDeadlock).
 * A missing wish is a 404. A second lock on a row the transaction already holds is free, so a caller that has the accounts pays nothing.
 */
export async function lockAccountsThenWish(tx: LockDb, wishId: string, opts: AccountsThenWishOptions = {}): Promise<LockedOwner> {
  if (!UUID.test(wishId)) throw AppError.notFound("No such wish.");
  const first = await ownerOf(tx, wishId);
  if (!first) throw AppError.notFound("No such wish.");
  const ids = new Set<string>([first.accountId]);
  if (opts.businessOwner && first.businessAccountId) ids.add(first.businessAccountId);
  for (const x of opts.extraAccountIds ?? []) if (x) ids.add(x.toLowerCase());
  for (const id of [...ids].sort()) await lockAccount(tx, id, { allowErased: opts.allowErased ?? false });
  await lockWish(tx, wishId, "update");
  const again = await ownerOf(tx, wishId);
  if (!again) throw AppError.notFound("No such wish.");
  if (again.accountId !== first.accountId || (opts.businessOwner && again.businessAccountId !== first.businessAccountId)) throw new WishOwnerChanged();
  return again;
}
