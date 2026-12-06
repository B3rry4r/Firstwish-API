/* Can the words be read? ONE measure, and the same place fixes it, so the editor, the Fix and the server's check can never disagree.

   THIS FILE IS COPIED, BYTE FOR BYTE, to the API (src/modules/studio/studio-read.ts). It imports nothing. A spec on each side
   runs the same documents through it and asserts the same answers (the API's studio-read-parity spec). Change both or neither.

   What the words sit on is what the canvas really draws: the scene's own colour, else the "every scene" one; a gradient (its
   stops); a picture of the creator's (its 3 by 3 cells of colour, recorded in the document on the art item when the picture is
   placed: `art[].cells`); a backing the creator (or Fix) put behind the words; and the scene's own look over the style's. The
   words' colour is the scene's own ink when the scene has a look of its own, else the style's. A picture with no recorded cells is
   "unknown": it is neither passed nor failed, and `unmeasured` names it so the check can warn in plain words. */

export const READABLE = 4.5;                     // words, WCAG AA
export const QUIET = 3;                          // quiet words: labels, dates, set large or spaced (WCAG AA, large)
export const ALL = "*";                          // the key, among scenes, for what holds on every scene
export const BLANK = "blank";

type Rec = Record<string, unknown>;
export type Pics = Record<string, string[]>;      // art id -> the colours of a grid over the picture (an override; the document's own cells are used otherwise)
export type Backing = { colour: string; opacity: number };   // a soft panel behind a text block: one of the look's colours or its own, 0 to 1
export type ReadLayer = { colour?: string; backing?: Backing };
export type ReadScene = { ground?: string; grad?: { stops: string[] }; backdrop?: string; look?: object; layers?: Record<string, ReadLayer> };
export type ReadArt = { id: string; kind?: string; cells?: string[] };
export type ReadStyle = { base?: string; seen?: object; theme?: object; scenes?: Record<string, ReadScene>; art?: ReadArt[] };

export type Back = { kind: "colour" | "gradient" | "picture" | "unknown"; samples: string[] };
export type Reading = {
  id: string; what: "ink" | "muted" | "layer"; name: string; scene: string | undefined; layer?: string;
  ink: string; back: Back; ratio: number; need: number; unknown?: boolean;
};
export type Outcome<T> = { st: T; say: string; fixed: number; stuck: string[]; action?: "backing" };

/* ---------- colour arithmetic: any CSS colour, rgb() too; what cannot be read is black ---------- */
export const rgb = (c: string): [number, number, number] => {
  const s = String(c).trim();
  const fn = s.match(/rgba?\(([^)]+)\)/i);
  if (fn) { const [r, g, b] = fn[1].split(/[\s,/]+/).map(Number); return [r || 0, g || 0, b || 0]; }
  let h = s.replace("#", "");
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isNaN(n) ? [0, 0, 0] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const hx = (c: number[]): string => "#" + c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
export const toHex = (c?: string): string => (c ? hx(rgb(c)) : "#000000");
export const mix = (a: string, b: string, k: number): string => { const x = rgb(a), y = rgb(b); return hx(x.map((v, i) => v * (1 - k) + y[i] * k)); };
export const lum = (c: string): number => { const [r, g, b] = rgb(c).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string): number => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const isHex = (v: string): boolean => /^#[0-9a-f]{6}$/i.test(v);

/* ---------- the look: the base's own colours, the canvas's reading of it, the creator's theme over them ---------- */
type Look = Record<string, string>;
const HOUSE: Record<string, Look> = {
  noir: { ground: "#0d0a09", ground2: "#22160f", ink: "#f1e7dc", muted: "#a8968a", accent: "#c8693a", soft: "#e3a37c" },
  letter: { ground: "#efe5d3", ground2: "#f8f1e3", ink: "#2b2119", muted: "#7a6a5c", accent: "#8b1e2d", soft: "#8b1e2d" },
  golden: { ground: "#f6c9a2", ground2: "#ffe3c2", ink: "#3a1733", muted: "#7d4f55", accent: "#c4532f", soft: "#b0432b" },
  grace: { ground: "#f6f3ea", ground2: "#fffdf6", ink: "#2c2a25", muted: "#77736a", accent: "#a17f2a", soft: "#8a6d1f" },
  pidgin: { ground: "#ffd400", ground2: "#ffe24d", ink: "#111111", muted: "#4a4320", accent: "#111111", soft: "#111111" },
  owambe: { ground: "#0a2c23", ground2: "#124236", ink: "#f8ecc8", muted: "#a9b59c", accent: "#f1c75b", soft: "#f1c75b" },
  cinema: { ground: "#000000", ground2: "#141414", ink: "#f5f5f5", muted: "#9a9a9a", accent: "#ff4b63", soft: "#ff4b63" },
  reel: { ground: "#050404", ground2: "#15110e", ink: "#f5eee6", muted: "#a59a8f", accent: "#c8693a", soft: "#e8b48f" },
  status: { ground: "#0d0a09", ground2: "#12241b", ink: "#f4ece2", muted: "#a89f95", accent: "#c8693a", soft: "#f0b58c" },
  gallery: { ground: "#f7f2ea", ground2: "#171310", ink: "#231b15", muted: "#74685d", accent: "#9a5a33", soft: "#e7b48c" },
  blank: { ground: "#f4eee4", ground2: "#ebe2d4", ink: "#221c17", muted: "#6b5f55", accent: "#a5462a", soft: "#c98a6c" },
};
/* the colours of the house scene sets, for a test that the web's own table and this one agree */
export const HOUSE_COLOURS = HOUSE;
const strings = (v: unknown): Look => { const out: Look = {}; if (v && typeof v === "object") for (const [k, x] of Object.entries(v as Rec)) if (typeof x === "string" && x) out[k] = x; return out; };
export const lookOf = (st: { base?: string; seen?: object; theme?: object }): Look => ({ ...(HOUSE[st.base ?? ""] ?? HOUSE.noir), ...(st.base === BLANK ? {} : strings(st.seen)), ...strings(st.theme) });
/* a colour an element takes: one of the look's, or its own */
export const colourOf = (look: Look, c?: string): string | undefined => (!c ? undefined : isHex(c) ? c : look[c]);

/* ---------- the marked parts ---------- */
const LAYER_NAMES: Record<string, string> = { title: "Title", words: "Words", eyebrow: "Label", photo: "Photo", ground: "Background", action: "Ending" };
const WORD_SORT = new Set(["title", "words", "eyebrow"]);
export type Mark = { word: string; n: number | "*" };
export function parseMark(key: string): Mark | null {
  const i = key.lastIndexOf("#");
  if (i < 0) return key in LAYER_NAMES ? { word: key, n: "*" } : null;
  const n = key.slice(i + 1);
  return { word: key.slice(0, i), n: n === "*" ? "*" : Math.max(1, parseInt(n, 10) || 1) };
}
export const isWords = (word: string): boolean => WORD_SORT.has(word);

/* ---------- what a scene is drawn on, as the canvas draws it ---------- */
const sceneOf = (st: ReadStyle, key: string): ReadScene => (st.scenes?.[key] ?? {});
const scenesOf = (st: ReadStyle): string[] => Object.keys(st.scenes ?? {}).filter((k) => k !== ALL);
export const inkOf = (st: ReadStyle, key: string): Look => ({ ...lookOf(st), ...strings(sceneOf(st, key).look) });
const stopsOf = (g: unknown): string[] => (g && typeof g === "object" && Array.isArray((g as Rec).stops) ? ((g as Rec).stops as unknown[]).filter((x): x is string => typeof x === "string") : []);

export function backOf(st: ReadStyle, key: string, pics: Pics = {}): Back {
  const s = sceneOf(st, key), every = sceneOf(st, ALL), own = key === "opening";
  const pick = own ? s : { ground: s.ground ?? (s.grad ? undefined : every.ground), grad: s.grad ?? (s.ground ? undefined : every.grad), backdrop: s.backdrop ?? every.backdrop };
  const look = inkOf(st, key);
  const base = toHex(strings(s.look).ground ?? pick.ground ?? look.ground ?? "#000000");
  const art = pick.backdrop ? (st.art ?? []).find((a) => a && a.id === pick.backdrop && (a.kind === undefined || a.kind === "image")) : undefined;
  if (pick.backdrop) {
    /* a picture of the creator's: its recorded cells, else "unknown" (never a silent pass) */
    const cells = (art && pics[art.id]?.length ? pics[art.id] : art && Array.isArray(art.cells) && art.cells.length ? art.cells : null);
    if (cells) return { kind: "picture", samples: cells.filter((c) => typeof c === "string").map(toHex) };
    if (art) return { kind: "unknown", samples: [] };
  }
  const stops = stopsOf(pick.grad);
  if (stops.length) return { kind: "gradient", samples: stops.map((c) => toHex(colourOf(look, c) ?? c)) };
  return { kind: "colour", samples: [base] };
}
/* the same ground with a backing over it: every sample is the backing's colour laid over it at its opacity */
export function withBacking(back: Back, st: ReadStyle, scene: string, b: Backing | undefined): Back {
  if (!b || back.kind === "unknown") return back;
  const c = colourOf(inkOf(st, scene), b.colour) ?? b.colour, k = Math.max(0, Math.min(1, Number(b.opacity) || 0));
  return { kind: back.kind, samples: back.samples.map((s) => mix(s, toHex(c), k)) };
}
/* the backing a kind of words has in a scene: its own "<word>#*", or the bare word */
export function backingOf(st: ReadStyle, scene: string, word: string, layer?: string): Backing | undefined {
  const ls = sceneOf(st, scene).layers ?? {};
  const pick = (k: string): Backing | undefined => { const b = ls[k]?.backing; return b && typeof b === "object" && typeof b.colour === "string" ? b : undefined; };
  return (layer ? pick(layer) : undefined) ?? pick(`${word}#*`) ?? pick(word);
}
/* what the scene's words sit on: the title and the words both backed, else the bare ground */
function wordsBack(st: ReadStyle, scene: string, back: Back, word: "words" | "eyebrow"): Back {
  const need = word === "eyebrow" ? ["eyebrow"] : ["title", "words"];
  const bs = need.map((w) => backingOf(st, scene, w));
  if (bs.some((b) => !b)) return back;
  const parts = bs.map((b) => withBacking(back, st, scene, b));
  return { kind: back.kind, samples: parts.flatMap((p) => p.samples) };
}
const worst = (ink: string, back: Back): number => Math.min(...back.samples.map((b) => contrast(ink, b)));

/* every pair of words and ground the style has, each measured against the real ground of its own scene */
export function readings(st: ReadStyle, pics: Pics = {}): Reading[] {
  const out: Reading[] = [];
  const add = (r: Omit<Reading, "ratio" | "id" | "unknown">): void => {
    const unknown = r.back.kind === "unknown";
    out.push({ ...r, id: `${r.what}:${r.scene ?? "style"}:${r.layer ?? ""}`, ratio: unknown ? Number.POSITIVE_INFINITY : worst(r.ink, r.back), ...(unknown ? { unknown: true } : {}) });
  };
  /* the style as a whole, on the style's own ground */
  const base = lookOf(st);
  if (base.ink && base.ground) add({ what: "ink", name: "Words on the background", scene: undefined, ink: toHex(base.ink), back: { kind: "colour", samples: [toHex(base.ground)] }, need: READABLE });
  if (base.muted && base.ground) add({ what: "muted", name: "Quiet words on the background", scene: undefined, ink: toHex(base.muted), back: { kind: "colour", samples: [toHex(base.ground)] }, need: QUIET });
  for (const k of scenesOf(st)) {
    const s = sceneOf(st, k), look = inkOf(st, k);
    const lk0 = (s.look ?? {}) as Rec;
    const mine = !!(s.ground || s.grad || s.backdrop || lk0.ink || lk0.ground);
    const raw = backOf(st, k, pics);
    if (mine && look.ink) add({ what: "ink", name: "Words on this scene's background", scene: k, ink: toHex(look.ink), back: wordsBack(st, k, raw, "words"), need: READABLE });
    if (mine && look.muted) add({ what: "muted", name: "Quiet words on this scene's background", scene: k, ink: toHex(look.muted), back: wordsBack(st, k, raw, "eyebrow"), need: QUIET });
    for (const [lk, l] of Object.entries(s.layers ?? {})) {
      const mk = parseMark(lk);
      if (!mk || !isWords(mk.word) || !l || !l.colour) continue;
      const c = colourOf(look, l.colour); if (!c) continue;
      add({ what: "layer", name: `The ${LAYER_NAMES[mk.word].toLowerCase()}'s colour`, scene: k, layer: lk, ink: toHex(c), back: withBacking(raw, st, k, backingOf(st, k, mk.word, lk)), need: mk.word === "eyebrow" ? QUIET : READABLE });
    }
  }
  return out;
}
export const unreadable = (st: ReadStyle, pics: Pics = {}): Reading[] => readings(st, pics).filter((r) => !r.unknown && r.ratio < r.need);
/* the pictures that could not be measured: named by scene, so the check can say so in plain words */
export const unmeasured = (st: ReadStyle, pics: Pics = {}): string[] => [...new Set(readings(st, pics).filter((r) => r.unknown).map((r) => r.scene ?? "the style"))];
export const unmeasuredSay = (scenes: string[]): string => `The picture behind the words in ${scenes.slice(0, 2).join(" and ")}${scenes.length > 2 ? ` and ${scenes.length - 2} more` : ""} could not be measured. Place it again so its colours are read.`;

/* the nearest colour to `ink` that reaches `need` on every sample: slid toward white or black in small steps, the way
   that is closer first; null when no colour can (a picture with both light and dark in it) */
export function reachable(ink: string, back: Back, need: number): string | null {
  if (!back.samples.length) return null;
  const dark = back.samples.filter((b) => contrast("#000000", b) >= contrast("#ffffff", b)).length > back.samples.length / 2;
  const order = dark ? ["#ffffff", "#000000"] : ["#000000", "#ffffff"];
  for (const end of order) {
    for (let k = 0; k <= 1.0001; k += 0.05) {
      const c = mix(ink, end, Math.min(1, k));
      if (worst(c, back) >= need) return c;
    }
  }
  return null;
}

/* write one reading's new colour back to where it came from */
function write<T extends ReadStyle>(st: T, r: Reading, hex: string): T {
  const scenes = { ...(st.scenes ?? {}) } as Record<string, ReadScene>;
  if (r.what === "layer" && r.scene && r.layer) {
    const sc = scenes[r.scene], layers = sc.layers ?? {};
    scenes[r.scene] = { ...sc, layers: { ...layers, [r.layer]: { ...layers[r.layer], colour: hex } } };
    return { ...st, scenes };
  }
  const key = r.what === "muted" ? "muted" : "ink";
  if (r.scene) { const sc = scenes[r.scene]; scenes[r.scene] = { ...sc, look: { ...(sc.look ?? {}), [key]: hex } }; return { ...st, scenes }; }
  return { ...st, theme: { ...(st.theme ?? {}), [key]: hex } };
}

/* Fix: every unreadable pair gets the nearest colour that reads, then it is measured again; what no colour can fix is said in plain
   words, with the one more thing to do (a backing behind the words) */
export function fixReadable<T extends ReadStyle>(st: T, pics: Pics = {}): Outcome<T> {
  let next = st, fixed = 0;
  for (const r of unreadable(st, pics)) {
    const c = reachable(r.ink, r.back, r.need);
    if (c) { next = write(next, r, c); fixed++; }
  }
  /* what still fails after the write is reported, never hidden */
  const left = unreadable(next, pics);
  const lost = left.length > 0 ? [...new Set(left.map((r) => r.scene ?? "the style"))] : [];
  const say = lost.length
    ? "No word colour reads on this background. Add a backing behind the words, or pick a plainer background."
    : fixed ? `Changed the colour of the words in ${fixed} place${fixed === 1 ? "" : "s"} so they read.` : "The words already read.";
  return { st: next, say, fixed, stuck: lost, action: lost.length ? "backing" : undefined };
}

/* "Add a backing behind the words": in every scene where no word colour can read, a soft panel behind its title and words (and its
   label), in the style's own colours, at 85%. Then the words are measured again with the backing, and given the nearest colour that
   reads on it. The panel is drawn on the text itself (it moves with it) and its opacity is the creator's to change. */
export const BACKING_OPACITY = 0.85;
export function addBacking<T extends ReadStyle>(st: T, pics: Pics = {}): Outcome<T> {
  const first = fixReadable(st, pics);
  let next = first.st;
  const scenes = [...new Set(unreadable(next, pics).map((r) => r.scene).filter((s): s is string => !!s))];
  for (const k of scenes) {
    const sc = (next.scenes ?? {})[k], look = inkOf(next, k);
    const raw = backOf(next, k, pics);
    /* the first of the look's colours that lets the words read on it, the ground before the ink */
    const pick = ["ground", "ground2", "ink"].find((name) => {
      const c = look[name]; if (!c) return false;
      const b: Backing = { colour: name, opacity: BACKING_OPACITY };
      return reachable(toHex(look.ink ?? "#ffffff"), withBacking(raw, next, k, b), READABLE) !== null;
    }) ?? "ground";
    const layers = { ...(sc.layers ?? {}) } as Record<string, ReadLayer>;
    for (const w of ["title", "words", "eyebrow"]) layers[`${w}#*`] = { ...(layers[`${w}#*`] ?? {}), backing: { colour: pick, opacity: BACKING_OPACITY } };
    next = { ...next, scenes: { ...(next.scenes ?? {}), [k]: { ...sc, layers } } };
  }
  const again = fixReadable(next, pics);
  const lost = again.stuck;
  const say = lost.length
    ? "Even with a backing the words do not read. Pick a plainer background."
    : scenes.length ? `Added a backing behind the words in ${scenes.length} scene${scenes.length === 1 ? "" : "s"}. Change how strong it is under the words' settings.` : again.say;
  return { st: again.st, say, fixed: scenes.length + first.fixed, stuck: lost, action: lost.length ? "backing" : undefined };
}
