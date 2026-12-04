import type { Problem } from "./ai-call";
import { isObj, obj, type Obj } from "./studio-doc";

/**
 * ST5: after any answer, every text on a scene it touches keeps a contrast of at least 3 to 1 with that scene's ground. A "darker"
 * answer that turns the ground dark and leaves the ink dark is refused here, naming the layer by its path (never a word the model or
 * the creator wrote), so the one retry fixes it. What cannot be resolved to two colours (a ground or an ink the style leaves to the
 * scene set's own look and the request did not carry) is not judged: the check never guesses a colour.
 */
export const MIN_CONTRAST = 3;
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
    // a picture that covers the scene (a full-width, shown photo) is what the text sits on: the hex ground says nothing, so the scene is unknown, not a problem
    // the scene's own set layers: a photo or picture layer the request lists for the asked scene is what its text sits on
    const own = scene === ctx.target?.scene && Array.isArray(ctx.target?.layers) && ctx.target.layers.some((l) => isObj(l) && l.added !== true && (l.kind === "photo" || l.kind === "picture"));
    if (own) continue;
    if (added.some((a) => a.kind === "photo" && a.hidden !== true && typeof a.w === "number" && a.w >= 90)) continue;
    for (const t of texts) {
      if (!t.colour) continue;
      const r = contrastRatio(t.colour, ground);
      const tenths = Math.round(r * 10);
      const shown = `${Math.floor(tenths / 10)}.${tenths % 10}`;
      if (r < MIN_CONTRAST) problems.push({ code: `${t.path} contrast under ${MIN_CONTRAST}:1`, hint: `${t.path} would be ${t.colour} on the ground ${ground}, a contrast of ${shown} to 1; every text on a scene must keep at least ${MIN_CONTRAST} to 1 with its ground. Change the ink (or the text's colour) and the ground together so one is light and the other dark.` });
    }
  }
  return problems;
}
