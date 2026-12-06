import type { PrismaClient } from "@prisma/client";

type Reader = Pick<PrismaClient, "$queryRaw">;

/** G8: one thing a friend gave through the gather link: a voice, a picture or a set of words. */
export interface PieceRow {
  id: string;
  type: "voice" | "gift";
  kind: "voice" | "photo" | "words";
  fromName: string;
  hidden: boolean;
  position: number | null;
  createdAt: Date;
  words: string | null;
  status: string | null;
}

/**
 * G8: every piece that has arrived (a voice or picture whose upload was never confirmed holds no place), in the order the wish plays them: the
 * owner's order first (position), then the order they came. Hidden pieces are in the list; the public read leaves them out.
 */
export async function pieceRows(db: Reader, wishId: string): Promise<PieceRow[]> {
  return db.$queryRaw<PieceRow[]>`
    SELECT * FROM (
      SELECT g.id::text AS id, 'voice'::text AS type, 'voice'::text AS kind, g."fromName", g.hidden, g.position, g."createdAt", NULL::text AS words, f.status::text AS status
        FROM wish_gather_voice g JOIN stored_file f ON f.id = g.id
       WHERE g."wishId" = ${wishId}::uuid AND f.status IN ('uploaded', 'screening', 'ready')
      UNION ALL
      SELECT g.id::text, 'gift'::text, g.kind, g."fromName", g.hidden, g.position, g."createdAt", g.words, f.status::text
        FROM wish_gather_gift g LEFT JOIN stored_file f ON f.id = g.id
       WHERE g."wishId" = ${wishId}::uuid AND (g.kind = 'words' OR f.status IN ('uploaded', 'screening', 'ready'))
    ) p ORDER BY p.position NULLS LAST, p."createdAt", p.id`;
}
