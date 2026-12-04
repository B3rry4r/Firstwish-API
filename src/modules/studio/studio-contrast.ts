import type { Problem } from "./ai-call";
import { isObj, obj, type Obj } from "./studio-doc";

/**
 * ST5: after any answer, every text on a scene it touches keeps a contrast of at least 3 to 1 with that scene's ground. A "darker"
 * answer that turns the ground dark and leaves the ink dark is refused here, naming the layer by its path (never a word the model or
 * the creator wrote), so the one retry fixes it. What cannot be resolved to two colours (a ground or an ink the style leaves to the
 * scene set's own look and the request did not carry) is not judged: the check never guesses a colour.
 */
export const MIN_CONTRAST = 3;
/** ST7: on a scene with a photo, text on the ground needs 3:1 at 24 px and up, 4.5:1 below (WCAG large and normal text). */
export const MIN_SMALL = 4.5;
export const LARGE_PX = 24;
/** A phone scene is about 2.1 times as tall as it is wide; the photo's fade takes the lower share of its box. */
const SCENE_H = 2.1;
const FADE = 0.35;
const HEX = /^#[0-9a-fA-F]{6}$/;
const THEME_KEYS = ["ground", "ground2", "ink", "muted", "accent", "soft"] as const;

const channel = (v: number): number => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string): number => 0.2126 * channel(parseInt(hex.slice(1, 3), 16)) + 0.7152 * channel(parseInt(hex.slice(3, 5), 16)) + 0.0722 * channel(parseInt(hex.slice(5, 7), 16));
/** The WCAG contrast ratio of two #rrggbb colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const hexOf = (v: unknown): string | undefined => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : undefined);
const colours = (v: unknown): Record<string, string> => {
  const out: Record<string, string> = {};
  if (isObj(v)) for (const k of THEME_KEYS) { const h = hexOf(v[k]); if (h) out[k] = h; }
  return out;
};

/** What the check knows besides the answer: the style the change is about, and the request's own account of the scene. */
export interface ContrastContext {
  /** The style document being changed (a draft has none: the answer is the whole style). */
  doc?: Obj;
  /** The change request's target: `scene`, `layers` (id, kind, name, title, added, text) and `look` (the colours drawn now). */
  target?: Obj;
}

interface Text {
  path: string;
  colour: string | undefined;
  /** The ratio it must reach: set for a text on a photo scene's ground, else the plain minimum. */
  need?: number;
}

const num = (v: unknown, d: number): number => (typeof v === "number" && Number.isFinite(v) ? v : d);

/** The photos a creator put on a scene, as boxes in % of the scene width (x, y centre) and % of its height (y): the part that fades into the ground is left out. */
function photoBoxes(added: Obj[]): { l: number; r: number; t: number; b: number }[] {
  return added.filter((a) => a.kind === "photo" && a.hidden !== true).map((a) => {
    const w = num(a.w, 40), h = num(a.h, 1.25) * w / SCENE_H, cx = num(a.x, 50), cy = num(a.y, 50);
    const top = cy - h / 2, bottom = cy + h / 2;
    // a photo that runs past the scene's foot has nothing to fade into; one that ends inside it fades over its lower part
    return { l: cx - w / 2, r: cx + w / 2, t: top, b: bottom >= 98 ? bottom : top + (bottom - top) * (1 - FADE) };
  });
}

/** The scenes an answer touches: the ones it names in `scenes` and in its ops, the request's scene, and every scene the style has when the theme changes. */
function touched(v: Obj, ctx: ContrastContext): string[] {
  const out = new Set<string>(Object.keys(obj(v.scenes)));
  if (Array.isArray(v.ops)) for (const o of v.ops) if (isObj(o) && typeof o.scene === "string") out.add(o.scene);
  const asked = ctx.target?.scene;
  if (typeof asked === "string" && asked) out.add(asked);
  if (isObj(v.theme) || (Array.isArray(v.ops) && v.ops.some((o) => isObj(o) && o.op === "look" && o.scene === undefined))) for (const k of Object.keys(obj(ctx.doc?.scenes))) out.add(k);
  out.delete("*");
  return [...out].slice(0, 60);
}

/** The problems with an answer's colours: each text layer whose colour on its scene's ground is under 3 to 1. */
export function contrastProblems(v: Obj, ctx: ContrastContext): Problem[] {
  const doc = ctx.doc ?? {};
  const ops = Array.isArray(v.ops) ? v.ops.filter(isObj) : [];
  // the style's colours: what the request says is drawn now, then the style's own theme, then the answer's
  const base: Record<string, string> = { ...colours(ctx.target?.look), ...colours(doc.theme), ...colours(v.theme) };
  for (const o of ops) if (o.op === "look" && o.scene === undefined) Object.assign(base, colours(o.theme));
  const problems: Problem[] = [];
  for (const scene of touched(v, ctx)) {
    const was = obj(obj(doc.scenes)[scene]);
    const now = obj(obj(v.scenes)[scene]);
    const look = { ...base, ...colours(was.look), ...colours(now.look) };
    for (const o of ops) if (o.op === "look" && o.scene === scene) Object.assign(look, colours(o.theme));
    // a scene's own `ground` is a colour for that scene's background; the answer's wins over the style's
    const ground = hexOf(now.ground) ?? (ops.some((o) => o.op === "look" && o.scene === scene && colours(o.theme).ground) ? look.ground : hexOf(was.ground) ?? look.ground);
    if (!ground) continue;
    const texts: Text[] = [{ path: `scenes.${scene}.ink`, colour: look.ink }];
    // the things placed on the scene: its own list as the answer gives it, else the style's, with the answer's `change` ops over them
    const added = (Array.isArray(now.added) ? now.added : Array.isArray(was.added) ? was.added : []).filter(isObj).map((a) => ({ ...a }));
    for (const o of ops) if (o.op === "change" && o.scene === scene && isObj(o.set)) { const a = added.find((x) => x.id === o.id); if (a) Object.assign(a, o.set); }
    added.forEach((a, i) => {
      if (a.kind !== "text" || a.hidden === true) return;
      const c = typeof a.colour === "string" ? (a.colour in look ? look[a.colour] : hexOf(a.colour)) : look.ink;
      texts.push({ path: `scenes.${scene}.added[${i}]`, colour: c });
    });
    // the scene's own set layers: a photo or picture layer the request lists for the asked scene has no box here, so the scene is unknown, not a problem
    const own = scene === ctx.target?.scene && Array.isArray(ctx.target?.layers) && ctx.target.layers.some((l) => isObj(l) && l.added !== true && (l.kind === "photo" || l.kind === "picture"));
    if (own) continue;
    // ST7: a photo the creator added: text whose box sits on the photo is left out; text on the ground (outside it, or where it fades) is judged
    const boxes = photoBoxes(added);
    if (boxes.length) {
      const sits = (x: number, y: number) => boxes.some((b) => x >= b.l && x <= b.r && y >= b.t && y <= b.b);
      const judged: Text[] = [];
      added.forEach((a, i) => {
        if (a.kind !== "text" || a.hidden === true) return;
        if (sits(num(a.x, 50), num(a.y, 50))) return;
        const c = typeof a.colour === "string" ? (a.colour in look ? look[a.colour] : hexOf(a.colour)) : look.ink;
        judged.push({ path: `scenes.${scene}.added[${i}]`, colour: c, need: num(a.size, 28) >= LARGE_PX ? MIN_CONTRAST : MIN_SMALL });
      });
      // the set's own small lines (anything but the title) sit on the ground under a photo across the top; the title sits on the photo
      const lines = scene === ctx.target?.scene && Array.isArray(ctx.target?.layers) && ctx.target.layers.some((l) => isObj(l) && l.added !== true && l.title !== true && l.kind === "words");
      if (lines) judged.unshift({ path: `scenes.${scene}.ink`, colour: look.ink, need: MIN_SMALL });
      texts.length = 0;
      texts.push(...judged);
    }
    for (const t of texts) {
      if (!t.colour) continue;
      const r = contrastRatio(t.colour, ground);
      const tenths = Math.round(r * 10);
      const shown = `${Math.floor(tenths / 10)}.${tenths % 10}`;
      const need = t.need ?? MIN_CONTRAST;
      if (r < need) problems.push({ code: `${t.path} contrast under ${need}:1`, hint: `${t.path} would be ${t.colour} on the ground ${ground}, a contrast of ${shown} to 1; text on the ground of a scene must keep at least ${need} to 1 with it (3 for text 24 px and up, 4.5 below; text on the photo itself is not counted). Change the ink (or the text's colour) and the ground together so one is light and the other dark, or move the text onto the photo.` });
    }
  }
  return problems;
}
