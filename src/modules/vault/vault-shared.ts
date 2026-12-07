import type { Prisma } from "@prisma/client";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export type Tx = Prisma.TransactionClient;
export type SetName = "proofs" | "finals";
export const SETS: readonly SetName[] = ["proofs", "finals"];
/** The most files one add may name. */
export const MAX_FILES_PER_ADD = 200;

const EXT: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/gif": "gif",
  "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm",
};

/** The name a Vault file shows under (the same as the Vault file list, E-214): the name the business gave it (IB3), else the server's own. */
export const fileName = (id: string, contentType: string, shown?: string | null): string => shown || `vault-${id.slice(-12)}.${EXT[contentType] ?? "bin"}`;

/**
 * REV-pro07: the name a download is saved under, safe to put in a Content-Disposition header: plain ASCII letters, digits, dot, dash,
 * underscore and space only (no quotes, slashes, semicolons or line breaks), at most 100 long, and ending with the extension that
 * matches the file's type (the type's extension is added when the name has none, or has a different one).
 */
export const safeDownloadName = (name: string, contentType: string): string => {
  const ext = EXT[contentType] ?? "";
  const base = (name || "photo").replace(/[^A-Za-z0-9._ -]+/g, "_").replace(/^[. ]+/, "").replace(/\.{2,}/g, ".").trim() || "photo";
  const stem = base.replace(/\.[A-Za-z0-9]{1,5}$/, "").slice(0, 90) || "photo";
  const own = /\.([A-Za-z0-9]{1,5})$/.exec(base)?.[1]?.toLowerCase();
  const end = ext || own || "bin";
  return `${stem}.${end === "jpeg" ? "jpg" : end}`;
};

/** A json column read as a list of file ids (anything else in it is dropped). */
export const idsOf = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && UUID.test(x)) : []);

/**
 * IC6: a name is plain text. Control characters, direction-override and direction-isolate marks and the invisible joiners are removed (the
 * rest of the text stays), runs of white space become one space, and the ends are trimmed. A name that is dots alone is refused by the caller
 * with `dotsOnly`.
 */
// eslint-disable-next-line no-control-regex
const HIDDEN = /[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]/g;
export const plainName = (v: unknown): string => (typeof v === "string" ? v.replace(/\s+/g, " ").replace(HIDDEN, "").replace(/ {2,}/g, " ").trim() : "");
export const dotsOnly = (name: string): boolean => /^[. ]+$/.test(name);

export const monthOf = (d: Date): string => d.toISOString().slice(0, 7);

/** Most photo positions one reveal link keeps marked (IB1). */
export const MAX_HEARTS = 200;

/** IC2: the positions (in the link's file list) of the marked files that are still in the list, in order. A heart is a file id; a place is only how the page names it. */
export const heartPositions = (fileIds: unknown, hearts: readonly string[] | null | undefined): number[] => {
  const marked = new Set((hearts ?? []).map((h) => h.toLowerCase()));
  return idsOf(fileIds).flatMap((id, pos) => (marked.has(id.toLowerCase()) ? [pos] : []));
};

/**
 * IB1, IC2: the marks of a reveal link written to what the business reads. The link holds the ids of the marked files. The client wish carries
 * their positions as the link's files stand now; the shoot carries the file ids marked at any of its links, in file-id order, so one shoot
 * read shows every heart.
 */
export async function syncHearts(tx: Tx, linkId: string): Promise<void> {
  await tx.$executeRaw`
    UPDATE client_wish SET hearts = COALESCE((
        SELECT jsonb_agg((e.ord - 1)::int ORDER BY e.ord)
          FROM reveal_access a, jsonb_array_elements_text(a."fileIds") WITH ORDINALITY AS e(id, ord)
         WHERE a."linkId" = ${linkId}::uuid AND e.id::uuid = ANY(a.hearts)), '[]'::jsonb)
     WHERE id = (SELECT "wishId" FROM reveal_access WHERE "linkId" = ${linkId}::uuid)`;
  await syncShootHearts(tx, linkId);
}

export async function syncShootHearts(tx: Tx, linkId: string): Promise<void> {
  await tx.$executeRaw`
    UPDATE shoot SET hearts = COALESCE((
        SELECT jsonb_agg(f.id ORDER BY f.id) FROM (SELECT DISTINCT h::text AS id FROM reveal_access a, unnest(a.hearts) AS h WHERE a."shootId" = shoot.id) f), '[]'::jsonb)
     WHERE id = (SELECT "shootId" FROM reveal_access WHERE "linkId" = ${linkId}::uuid)`;
}

/** G4: most named people on one reveal, and the longest name. */
export const MAX_PEOPLE = 6;
export const PERSON_MAX = 40;

/** G4: the people a reveal names, read out of its stored words (a list of names; anything else is none). */
export const peopleOf = (words: unknown): string[] => {
  const p = words && typeof words === "object" && !Array.isArray(words) ? (words as Record<string, unknown>).people : null;
  return Array.isArray(p) ? p.filter((x): x is string => typeof x === "string" && x.length > 0) : [];
};

/** G4: each person's marked file ids (a json object of name to file ids), anything else in it dropped. */
export const heartsByOf = (v: unknown): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  if (v && typeof v === "object" && !Array.isArray(v)) for (const [k, l] of Object.entries(v as Record<string, unknown>)) out[k] = idsOf(l).map((x) => x.toLowerCase());
  return out;
};

/** G4: the same names as the people, in the people's order, as positions in the link's file list. Empty when the reveal names no one. */
export const heartsByPositions = (fileIds: unknown, by: unknown, people: readonly string[]): { person: string; hearts: number[] }[] => {
  const m = heartsByOf(by);
  return people.map((person) => ({ person, hearts: heartPositions(fileIds, m[person] ?? []) }));
};

/** G4: every person's marks as one flat list of file ids (what the link's `hearts` holds when people are named). */
export const unionOf = (by: Record<string, string[]>): string[] => [...new Set(Object.values(by).flat())];

/**
 * G4: after a re-send, keep each named person's marks for the files that stay; a name no longer on the reveal takes its marks away. A reveal
 * that names no one keeps no per-person marks (its flat marks stay as they were). The flat list follows as the union.
 */
export async function pruneByPerson(tx: Tx, linkId: string, people: readonly string[]): Promise<void> {
  const rows = await tx.$queryRaw<{ fileIds: unknown; hearts: string[]; heartsBy: unknown }[]>`SELECT "fileIds", hearts, "heartsBy" FROM reveal_access WHERE "linkId" = ${linkId}::uuid FOR UPDATE`;
  const r = rows[0];
  if (!r) return;
  const old = heartsByOf(r.heartsBy);
  if (!people.length) {
    if (Object.keys(old).length) await tx.$executeRaw`UPDATE reveal_access SET "heartsBy" = '{}'::jsonb WHERE "linkId" = ${linkId}::uuid`;
    return;
  }
  const stay = new Set(idsOf(r.fileIds).map((x) => x.toLowerCase()));
  const next: Record<string, string[]> = {};
  for (const name of people) {
    const was = Object.keys(old).find((k) => k.toLowerCase() === name.toLowerCase());
    next[name] = was ? old[was].filter((f) => stay.has(f)) : [];
  }
  if (!Object.keys(old).length) {
    await tx.$executeRaw`UPDATE reveal_access SET "heartsBy" = ${JSON.stringify(next)}::jsonb WHERE "linkId" = ${linkId}::uuid`;
    return;
  }
  await tx.$executeRaw`UPDATE reveal_access SET "heartsBy" = ${JSON.stringify(next)}::jsonb, hearts = ${unionOf(next)}::text[]::uuid[] WHERE "linkId" = ${linkId}::uuid`;
}

/** IC2: a file that is removed takes its heart with it, at every link that holds it (every person's too); what the business reads follows in the same transaction. */
export async function dropFileHearts(tx: Tx, fileId: string): Promise<void> {
  const links = await tx.$queryRaw<{ linkId: string; heartsBy: unknown }[]>`
    UPDATE reveal_access SET hearts = array_remove(hearts, ${fileId}::uuid) WHERE ${fileId}::uuid = ANY(hearts) RETURNING "linkId"::text AS "linkId", "heartsBy"`;
  for (const l of links) {
    const by = heartsByOf(l.heartsBy);
    if (Object.values(by).some((f) => f.includes(fileId.toLowerCase()))) {
      for (const k of Object.keys(by)) by[k] = by[k].filter((f) => f !== fileId.toLowerCase());
      await tx.$executeRaw`UPDATE reveal_access SET "heartsBy" = ${JSON.stringify(by)}::jsonb WHERE "linkId" = ${l.linkId}::uuid`;
    }
    await syncHearts(tx, l.linkId);
  }
}
