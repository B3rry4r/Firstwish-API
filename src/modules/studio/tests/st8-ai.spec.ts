import { readFileSync } from "fs";
import { join } from "path";
import { checkChange } from "../studio-ai.service";
import type { Catalogue } from "../studio-ai-prompt";
import { HOUSE_DEFAULTS, SET_WORDS } from "../studio-set-words";
import { contrastRatio } from "../studio-contrast";

const sets = Object.keys(SET_WORDS).map((base) => ({ base, name: base, line: "x", dimension: "flat", orientation: "portrait", pace: "scroll", kinds: ["celebration"], mood: ["warm"] }));
const cat: Catalogue = { sets, chapters: [], bank: [] };
const json = (v: unknown) => JSON.stringify(v);
const said = ["Made the draft."];
const codes = (c: ReturnType<typeof checkChange>) => ("problems" in c ? c.problems.map((p) => p.code) : []);
const hints = (c: ReturnType<typeof checkChange>) => ("problems" in c ? c.problems.map((p) => p.hint).join(" ") : "");
const draft = (base: string, theme: Record<string, string>, scenes?: unknown) => checkChange(json({ said, base, theme, ...(scenes ? { scenes } : {}) }), cat, {});

// the live draft: Celebration, Birthday; cream ground, gold kicker
const live = { ground: "#fbf3e4", ink: "#3a1733", muted: "#6b5560", accent: "#e2bd7a", soft: "#e2bd7a" };

describe("ST8 every role that draws words, judged on the scene's ground", () => {
  it("the live case is refused at scenes.cover.<role>, with the path and the numbers", () => {
    const c = draft("grace", live);
    expect(codes(c)).toEqual(expect.arrayContaining(["scenes.cover.accent contrast under 4.5:1", "scenes.cover.soft contrast under 4.5:1"]));
    expect(hints(c)).toContain("1.6 to 1");
  });

  it("the same, when the answer names the cover scene and an added photo (words off the photo)", () => {
    const photo = { id: "a-photo", kind: "photo", what: "f1", name: "Photo", x: 50, y: 22, w: 100, h: 1 };
    expect(codes(draft("grace", live, { cover: { added: [photo] } }))).toContain("scenes.cover.accent contrast under 4.5:1");
  });

  it("a fixed palette passes", () => {
    expect("value" in draft("grace", { ...live, muted: "#5f4a55", accent: "#7a5a12", soft: "#6e5010" })).toBe(true);
  });

  it("a role the set draws no words in is not judged (a set with no soft words)", () => {
    expect(SET_WORDS["group-chat"].quiet).not.toContain("soft");
    expect("value" in draft("group-chat", { ...live, soft: "#fbf3e4", accent: "#fbf3e4" })).toBe(true);
  });

  it("a set outside the table is judged on its ink only", () => {
    const c = checkChange(json({ said, base: "zz-new", theme: live }), { sets: [{ ...sets[0], base: "zz-new" }], chapters: [], bank: [] }, {});
    expect("value" in c).toBe(true);
  });

  it("each house set's own default palette passes (no house style refused)", () => {
    for (const [base, look] of Object.entries(HOUSE_DEFAULTS)) {
      const c = checkChange(json({ said, base, theme: look }), { sets: [{ ...sets[0], base }], chapters: [], bank: [] }, {});
      expect({ base, codes: codes(c) }).toEqual({ base, codes: [] });
    }
  });

  it("SMALL1: golden's gold words (accent and soft) reach 4.5:1 on both its grounds and the first sunset stop by themselves, not by the house exemption (lower on the page the player fits each block of words to the sky behind it)", () => {
    const g = HOUSE_DEFAULTS.golden;
    for (const role of ["accent", "soft"] as const) for (const ground of [g.ground, "#ffe3c2", "#f3b08a"]) expect(contrastRatio(g[role], ground)).toBeGreaterThanOrEqual(4.5);
  });

  it("a house default with one role changed is judged again", () => {
    const g = HOUSE_DEFAULTS.grace;
    expect(codes(draft("grace", { ...g, accent: "#e2bd7a" }))).toContain("scenes.cover.accent contrast under 4.5:1");
  });

  it("the set's own photo: a request that lists its photo layer still judges the words on the ground", () => {
    const target = { scene: "cover", layers: [{ id: "photo#1", kind: "photo", name: "Photo" }, { id: "title#1", kind: "words", name: "Title", title: true }], look: live };
    const c = checkChange(json({ said, ops: [{ op: "look", scene: "cover", theme: { accent: "#e2bd7a" } }] }), cat, { doc: { base: "grace", theme: live }, target });
    expect(codes(c)).toContain("scenes.cover.accent contrast under 4.5:1");
  });
});

describe("ST8 round 2: the table covers the catalogue, and mixtape's two grounds", () => {
  it("every set of the catalogue has a row in SET_WORDS", () => {
    const rows = (JSON.parse(readFileSync(join(__dirname, "../../../../prisma/seed-data/Template.json"), "utf8")) as { rows: { base?: string | null }[] }).rows;
    const bases = [...new Set(rows.map((r) => r.base).filter((b): b is string => !!b))];
    expect(bases.length).toBeGreaterThan(30);
    expect(bases.filter((b) => !(b in SET_WORDS))).toEqual([]);
  });

  it("mixtape: quiet words and accent are judged on the paper ground and on the night ground", () => {
    const look = { ground: "#f3ecdd", ground2: "#efe6d2", ink: "#17120f", muted: "#5a4d44", accent: "#8a3a22", soft: "#cccccc" };
    expect("value" in draft("mixtape", look)).toBe(true);
    // fine on paper, but the night ground is dark: the muted words are refused there
    expect(codes(draft("mixtape", { ...look, ground2: "#2a2018" }))).toContain("scenes.cover.muted contrast under 4.5:1");
    expect(codes(draft("mixtape", { ...look, muted: "#c9c0b0" }))).toContain("scenes.cover.muted contrast under 4.5:1");
    expect(codes(draft("mixtape", { ...look, accent: "#e0d6c0" }))).toContain("scenes.cover.accent contrast under 4.5:1");
  });
});
