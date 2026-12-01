import type { PrismaClient } from "@prisma/client";

/** OW1 (DEC-332): what a friend may give through a gather link besides a voice. */
export const GIFT_PHOTOS_PER_ASK = 3;
export const GIFT_WORDS_MAX = 280;
/** Sets of words one wish holds from friends (the same ceiling as the voices: HU4). */
export const GIFT_WORDS_PER_WISH = 12;

type Reader = Pick<PrismaClient, "$queryRaw">;

/** HU4: the pictures friends gave that have really arrived (uploaded, screening or ready). An ask that never uploaded holds no place. `except` leaves one out (the one being confirmed). */
export async function friendPhotosArrived(db: Reader, wishId: string, except?: string): Promise<number> {
  const [n] = await db.$queryRaw<{ n: number }[]>`
    SELECT count(*)::int AS n FROM wish_gather_gift g JOIN stored_file f ON f.id = g.id
     WHERE g."wishId" = ${wishId}::uuid AND g.kind = 'photo' AND f.status IN ('uploaded', 'screening', 'ready') AND (${except ?? null}::uuid IS NULL OR g.id <> ${except ?? null}::uuid)`;
  return n?.n ?? 0;
}
