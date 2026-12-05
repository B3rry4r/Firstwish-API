import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Problem } from "./ai-call";
import { RECIPES } from "./studio-recipes";
import { fits } from "./submission-checks";
import {
  ADDED_KINDS, ADDED_REQUIRED, ANIMATE_FIELDS, CHANGE_FIELDS, FIXED_SCENES, isObj, LAYOUT_BOARDS, LAYOUT_FITS, LAYOUT_MODES, LIST_WORDS, MOVE_AMOUNT, MOVE_KINDS, OPS, SCENE_PART_KEYS,
  SCENE_TEMPOS, SCENE_TEXTURES, THEME_COLOURS, THEME_SETTINGS, type FieldSpec, type Obj,
} from "./studio-doc";

/**
 * ST1 (SA1a, SA1b): what the Studio AI is told and the shape it must answer in, both built from the code's own lists
 * (the scene sets of the catalogue, the chapters' kinds, the lists in studio-doc), so neither can drift from what the server accepts.
 */

/** A scene set as the instruction describes it (a Template row). */
export interface SceneSetInfo {
  base: string;
  name: string;
  line: string;
  dimension: string;
  orientation: string;
  pace: string;
  kinds: string[];
  /** ST6: per kind, the occasions the set is made for (a kind with no entry: every occasion of it), from the catalogue's Style row of the same slug. */
  occasions?: Record<string, string[]>;
  mood: string[];
}

/** What the builders need from the catalogue. */
export interface Catalogue {
  sets: SceneSetInfo[];
  /** The chapters' kinds (letter, reasons, ...). */
  chapters: string[];
  /** The ids an `add` op may name: the web's own bank (prisma/seed-data/StudioBank.json, exported from components/app/studio/bank.ts). */
  bank: BankEntry[];
}

export interface BankEntry {
  id: string;
  name: string;
  section: string;
}

/** The bank's ids as the seed export holds them (read when the first request is built; a missing file is a loud failure, never an empty list). */
let bankCache: BankEntry[] | null = null;
export function bankEntries(): BankEntry[] {
  if (!bankCache) {
    const file = JSON.parse(readFileSync(join(__dirname, "../../../prisma/seed-data/StudioBank.json"), "utf8")) as { items: BankEntry[] };
    if (!Array.isArray(file.items) || !file.items.length) throw new Error("prisma/seed-data/StudioBank.json holds no bank entries");
    bankCache = file.items;
  }
  return bankCache;
}

export const BLANK_SET = "blank";
export const TOOL_NAME = "answer_style";
export const TOOL_DESCRIPTION = "Give the Firstwish Studio style (or the change to it) and a short plain note of what you did.";

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** The occasions a Style row names, as a plain map of kind to slugs (anything else is dropped). */
const occasionsMap = (v: unknown): Record<string, string[]> | undefined => {
  if (!isObj(v)) return undefined;
  const out: Record<string, string[]> = {};
  for (const [k, l] of Object.entries(v)) if (Array.isArray(l)) out[k] = l.filter((x): x is string => typeof x === "string");
  return Object.keys(out).length ? out : undefined;
};

/**
 * The Template rows as scene set infos (a row without a base is not a scene set). ST6: `styles` are the catalogue's Style rows; the one
 * whose slug is a set's base says which occasions the set is made for (and its kinds when the Template row holds none).
 */
export function setsOf(
  rows: { base: string | null; name: string | null; line: string | null; dimension: string | null; orientation: string | null; pace: string | null; kinds: unknown; mood: unknown }[],
  styles: { slug: string | null; kinds: unknown; occasions: unknown }[] = [],
): SceneSetInfo[] {
  const out: SceneSetInfo[] = [];
  for (const r of rows) {
    if (!r.base || out.some((s) => s.base === r.base)) continue;
    const st = styles.find((x) => x.slug === r.base);
    const kinds = strings(r.kinds).length ? strings(r.kinds) : strings(st?.kinds);
    out.push({ base: r.base, name: r.name ?? r.base, line: r.line ?? "", dimension: r.dimension ?? "flat", orientation: r.orientation ?? "portrait", pace: r.pace ?? "scroll", kinds, occasions: occasionsMap(st?.occasions), mood: strings(r.mood) });
  }
  return out.sort((a, b) => a.base.localeCompare(b.base));
}

/** Whether a scene set fits a kind, and an occasion of it (the same rule as the web's `fits` and the submission checks). */
export const setFits = (s: SceneSetInfo, kind: string, occasion?: string): boolean => fits({ slug: s.base, dimension: s.dimension, kinds: s.kinds, occasions: s.occasions ?? null }, kind, occasion);

/** What a set is for, as the instruction says it: each kind with its occasions (the slugs of RECIPES), or "every occasion". */
const fitsSays = (s: SceneSetInfo): string =>
  s.kinds.map((k) => {
    const only = s.occasions?.[k];
    const all = (RECIPES[k] ?? []).map((r) => r[0]);
    const list = only?.length ? only.filter((o) => all.includes(o)) : [];
    return list.length ? `${k} (${list.join(", ")})` : `${k} (every occasion)`;
  }).join("; ");

/** The chapter kinds from the chapter table's `type` (a JSON string). */
export const chaptersOf = (rows: { type: unknown }[]): string[] => [...new Set(rows.map((r) => r.type).filter((t): t is string => typeof t === "string" && t !== ""))].sort();

export const sceneIds = (cat: Catalogue): string[] => [...FIXED_SCENES, ...cat.chapters.filter((c) => !FIXED_SCENES.includes(c))];

const oneSet = (s: SceneSetInfo): string =>
  `- ${s.base}: ${s.name}. ${s.line}${s.line.endsWith(".") ? "" : "."} ${s.dimension}, best in ${s.orientation}, ${s.pace}.${s.kinds.length ? ` Fits only: ${fitsSays(s)}.` : ""}${s.mood.length ? ` Mood: ${s.mood.join(", ")}.` : ""}`;

/** A field as the instruction states it: its name and what it takes. */
const fieldSays = (k: string, f: FieldSpec): string =>
  f.t === "number" ? `${k} ${f.min} to ${f.max}` : f.t === "enum" ? `${k} ${f.of.join(" | ")}` : f.t === "string" ? `${k} text up to ${f.max} characters` : `${k} true or false`;
const fieldsSay = (fields: Readonly<Record<string, FieldSpec>>): string => Object.entries(fields).map(([k, f]) => fieldSays(k, f)).join("; ");
const moveSays = (): string => Object.entries(MOVE_KINDS).map(([k, kinds]) => `${k}: {kind: ${kinds.join(" | ")}, amount: ${MOVE_AMOUNT.t === "number" ? `${MOVE_AMOUNT.min} to ${MOVE_AMOUNT.max}` : ""}}`).join("; ");

/** The bank ids an `add` op may name, by section. */
const bankSays = (cat: Catalogue): string => {
  const by = new Map<string, string[]>();
  for (const b of cat.bank) by.set(b.section, [...(by.get(b.section) ?? []), b.id]);
  return [...by].map(([sec, ids]) => `${sec}: ${ids.join(", ")}`).join(". ");
};

/** The one instruction, for a draft and a change alike. */
export function buildInstruction(cat: Catalogue): string {
  const first = cat.sets[0]?.base ?? BLANK_SET;
  const hex = "#rrggbb";
  const ids = sceneIds(cat).join(", ");
  const example1 = { said: ["I started from a warm scene set and tinted it gold.", "The words stay easy to read."], base: first, theme: { accent: "#c8693a", soft: "#e3a37c" }, ops: [] };
  const example2 = {
    said: ["I made the cover a free board with a soft gold glow and a heart."],
    scenes: {
      cover: {
        tempo: "calm", layout: { mode: "free", board: "portrait", fit: "cover" },
        added: [{ id: "a1", kind: "shape", what: "heart", name: "Heart", x: 50, y: 30, w: 20, colour: "accent" }],
      },
    },
    ops: [{ op: "look", theme: { ink: "#2b2119" }, scene: "cover" }, { op: "add", scene: "cover", bank: "text-heading", at: { x: 50, y: 60 } }],
  };
  return [
    "You help a creator make a Firstwish Studio style. A Firstwish wish is a short, scene by scene film or page made from a person's own photos and words; a Studio style is the look and the way it moves.",
    "A style is a design document: a base (the scene set it starts from), a theme (colours), scenes (changes to single scenes), made (who it is for), tags, and a list of ops (named changes).",
    "You answer ONLY by calling the tool " + TOOL_NAME + ". Never write text outside the tool. Never invent a photo, a person's words or a sound; you have only the style and the creator's own words.",
    "",
    "SCENE SETS. `base` must be one of these slugs, or \"" + BLANK_SET + "\" for a style made from nothing. Pick the one whose mood and pace fit the ask AND whose \"Fits only\" list holds the kind and the occasion of the brief (for a birthday, a set that lists birthday; a set that lacks the occasion cannot show the wish's words, so it is refused). `made` must name only kinds and occasions the chosen set fits. A name that is not in this list is refused:",
    ...cat.sets.map(oneSet),
    "",
    "THEME. Six colours, each as " + hex + " (six hex digits): " + THEME_COLOURS.join(", ") + ". ground is the background, ground2 a second background, ink the words, muted the quiet words, accent the highlight, soft a gentler accent. Settings: " +
      fieldsSay(THEME_SETTINGS) + ". Keep words readable: ink on ground must be strongly different in lightness (dark on light, or light on dark).",
    "SCENES. Keys of `scenes` are scene ids: " + ids + ". Not every wish has every chapter. A scene may hold only these parts: " + SCENE_PART_KEYS.join(", ") + ".",
    `- tempo: ${SCENE_TEMPOS.join(" | ")}. texture: ${SCENE_TEXTURES.join(" | ")}. ground: a ${hex} colour for that scene. look: a theme object for that scene alone.`,
    `- layout: {mode: ${LAYOUT_MODES.join(" | ")}, board: ${LAYOUT_BOARDS.join(" | ")}, fit: ${LAYOUT_FITS.join(" | ")}}. Any other word is refused (for example "stack" is not a mode).`,
    `- added: up to ${MAX_ADDED} things placed on the scene. Each MUST carry ${ADDED_REQUIRED.join(", ")}: id (your own short unique text), kind (${ADDED_KINDS.join(" | ")}), what (the thing, such as heart, circle, text), name, and x, y, w as numbers (the thing's centre and its width, in percent of the scene, 0 to 100). A thing without a numeric x, y and w is not shown, so it is refused. Other fields it may carry: ${fieldsSay(CHANGE_FIELDS)}.`,
    "- A texture (grain, paper, linen, specks) is drawn over the ground and darkens a light one, so a pale ground turns grey-beige: leave texture out unless the ask names a feel such as paper or grain. A photo you add (kind photo) takes the wish's own photo: never give it a file, a link or a name of one.",
    "MADE and TAGS. made: {kinds: the kinds of wish it suits, occasions: {kind: [occasion, ...]}, best: portrait | landscape | either}. A kind is only one of: " + Object.keys(RECIPES).join(", ") + ". An occasion is only a slug of that kind: " + Object.entries(RECIPES).map(([k, o]) => `${k}: ${o.map((r) => r[0]).join(", ")}`).join("; ") + ". A free word such as \"birthday\" or \"60th birthday\" in kinds is refused. tags: {mood: [words], palette: a word, family: a scene set slug}. " +
      `Lists hold at most ${LIST_WORDS.items} words of at most ${LIST_WORDS.length} characters each.`,
    "OPS. A list (up to 50) of named changes, each an object with `op`:",
    ...Object.entries(OPS).map(([k, o]) => `- ${k} (needs ${o.needs.join(", ")}): ${o.says}.`),
    "- add: `bank` is one of these ready-made ids, never another word. " + bankSays(cat) + ". `at` is {x, y} (0 to 100); `with` may carry any field of an added thing.",
    `- change: \`set\` holds only these fields of the thing named by \`id\`: ${fieldsSay(CHANGE_FIELDS)}.`,
    `- animate: \`layer\` is a layer key such as a scene's part or an added thing's id; \`set\` holds only: ${fieldsSay(ANIMATE_FIELDS)}; ${moveSays()}.`,
    "",
    "CHANGE REQUESTS. The request names the scene and its real layers in `target.layers`: each has an id, a kind and a name; `title: true` marks the scene's title (the big words, which is what \"the title\" means); `added: true` marks a thing put on the scene by a creator or an earlier answer (a small name or caption is not the title). `target.look` holds the colours drawn now. To change a layer of the scene set itself (no `added`), use an animate op with `layer` = its id and `set` {size: percent of its own size, opacity, hidden}; to change an added thing use a change op with its `id`. To make a scene darker or lighter, send a look op for that scene with ground AND ink together. After your change every text on a scene must keep a contrast of at least 3 to 1 with its ground; an answer that breaks it is refused, naming the layer. On a scene with a photo, text on the ground (off the photo, or where it fades) must meet 3 to 1 at 24 px and up and 4.5 to 1 below; only text on the photo is left out. This holds for every colour the scene set draws words in (its ink, quiet words, accent and soft colour: a kicker or a date in a light gold on a cream ground is refused), with no photo, with the set's own photo and with an added photo. \"Darker\" means darken the photo's overlay and keep every text readable.",
    "HOW TO ANSWER. `said` is one to three short plain sentences saying what you did (plain words, no markup, no < or >). For a full draft, choose a base, a theme that carries the mood, and the scenes and made/tags that fit; do not leave a draft as an empty answer. For a change, answer only what changes and keep every other part as it is. If the ask cannot be done with these lists, say so in `said` and change nothing; never use a name outside the lists.",
    "EXAMPLES of a good answer (the tool input):",
    JSON.stringify(example1),
    JSON.stringify(example2),
  ].join("\n");
}

const HEX = "^#[0-9a-fA-F]{6}$";
const MAX_ADDED = 10;

/** A field's JSON schema. */
const fieldSchema = (f: FieldSpec): Obj => (f.t === "number" ? { type: "number", minimum: f.min, maximum: f.max } : f.t === "enum" ? { type: "string", enum: [...f.of] } : f.t === "string" ? { type: "string", maxLength: f.max } : { type: "boolean" });
const fieldsSchema = (fields: Readonly<Record<string, FieldSpec>>): Obj => Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, fieldSchema(f)]));
const ref = (name: string): Obj => ({ $ref: `#/$defs/${name}` });
const LIST = { type: "array", maxItems: LIST_WORDS.items, items: { type: "string", maxLength: LIST_WORDS.length } };

/**
 * The JSON schema of the tool's input, from the same lists as the instruction. Each shape is defined ONCE under $defs and referenced
 * (the scene shape is not repeated for every scene id), so the schema stays small however many scene ids there are.
 */
export function buildSchema(cat: Catalogue): Obj {
  const ids = sceneIds(cat);
  const moves = Object.fromEntries(Object.entries(MOVE_KINDS).map(([k, kinds]) => [k, { type: "object", properties: { kind: { type: "string", enum: [...kinds] }, amount: fieldSchema(MOVE_AMOUNT) }, required: ["kind"] }]));
  return {
    type: "object",
    additionalProperties: false,
    required: ["said"],
    $defs: {
      theme: {
        type: "object",
        additionalProperties: false,
        properties: { ...Object.fromEntries(THEME_COLOURS.map((k) => [k, { type: "string", pattern: HEX }])), ...fieldsSchema(THEME_SETTINGS) },
      },
      added: {
        type: "object",
        properties: { id: { type: "string", maxLength: 40 }, kind: { type: "string", enum: [...ADDED_KINDS] }, what: { type: "string", maxLength: 40 }, ...fieldsSchema(CHANGE_FIELDS) },
        required: [...ADDED_REQUIRED],
      },
      scene: {
        type: "object",
        properties: {
          tempo: { type: "string", enum: [...SCENE_TEMPOS] },
          texture: { type: "string", enum: [...SCENE_TEXTURES] },
          ground: { type: "string", pattern: HEX },
          look: ref("theme"),
          layout: {
            type: "object",
            properties: { mode: { type: "string", enum: [...LAYOUT_MODES] }, board: { type: "string", enum: [...LAYOUT_BOARDS] }, fit: { type: "string", enum: [...LAYOUT_FITS] } },
            required: ["mode"],
          },
          added: { type: "array", maxItems: MAX_ADDED, items: ref("added") },
        },
      },
      op: {
        type: "object",
        properties: {
          op: { type: "string", enum: Object.keys(OPS) },
          scene: { type: "string", maxLength: 40 },
          bank: { type: "string", enum: cat.bank.map((b) => b.id) },
          id: { type: "string", maxLength: 40 },
          layer: { type: "string", maxLength: 80 },
          at: { type: "object", properties: { x: { type: "number", minimum: 0, maximum: 100 }, y: { type: "number", minimum: 0, maximum: 100 } } },
          with: { type: "object", properties: fieldsSchema(CHANGE_FIELDS) },
          set: { type: "object", properties: { ...fieldsSchema(CHANGE_FIELDS), ...fieldsSchema(ANIMATE_FIELDS), ...moves } },
          to: { anyOf: [{ type: "string", enum: ["up", "down"] }, { type: "integer", minimum: 0, maximum: 100 }] },
          layout: { type: "object", properties: { mode: { type: "string", enum: [...LAYOUT_MODES] }, board: { type: "string", enum: [...LAYOUT_BOARDS] }, fit: { type: "string", enum: [...LAYOUT_FITS] } }, required: ["mode"] },
          theme: ref("theme"),
        },
        required: ["op"],
      },
    },
    properties: {
      said: { type: "array", minItems: 1, maxItems: 3, items: { type: "string", maxLength: 300 } },
      base: { type: "string", enum: [...cat.sets.map((s) => s.base), BLANK_SET] },
      theme: ref("theme"),
      scenes: { type: "object", additionalProperties: false, properties: Object.fromEntries(ids.map((id) => [id, ref("scene")])) },
      made: {
        type: "object",
        properties: {
          kinds: { type: "array", maxItems: LIST_WORDS.items, items: { type: "string", enum: Object.keys(RECIPES) } },
          occasions: { type: "object", propertyNames: { enum: Object.keys(RECIPES) }, additionalProperties: { type: "array", maxItems: LIST_WORDS.items, items: { type: "string", enum: [...new Set(Object.values(RECIPES).flatMap((o) => o.map((r) => r[0])))] } } },
          best: { type: "string", enum: ["portrait", "landscape", "either"] },
        },
      },
      tags: { type: "object", properties: { mood: LIST, palette: { type: "string", maxLength: LIST_WORDS.length }, family: { type: "string", maxLength: LIST_WORDS.length } } },
      ops: { type: "array", maxItems: 50, items: ref("op") },
    },
  };
}

/* ---------- the server's own check of what the schema also states ---------- */

const P = (code: string, hint?: string): Problem => ({ code, hint: hint ?? code });
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Why a value does not fit a field, as a short constant phrase (never the value), or null when it fits. */
export function fieldFault(f: FieldSpec, v: unknown): string | null {
  switch (f.t) {
    case "number": return !isNum(v) ? "must be a number" : v < f.min || v > f.max ? `must be ${f.min} to ${f.max}` : null;
    case "boolean": return typeof v === "boolean" ? null : "must be true or false";
    case "string": return typeof v !== "string" ? "must be text" : v.length > f.max ? `must be at most ${f.max} characters` : null;
    case "enum": return typeof v === "string" && f.of.includes(v) ? null : `must be ${f.of.join(" or ")}`;
  }
}

/** A path with a scene id only where the id is one the lists know: a made-up id (the model may echo a sentence there) is `<id>`, never kept. */
export const safePath = (path: string, cat: Catalogue): string => {
  const known = new Set(sceneIds(cat));
  return path.replace(/^(answer\.)?/, "").replace(/(^|\.)(scenes)\.([^.[\]]*)/g, (_m, dot: string, k: string, id: string) => `${dot}${k}.${known.has(id) ? id : "<id>"}`).replace(/[^A-Za-z0-9_.<>[\]-]/g, "?").slice(0, 80);
};

/** The fields of an object checked against a table. Unknown names are refused when `closed`. */
function fieldsProblems(o: unknown, table: Readonly<Record<string, FieldSpec>>, at: string, out: Problem[], closed: boolean): void {
  if (!isObj(o)) {
    out.push(P(`${at} not an object`));
    return;
  }
  for (const [k, v] of Object.entries(o)) {
    const f = table[k];
    if (!f) {
      if (closed) out.push(P(`${at}.<field> unknown`, `${at} holds a field that is not in the list. Use only the listed fields.`));
      continue;
    }
    const bad = fieldFault(f, v);
    if (bad) out.push(P(`${at}.${k} ${bad}`));
  }
}

function themeProblems(t: unknown, at: string, out: Problem[]): void {
  if (t === undefined || t === null) return;
  if (!isObj(t)) {
    out.push(P(`${at} not an object`));
    return;
  }
  const hex = new RegExp(HEX);
  for (const k of THEME_COLOURS) if (t[k] !== undefined && !(typeof t[k] === "string" && hex.test(t[k]))) out.push(P(`${at}.${k} must be a colour like #c8693a`));
  fieldsProblems(Object.fromEntries(Object.entries(t).filter(([k]) => k in THEME_SETTINGS)), THEME_SETTINGS, at, out, false);
}

function layoutProblems(l: unknown, at: string, out: Problem[]): void {
  if (!isObj(l)) return;
  if (!LAYOUT_MODES.includes(l.mode as string)) out.push(P(`${at}.mode must be ${LAYOUT_MODES.join(" or ")}`));
  if (l.board !== undefined && !LAYOUT_BOARDS.includes(l.board as string)) out.push(P(`${at}.board must be ${LAYOUT_BOARDS.join(" or ")}`));
  if (l.fit !== undefined && !LAYOUT_FITS.includes(l.fit as string)) out.push(P(`${at}.fit must be ${LAYOUT_FITS.join(" or ")}`));
}

/** A thing placed on a scene: what the web needs to play it (a numeric x, y and w, an id, a kind, what, a name), within the editor's ranges. */
function addedProblems(a: unknown, at: string, out: Problem[]): void {
  if (!isObj(a)) {
    out.push(P(`${at} not an object`));
    return;
  }
  for (const k of ADDED_REQUIRED) if (a[k] === undefined) out.push(P(`${at}.${k} missing`));
  for (const k of ["id", "what", "name"]) if (a[k] !== undefined && (typeof a[k] !== "string" || !(a[k]).trim() || (a[k]).length > 80)) out.push(P(`${at}.${k} must be short text`));
  fieldsProblems(Object.fromEntries(Object.entries(a).filter(([k]) => k in CHANGE_FIELDS)), CHANGE_FIELDS, at, out, false);
}

const wordsProblems = (v: unknown, at: string, out: Problem[]): void => {
  if (v === undefined) return;
  if (!Array.isArray(v) || v.length > LIST_WORDS.items || !v.every((x) => typeof x === "string" && x.length <= LIST_WORDS.length)) out.push(P(`${at} must be a list of at most ${LIST_WORDS.items} words of ${LIST_WORDS.length} characters`));
};

/** One op: its name, the fields it needs, and each field within the lists. */
function opProblems(o: unknown, i: number, cat: Catalogue, out: Problem[]): void {
  const at = `ops[${i}]`;
  const spec = isObj(o) && typeof o.op === "string" ? OPS[o.op] : undefined;
  if (!isObj(o) || !spec) {
    out.push(P(`${at}.op unknown`, `${at}.op must be one of ${Object.keys(OPS).join(", ")}.`));
    return;
  }
  for (const k of spec.needs) if (o[k] === undefined) out.push(P(`${at}.${k} missing`, `${at} (${o.op as string}) needs ${k}.`));
  const ids = sceneIds(cat);
  if (o.scene !== undefined && !(typeof o.scene === "string" && (ids.includes(o.scene) || !cat.chapters.length))) out.push(P(`${at}.scene unknown`, `${at}.scene must be one of ${ids.join(", ")}.`));
  for (const k of ["id", "layer"]) if (o[k] !== undefined && (typeof o[k] !== "string" || !(o[k]).trim() || (o[k]).length > 80)) out.push(P(`${at}.${k} must be short text`));
  if (o.op === "add") {
    if (o.bank !== undefined && !cat.bank.some((b) => b.id === o.bank)) out.push(P(`${at}.bank unknown`, `${at}.bank must be one of the listed bank ids.`));
    if (o.at !== undefined) fieldsProblems(o.at, { x: CHANGE_FIELDS.x, y: CHANGE_FIELDS.y }, `${at}.at`, out, true);
    if (o.with !== undefined) fieldsProblems(o.with, CHANGE_FIELDS, `${at}.with`, out, true);
  } else if (o.op === "change") {
    if (o.set !== undefined) fieldsProblems(o.set, CHANGE_FIELDS, `${at}.set`, out, true);
  } else if (o.op === "animate") {
    if (isObj(o.set)) {
      const plain = Object.fromEntries(Object.entries(o.set).filter(([k]) => !(k in MOVE_KINDS)));
      fieldsProblems(plain, ANIMATE_FIELDS, `${at}.set`, out, true);
      for (const [k, kinds] of Object.entries(MOVE_KINDS)) {
        const m = (o.set)[k];
        if (m === undefined) continue;
        if (!isObj(m) || !kinds.includes(m.kind as string)) out.push(P(`${at}.set.${k}.kind must be ${kinds.join(" or ")}`));
        else if (m.amount !== undefined && fieldFault(MOVE_AMOUNT, m.amount)) out.push(P(`${at}.set.${k}.amount ${fieldFault(MOVE_AMOUNT, m.amount) ?? ""}`));
      }
    } else if (o.set !== undefined) out.push(P(`${at}.set not an object`));
  } else if (o.op === "order") {
    if (o.to !== undefined && !(o.to === "up" || o.to === "down" || (Number.isInteger(o.to) && (o.to as number) >= 0 && (o.to as number) <= 100))) out.push(P(`${at}.to must be up, down or a place number`));
  } else if (o.op === "layout") layoutProblems(o.layout, `${at}.layout`, out);
  else if (o.op === "look") themeProblems(o.theme, `${at}.theme`, out);
}

/** The (kind, occasion) pairs an answer's `made` names: each listed occasion of a kind, or the bare kind when it lists none. Words outside RECIPES are left to the other checks. */
function madePairs(made: Obj): [string, string | undefined][] {
  const kinds = new Set<string>(Array.isArray(made.kinds) ? made.kinds.filter((k): k is string => typeof k === "string" && k in RECIPES) : []);
  const occ = isObj(made.occasions) ? made.occasions : {};
  for (const k of Object.keys(occ)) if (k in RECIPES) kinds.add(k);
  const out: [string, string | undefined][] = [];
  for (const k of kinds) {
    const slugs = (RECIPES[k] ?? []).map((r) => r[0]);
    const list = Array.isArray(occ[k]) ? (occ[k] as unknown[]).filter((o): o is string => typeof o === "string" && slugs.includes(o)) : [];
    if (list.length) for (const o of list) out.push([k, o]);
    else out.push([k, undefined]);
  }
  return out;
}

/**
 * The checks of the answer's lists the schema also states (the server never takes the schema's word). Each problem has a `code` (only
 * a field path and a fixed phrase: what is kept in the log and on the request row) and a `hint` (what the model is told on the retry).
 * Neither holds a value the model or the creator wrote: a path's scene id is `<id>` unless it is one of the lists' own.
 */
export function listProblems(v: Obj, cat: Catalogue): Problem[] {
  const out: Problem[] = [];
  if (typeof v.base === "string" && v.base.trim() !== BLANK_SET && !cat.sets.some((s) => s.base === (v.base as string).trim())) out.push(P("base unknown", `base "${v.base.slice(0, 40)}" is not a scene set. Use one of the listed slugs, or "${BLANK_SET}".`));
  if (typeof v.base === "string" && v.base.trim() !== BLANK_SET && isObj(v.made)) {
    const set = cat.sets.find((s) => s.base === (v.base as string).trim());
    const pairs = madePairs(v.made);
    if (set && pairs.length && !pairs.some(([k, o]) => setFits(set, k, o))) {
      const fitting = cat.sets.filter((s) => pairs.some(([k, o]) => setFits(s, k, o))).map((s) => s.base);
      out.push(P("base fits none of made", `The scene set "${set.base}" fits none of the kinds and occasions in made (${pairs.map(([k, o]) => (o ? `${k}/${o}` : k)).join(", ")}). Use a set whose Fits only list holds them${fitting.length ? `: ${fitting.slice(0, 12).join(", ")}` : ""}, or change made.`));
    }
  }
  themeProblems(v.theme, "theme", out);
  if (isObj(v.scenes)) {
    const ids = sceneIds(cat);
    for (const [id, sc] of Object.entries(v.scenes)) {
      const at = `scenes.${ids.includes(id) ? id : "<id>"}`;
      if (cat.chapters.length && !ids.includes(id)) out.push(P(`${at} unknown scene id`, `scenes."${id.slice(0, 40)}" is not a scene id. Use ${ids.join(", ")}.`));
      if (!isObj(sc)) continue;
      if (sc.tempo !== undefined && !SCENE_TEMPOS.includes(sc.tempo as string)) out.push(P(`${at}.tempo must be ${SCENE_TEMPOS.join(" or ")}`));
      if (sc.texture !== undefined && !SCENE_TEXTURES.includes(sc.texture as string)) out.push(P(`${at}.texture must be ${SCENE_TEXTURES.join(" or ")}`));
      if (sc.ground !== undefined && !(typeof sc.ground === "string" && new RegExp(HEX).test(sc.ground))) out.push(P(`${at}.ground must be a colour like #c8693a`));
      themeProblems(sc.look, `${at}.look`, out);
      if (Array.isArray(sc.added)) {
        if (sc.added.length > MAX_ADDED) out.push(P(`${at}.added at most ${MAX_ADDED} things`));
        sc.added.slice(0, MAX_ADDED).forEach((a, i) => addedProblems(a, `${at}.added[${i}]`, out));
      }
    }
  }
  if (isObj(v.made)) {
    wordsProblems(v.made.kinds, "made.kinds", out);
    if (Array.isArray(v.made.kinds) && v.made.kinds.some((k) => typeof k === "string" && !(k in RECIPES))) out.push(P("made.kinds unknown kind", `made.kinds may only hold these kinds: ${Object.keys(RECIPES).join(", ")}.`));
    if (isObj(v.made.occasions)) {
      for (const [k, l] of Object.entries(v.made.occasions)) {
        wordsProblems(l, "made.occasions", out);
        const slugs = (RECIPES[k] ?? []).map((r) => r[0]);
        if (!(k in RECIPES)) out.push(P("made.occasions unknown kind", `made.occasions is keyed by a kind: ${Object.keys(RECIPES).join(", ")}.`));
        else if (Array.isArray(l) && l.some((o) => typeof o === "string" && !slugs.includes(o))) out.push(P("made.occasions unknown occasion", `made.occasions.${k} may only hold: ${slugs.join(", ")}.`));
      }
    }
  }
  if (isObj(v.tags)) {
    wordsProblems(v.tags.mood, "tags.mood", out);
    for (const k of ["palette", "family"]) if (v.tags[k] !== undefined && (typeof v.tags[k] !== "string" || (v.tags[k]).length > LIST_WORDS.length)) out.push(P(`tags.${k} must be at most ${LIST_WORDS.length} characters`));
  }
  if (Array.isArray(v.ops)) v.ops.forEach((o, i) => opProblems(o, i, cat, out));
  return out;
}
