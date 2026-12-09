import type { Prisma } from "@prisma/client";
import { stateOf } from "./wish-state";

/**
 * DRIFT-FIX-2A: the one rule for "may this wish be changed after the seal". A sealed wish nobody has opened (it turns live at its first open) may
 * still change its words, pictures and open date. Used by the sealed edit and add-photos (wishes.service) and by the upload gate (stored-files).
 */
export function sealedAndUnopened(w: { status: string; erasedAt: Date | null; openedAt: Date | null }): boolean {
  return stateOf(w) === "sealed" && !w.openedAt;
}

/** The owner check as a query condition: the wish is the caller's own, or one of the caller's business (the one rule `owned` and the upload gate share). */
export function ownedWhere(accountId: string, biz: string | null): Prisma.WishWhereInput {
  return biz ? { OR: [{ accountId }, { businessId: biz }] } : { accountId };
}
