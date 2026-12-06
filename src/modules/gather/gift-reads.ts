import type { PrismaClient } from "@prisma/client";
import { AppError } from "../../common/errors/app-error";
import type { PublicWishView } from "../../contracts";
import { pieceRows } from "./gather-pieces";
import type { SignedUrlsService } from "../stored-files/signed-urls.service";

type Reader = Pick<PrismaClient, "$queryRaw">;

/**
 * OW1: what friends gave through the gather link, as a receiver (and the render page) reads it: each picture that has passed screening (ready) with its sizes,
 * each voice note that has passed screening, and each set of words, marked with the friend's first name. A picture still being checked, held or refused is left out, as the public link leaves out any file.
 */
export async function friendGiftsOf(db: Reader, signed: SignedUrlsService, wishId: string, ttl?: number): Promise<NonNullable<PublicWishView["friends"]>> {
  // G8: the owner's order, and a piece the owner hid is never read here; a friend's voice note plays with the rest (kind voice)
  const rows = (await pieceRows(db as never, wishId)).filter((r) => !r.hidden && (r.kind === "words" || r.status === "ready"));
  const out: NonNullable<PublicWishView["friends"]> = [];
  for (const r of rows) {
    if (r.kind === "words") {
      out.push({ id: r.id, from: r.fromName, kind: "words", words: r.words, url: null, expiresAt: null });
      continue;
    }
    try {
      if (r.kind === "voice") {
        const s = await signed.signedRead({ fileId: r.id }, { type: "allowed" }, ttl);
        out.push({ id: r.id, from: r.fromName, kind: "voice", words: null, url: s.url, expiresAt: s.expiresAt });
        continue;
      }
      const s = await signed.signedPhoto({ fileId: r.id }, { type: "allowed" }, ttl);
      out.push({ id: r.id, from: r.fromName, kind: "photo", words: null, url: s.read.url, expiresAt: s.read.expiresAt, ...(s.variants ? { variants: s.variants } : {}) });
    } catch (e) {
      if (!(e instanceof AppError) || e.getStatus() !== 404) throw e;
    }
  }
  return out;
}
