import type { LockDb } from "./account-lock";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * ERASE-LATE: is this wish still allowed to be written about? Call it inside the transaction of any write that would put a
 * person's words, name, address or phone under a wish (a delivery, a friend row). It takes SHARE locks, accounts first (the owner of the
 * wish, and the owner of the business it was made for), then the wish row, the same order an erase takes its FOR UPDATE locks. So a write
 * either commits before an erase (and the erase's scrub, which runs after the erase got its locks, sees it) or waits for the erase
 * and finds it done. Many writers do not wait on each other. A wish that is not found is answered "live" (nothing to protect).
 * Answers false when the wish, or its owner's account, is erased.
 */
export async function wishIsLive(tx: LockDb, wishId: string): Promise<boolean> {
  if (!UUID.test(wishId)) return true;
  const first = await tx.$queryRaw<{ accountId: string | null; businessId: string | null }[]>`
    SELECT "accountId"::text AS "accountId", "businessId"::text AS "businessId" FROM wish WHERE id = ${wishId}::uuid`;
  if (!first[0]) return true;
  const owners = await tx.$queryRaw<{ id: string }[]>`SELECT "accountId"::text AS id FROM business WHERE id = ${first[0].businessId}::uuid`;
  const ids = [...new Set([first[0].accountId, owners[0]?.id].filter((x): x is string => !!x))].sort();
  let ownerErased = false;
  for (const id of ids) {
    const a = await tx.$queryRaw<{ id: string; erasedAt: Date | null }[]>`SELECT id::text AS id, "erasedAt" FROM account WHERE id = ${id}::uuid FOR SHARE`;
    if (a[0]?.erasedAt && a[0].id === first[0].accountId) ownerErased = true;
  }
  const w = await tx.$queryRaw<{ erasedAt: Date | null }[]>`SELECT "erasedAt" FROM wish WHERE id = ${wishId}::uuid FOR SHARE`;
  return !(ownerErased || w[0]?.erasedAt);
}
