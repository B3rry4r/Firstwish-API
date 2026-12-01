import type { PrismaClient } from "@prisma/client";
import { AppError } from "../../common/errors/app-error";
import type { PublicWishView } from "../../contracts";
import type { SignedUrlsService } from "../stored-files/signed-urls.service";

type Reader = Pick<PrismaClient, "$queryRaw">;

/**
 * OW1: what friends gave through the gather link, as a receiver (and the render page) reads it: each picture that has passed screening (ready) with its sizes,
 * and each set of words, marked with the friend's first name. A picture still being checked, held or refused is left out, as the public link leaves out any file.
 */
export async function friendGiftsOf(db: Reader, signed: SignedUrlsService, wishId: string, ttl?: number): Promise<NonNullable<PublicWishView["friends"]>> {
  const rows = await db.$queryRaw<{ id: string; kind: string; fromName: string; words: string | null; status: string | null }[]>`
    SELECT g.id::text AS id, g.kind, g."fromName", g.words, f.status::text AS status
      FROM wish_gather_gift g LEFT JOIN stored_file f ON f.id = g.id
     WHERE g."wishId" = ${wishId}::uuid AND (g.kind = 'words' OR f.status = 'ready') ORDER BY g."createdAt", g.id`;
  const out: NonNullable<PublicWishView["friends"]> = [];
  for (const r of rows) {
    if (r.kind === "words") {
      out.push({ id: r.id, from: r.fromName, kind: "words", words: r.words, url: null, expiresAt: null });
      continue;
    }
    try {
      const s = await signed.signedPhoto({ fileId: r.id }, { type: "allowed" }, ttl);
      out.push({ id: r.id, from: r.fromName, kind: "photo", words: null, url: s.read.url, expiresAt: s.read.expiresAt, ...(s.variants ? { variants: s.variants } : {}) });
    } catch (e) {
      if (!(e instanceof AppError) || e.getStatus() !== 404) throw e;
    }
  }
  return out;
}
