import type { LockDb } from "./account-lock";
import { checkAccountLock, noteAccountLock, noteWishLock } from "./lock-tracker";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * ERASE-LATE: is this wish still allowed to be written about? Call it inside the transaction of any write that would put a
 * person's words, name, address or phone under a wish (a delivery, a friend row).
 *
 * It takes ONE lock: FOR SHARE on the wish row (many writers do not wait on each other), then reads erasedAt of the wish and of its
 * owner account without locking the account. So it can never invert a lock order: an erase takes its wish row locks FIRST (the wish
 * erase locks the wish, the account erase locks every wish of the account before it locks the account), and scrubs after. A write
 * either got its share lock first (the erase waits, then its scrub sees the committed row) or waits for the erase and finds it done.
 * A wish that is not found answers "live" (nothing to protect). Answers false when the wish, or its owner's account, is erased.
 */
export async function wishIsLive(tx: LockDb, wishId: string): Promise<boolean> {
  if (!UUID.test(wishId)) return true;
  const w = await tx.$queryRaw<{ accountId: string; erasedAt: Date | null }[]>`SELECT "accountId"::text AS "accountId", "erasedAt" FROM wish WHERE id = ${wishId}::uuid FOR SHARE`;
  noteWishLock(tx, wishId);
  if (!w[0]) return true;
  if (w[0].erasedAt) return false;
  const a = await tx.$queryRaw<{ erasedAt: Date | null }[]>`SELECT "erasedAt" FROM account WHERE id = ${w[0].accountId}::uuid`;
  return !a[0]?.erasedAt;
}

/**
 * The same for a write made for an account's own business (a team-date mail to a colleague): FOR SHARE on the account row. An account
 * erase holds the account FOR UPDATE for its whole transaction, so the write either commits before it (and the erase's scrub sees it)
 * or waits and finds the account erased. Answers false when the account is erased. Nothing else is locked by the caller after this
 * that an erase takes before the account.
 */
export async function accountIsLive(tx: LockDb, accountId: string): Promise<boolean> {
  if (!UUID.test(accountId)) return true;
  checkAccountLock(tx, accountId); // LOCK-ORDER tripwire
  const a = await tx.$queryRaw<{ erasedAt: Date | null }[]>`SELECT "erasedAt" FROM account WHERE id = ${accountId}::uuid FOR SHARE`;
  noteAccountLock(tx, accountId);
  return !a[0]?.erasedAt;
}
