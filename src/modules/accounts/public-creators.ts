import { Prisma } from "@prisma/client";
import type { Creator } from "../../contracts";
import { canonicalHandle, handleProblem, RESERVED_HANDLES } from "../../common/normalise/handle";

/**
 * The handle to look a public page up by, or null when it cannot be one. A reserved word is a good lookup: the house
 * creator holds "firstwish" (X8), which no person can take.
 */
export function lookupHandle(raw: string): string | null {
  const h = canonicalHandle(raw);
  return handleProblem(h) === null || RESERVED_HANDLES.has(h) ? h : null;
}

/** A creator as anyone may see it: public fields only (no email, phone, dates, credits or money). */
export type PublicCreator = Pick<Creator, "id" | "handle" | "name" | "line" | "href" | "following"> & {
  img: string | null;
  house: boolean;
  own: boolean;
  counts: { followers: number | null; wishes: number | null; styles: number | null };
};

export interface PublicCreatorRow {
  creatorId: string;
  accountId: string;
  handle: string;
  name: string | null;
  accountName: string | null;
  line: string | null;
  bio: string | null;
  img: string | null;
  house: boolean | null;
  followers: bigint;
}

type Db = Prisma.TransactionClient | { $queryRaw: Prisma.TransactionClient["$queryRaw"] };

/*
 * One rule for "this creator's page is public", used by every public read and by follow: the account has the creator side on,
 * a creator row, a handle, is not erased and has no account ban in force. Anything else reads as not there (one 404 for
 * "missing" and "hidden").
 */
const VISIBLE = (now: Date) => Prisma.sql`
  'creator' = ANY(a.sides) AND a."erasedAt" IS NULL AND a.handle IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM ban b WHERE b."accountId" = a.id AND b.scope = 'account' AND (b.until IS NULL OR b.until > ${now}))`;

/*
 * QF3 (MED2): "Creators to follow" lists only a creator with something to see: the house, or one with a live style or a wish showing now.
 * A creator page with nothing on it (a test account, a new maker) stays reachable by its handle but is never suggested.
 */
const WORTH_FOLLOWING = (now: Date) => Prisma.sql`(
  c.house IS TRUE
  OR EXISTS (SELECT 1 FROM style s WHERE s."on" AND s.slug IS NOT NULL AND (s.creator->>'creatorId' = c.id::text
       OR s.id IN (SELECT "styleId" FROM style_submission WHERE "creatorId" = c.id AND status = 'live')))
  OR EXISTS (SELECT 1 FROM published_wish pw
       JOIN wish w ON w.id = pw."wishId"
       JOIN LATERAL (SELECT active FROM wish_link WHERE "wishId" = w.id ORDER BY "createdAt" DESC, id DESC LIMIT 1) l ON true
      WHERE w."accountId" = a.id AND w.status = 'live' AND w."opensAt" IS NOT NULL AND w."opensAt" <= ${now}
        AND w."erasedAt" IS NULL AND w."removedAt" IS NULL AND w."passcodeHash" IS NULL
        AND w."endsAt" IS NOT NULL AND w."endsAt" > ${now} AND l.active))`;

const SELECT = Prisma.sql`
  SELECT c.id AS "creatorId", a.id AS "accountId", a.handle, c.name, c.house, a.name AS "accountName", c.line, a.bio, c.img,
    (SELECT count(*) FROM follow f JOIN account fa ON fa.id = f."accountId" WHERE f.handle = a.handle AND fa."erasedAt" IS NULL) AS followers
  FROM creator c JOIN account a ON a.id = c."accountId"`;

export async function findPublicCreator(db: Db, handle: string, now: Date): Promise<PublicCreatorRow | null> {
  const rows = await db.$queryRaw<PublicCreatorRow[]>`${SELECT} WHERE lower(a.handle) = ${handle} AND ${VISIBLE(now)} LIMIT 1`;
  return rows[0] ?? null;
}

/** Visible creators after a creator id (ids are UUIDv7, so this is join order), at most `take`. */
export async function listPublicCreators(db: Db, after: string | null, take: number, now: Date): Promise<PublicCreatorRow[]> {
  // The house is always first; a later page never repeats it, and a page that ended on the house goes on with everyone else.
  const cursor = after ? Prisma.sql`AND c.house IS NOT TRUE AND (c.id > ${after}::uuid OR EXISTS (SELECT 1 FROM creator h WHERE h.id = ${after}::uuid AND h.house IS TRUE))` : Prisma.empty;
  return db.$queryRaw<PublicCreatorRow[]>`${SELECT} WHERE ${VISIBLE(now)} AND ${WORTH_FOLLOWING(now)} ${cursor} ORDER BY c.house DESC NULLS LAST, c.id ASC LIMIT ${take}`;
}

export function toPublicCreator(r: PublicCreatorRow, viewer: { accountId: string | null; follows: ReadonlySet<string> }): PublicCreator {
  return {
    id: r.creatorId,
    handle: r.handle,
    name: r.name ?? r.accountName ?? `@${r.handle}`,
    line: r.line ?? r.bio ?? "",
    href: `/creators/${r.handle}`,
    img: r.img,
    house: r.house === true,
    own: viewer.accountId === r.accountId,
    following: viewer.follows.has(r.handle),
    counts: { followers: Number(r.followers), wishes: null, styles: null },
  };
}
