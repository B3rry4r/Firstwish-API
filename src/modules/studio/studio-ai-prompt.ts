import { isObj, type Obj, ADDED_KINDS, FIXED_SCENES, LAYOUT_BOARDS, LAYOUT_FITS, LAYOUT_MODES, OPS, SCENE_PART_KEYS, SCENE_TEMPOS, SCENE_TEXTURES, THEME_COLOURS, THEME_SETTINGS } from "./studio-doc";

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
  mood: string[];
}

/** What the builders need from the catalogue. */
export interface Catalogue {
  sets: SceneSetInfo[];
  /** The chapters' kinds (letter, reasons, ...). */
  chapters: string[];
}

export const BLANK_SET = "blank";
export const TOOL_NAME = "answer_style";
export const TOOL_DESCRIPTION = "Give the Firstwish Studio style (or the change to it) and a short plain note of what you did.";

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** The Template rows as scene set infos (a row without a base is not a scene set). */
export function setsOf(rows: { base: string | null; name: string | null; line: string | null; dimension: string | null; orientation: string | null; pace: string | null; kinds: unknown; mood: unknown }[]): SceneSetInfo[] {
  const out: SceneSetInfo[] = [];
  for (const r of rows) {
    if (!r.base || out.some((s) => s.base === r.base)) continue;
    out.push({ base: r.base, name: r.name ?? r.base, line: r.line ?? "", dimension: r.dimension ?? "flat", orientation: r.orientation ?? "portrait", pace: r.pace ?? "scroll", kinds: strings(r.kinds), mood: strings(r.mood) });
  }
  return out.sort((a, b) => a.base.localeCompare(b.base));
}

/** The chapter kinds from the chapter table's `type` (a JSON string). */
export const chaptersOf = (rows: { type: unknown }[]): string[] => [...new Set(rows.map((r) => r.type).filter((t): t is string => typeof t === "string" && t !== ""))].sort();

export const sceneIds = (cat: Catalogue): string[] => [...FIXED_SCENES, ...cat.chapters.filter((c) => !FIXED_SCENES.includes(c))];

const oneSet = (s: SceneSetInfo): string =>
  `- ${s.base}: ${s.name}. ${s.line}${s.line.endsWith(".") ? "" : "."} ${s.dimension}, best in ${s.orientation}, ${s.pace}.${s.kinds.length ? ` For ${s.kinds.join(", ")}.` : ""}${s.mood.length ? ` Mood: ${s.mood.join(", ")}.` : ""}`;

/** The one instruction, for a draft and a change alike. */
export function buildInstruction(cat: Catalogue): string {
  const first = cat.sets[0]?.base ?? BLANK_SET;
  const hex = "#rrggbb";
  const ids = sceneIds(cat).join(", ");
  const example1 = { said: ["I started from a warm scene set and tinted it gold.", "The words stay easy to read."], base: first, theme: { accent: "#c8693a", soft: "#e3a37c" }, ops: [] };
  const example2 = {
    said: ["I made the cover a free board with a soft gold glow."],
    scenes: { cover: { tempo: "calm", texture: "grain", layout: { mode: "free", board: "portrait", fit: "cover" } } },
    ops: [{ op: "look", theme: { ink: "#2b2119" }, scene: "cover" }],
  };
  return [
    "You help a creator make a Firstwish Studio style. A Firstwish wish is a short, scene by scene film or page made from a person's own photos and words; a Studio style is the look and the way it moves.",
    "A style is a design document: a base (the scene set it starts from), a theme (colours), scenes (changes to single scenes), made (who it is for), tags, and a list of ops (named changes).",
    "You answer ONLY by calling the tool " + TOOL_NAME + ". Never write text outside the tool. Never invent a photo, a person's words or a sound; you have only the style and the creator's own words.",
    "",
    "SCENE SETS. `base` must be one of these slugs, or \"" + BLANK_SET + "\" for a style made from nothing. Pick the one whose mood, kinds and pace fit the ask; a name that is not in this list is refused:",
    ...cat.sets.map(oneSet),
    "",
    "THEME. Six colours, each as " + hex + " (six hex digits): " + THEME_COLOURS.join(", ") + ". ground is the background, ground2 a second background, ink the words, muted the quiet words, accent the highlight, soft a gentler accent. Settings: " +
      Object.entries(THEME_SETTINGS).map(([k, t]) => `${k} (${t})`).join(", ") + ". Keep words readable: ink on ground must be strongly different in lightness (dark on light, or light on dark).",
    "SCENES. Keys of `scenes` are scene ids: " + ids + ". Not every wish has every chapter. A scene may hold only these parts: " + SCENE_PART_KEYS.join(", ") + ".",
    `- tempo: ${SCENE_TEMPOS.join(" | ")}. texture: ${SCENE_TEXTURES.join(" | ")}. ground: a ${hex} colour for that scene. look: a theme object for that scene alone.`,
    `- layout: {mode: ${LAYOUT_MODES.join(" | ")}, board: ${LAYOUT_BOARDS.join(" | ")}, fit: ${LAYOUT_FITS.join(" | ")}}. Any other word is refused (for example "stack" is not a mode).`,
    `- added: a list of things placed on the scene, each with kind: ${ADDED_KINDS.join(" | ")}.`,
    "MADE and TAGS. made: {kinds: the kinds of wish it suits, occasions: {kind: [occasion, ...]}, best: portrait | landscape | either}. tags: {mood: [words], palette: a word, family: a scene set slug}.",
    "OPS. A list (up to 50) of named changes, each an object with `op`:",
    ...Object.entries(OPS).map(([k, o]) => `- ${k} (needs ${o.needs.join(", ")}): ${o.says}.`),
    "",
    "HOW TO ANSWER. `said` is one to three short plain sentences saying what you did (plain words, no markup, no < or >). For a full draft, choose a base, a theme that carries the mood, and the scenes and made/tags that fit; do not leave a draft as an empty answer. For a change, answer only what changes and keep every other part as it is. If the ask cannot be done with these lists, say so in `said` and change nothing; never use a name outside the lists.",
    "EXAMPLES of a good answer (the tool input):",
    JSON.stringify(example1),
    JSON.stringify(example2),
  ].join("\n");
}

const HEX = "^#[0-9a-fA-F]{6}$";
const themeSchema = (): Obj => ({
  type: "object",
  additionalProperties: false,
  properties: {
    ...Object.fromEntries(THEME_COLOURS.map((k) => [k, { type: "string", pattern: HEX }])),
    ...Object.fromEntries(Object.entries(THEME_SETTINGS).map(([k, t]) => [k, { type: t }])),
  },
});

/** The JSON schema of the tool's input, from the same lists as the instruction. */
export function buildSchema(cat: Catalogue): Obj {
  const sceneSchema = {
    type: "object",
    properties: {
      tempo: { type: "string", enum: [...SCENE_TEMPOS] },
      texture: { type: "string", enum: [...SCENE_TEXTURES] },
      ground: { type: "string", pattern: HEX },
      look: themeSchema(),
      layout: {
        type: "object",
        properties: { mode: { type: "string", enum: [...LAYOUT_MODES] }, board: { type: "string", enum: [...LAYOUT_BOARDS] }, fit: { type: "string", enum: [...LAYOUT_FITS] } },
        required: ["mode"],
      },
      added: { type: "array", maxItems: 10, items: { type: "object", properties: { kind: { type: "string", enum: [...ADDED_KINDS] } }, required: ["kind"] } },
    },
  };
  const ids = sceneIds(cat);
  return {
    type: "object",
    additionalProperties: false,
    required: ["said"],
    properties: {
      said: { type: "array", minItems: 1, maxItems: 3, items: { type: "string", maxLength: 300 } },
      base: { type: "string", enum: [...cat.sets.map((s) => s.base), BLANK_SET] },
      theme: themeSchema(),
      scenes: { type: "object", additionalProperties: false, properties: Object.fromEntries(ids.map((id) => [id, sceneSchema])) },
      made: {
        type: "object",
        properties: {
          kinds: { type: "array", items: { type: "string" } },
          occasions: { type: "object", additionalProperties: { type: "array", items: { type: "string" } } },
          best: { type: "string", enum: ["portrait", "landscape", "either"] },
        },
      },
      tags: { type: "object", properties: { mood: { type: "array", items: { type: "string" } }, palette: { type: "string" }, family: { type: "string" } } },
      ops: {
        type: "array",
        maxItems: 50,
        items: { type: "object", properties: { op: { type: "string", enum: Object.keys(OPS) } }, required: ["op"] },
      },
    },
  };
}

/** The checks of the answer's lists the schema also states (the server never takes the schema's word). Answers the problems, in words. */
export function listProblems(v: Obj, cat: Catalogue): string[] {
  const out: string[] = [];
  const hex = new RegExp(HEX);
  const theme = (t: unknown, at: string) => {
    if (!isObj(t)) return;
    for (const k of THEME_COLOURS) if (t[k] !== undefined && !(typeof t[k] === "string" && hex.test(t[k]))) out.push(`${at}.${k} must be a colour like #c8693a.`);
  };
  if (typeof v.base === "string" && v.base.trim() !== BLANK_SET && !cat.sets.some((s) => s.base === (v.base as string).trim())) out.push(`base "${String(v.base).slice(0, 40)}" is not a scene set. Use one of the listed slugs, or "${BLANK_SET}".`);
  theme(v.theme, "theme");
  if (isObj(v.scenes)) {
    const ids = sceneIds(cat);
    for (const [id, sc] of Object.entries(v.scenes)) {
      if (cat.chapters.length && !ids.includes(id)) out.push(`scenes.${id}: "${id.slice(0, 40)}" is not a scene id. Use ${ids.join(", ")}.`);
      if (!isObj(sc)) continue;
      if (sc.tempo !== undefined && !SCENE_TEMPOS.includes(sc.tempo as string)) out.push(`scenes.${id}.tempo must be ${SCENE_TEMPOS.join(" or ")}.`);
      if (sc.texture !== undefined && !SCENE_TEXTURES.includes(sc.texture as string)) out.push(`scenes.${id}.texture must be ${SCENE_TEXTURES.join(" or ")}.`);
      if (sc.ground !== undefined && !(typeof sc.ground === "string" && hex.test(sc.ground))) out.push(`scenes.${id}.ground must be a colour like #c8693a.`);
      theme(sc.look, `scenes.${id}.look`);
    }
  }
  if (Array.isArray(v.ops)) {
    v.ops.forEach((o, i) => {
      const spec = isObj(o) && typeof o.op === "string" ? OPS[o.op] : undefined;
      if (!spec) out.push(`ops[${i}].op must be one of ${Object.keys(OPS).join(", ")}.`);
      else for (const k of spec.needs) if ((o as Obj)[k] === undefined) out.push(`ops[${i}] (${(o as Obj).op as string}) needs ${k}.`);
    });
  }
  return out;
}
