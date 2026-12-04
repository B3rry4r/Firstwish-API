import { checkChange } from "../studio-ai.service";
import type { Catalogue } from "../studio-ai-prompt";

const cat: Catalogue = { sets: [{ base: "love-birthday", name: "Love Birthday", line: "a day", dimension: "drawn", orientation: "portrait", pace: "film", kinds: ["celebration"], mood: ["warm"] }], chapters: [], bank: [] };
const json = (v: unknown) => JSON.stringify(v);
const said = ["Made the cover darker."];
// a photo across the top (its centre at 22 percent down, 100 wide, 1 high: about the top 45 percent), fading into the peach ground
const photo = { id: "a-photo", kind: "photo", what: "f1", name: "Photo", x: 50, y: 22, w: 100, h: 1 };
const small = (colour: string) => ({ id: "a-line", kind: "text", what: "text", name: "Line", x: 50, y: 70, w: 80, size: 16, colour });
const big = (colour: string) => ({ id: "a-big", kind: "text", what: "text", name: "Big", x: 50, y: 70, w: 80, size: 40, colour });
const onPhoto = { id: "a-on", kind: "text", what: "text", name: "On", x: 50, y: 10, w: 80, size: 16, colour: "#ffffff" };
const doc = { base: "love-birthday", theme: { ground: "#f6c9a8", ink: "#4a1f3d" }, scenes: { cover: { added: [photo] } } };
const target = { scene: "cover", layers: [{ id: "title#1", kind: "words", name: "Title", title: true }, { id: "sub#1", kind: "words", name: "Subtitle" }], look: { ground: "#f6c9a8", ink: "#4a1f3d" } };
const ask = (ops: unknown[], d: unknown = doc) => checkChange(json({ said, ops }), cat, { doc: d as never, target });
const codes = (c: ReturnType<typeof checkChange>) => ("problems" in c ? c.problems.map((p) => p.code) : []);

describe("ST7 text on the ground of a photo scene", () => {
  it("the live case: light small lines on the peach ground are refused, with the path", () => {
    const c = ask([{ op: "look", scene: "cover", theme: { ink: "#ffffff" } }]);
    expect(codes(c)).toContain("scenes.cover.ink contrast under 4.5:1");
  });

  it("an added white small line on the ground is refused at 4.5, a dark one passes", () => {
    const withLine = (colour: string) => ({ ...doc, scenes: { cover: { added: [photo, small(colour)] } } });
    expect(codes(ask([], withLine("#ffffff")))).toContain("scenes.cover.added[1] contrast under 4.5:1");
    expect("value" in ask([], withLine("#2a1020"))).toBe(true);
  });

  it("a big text keeps the 3:1 line, a small one the 4.5:1 line", () => {
    // #8a5a4a on #f6c9a8 is between 3 and 4.5
    const mid = "#8a5a4a";
    expect("value" in ask([], { ...doc, scenes: { cover: { added: [photo, big(mid)] } } })).toBe(true);
    expect(codes(ask([], { ...doc, scenes: { cover: { added: [photo, small(mid)] } } }))).toContain("scenes.cover.added[1] contrast under 4.5:1");
  });

  it("a fixed answer passes: dark ink on the peach ground", () => {
    expect("value" in ask([{ op: "look", scene: "cover", theme: { ink: "#2a1020" } }])).toBe(true);
  });

  it("a white text on the photo itself is not refused", () => {
    expect("value" in ask([], { ...doc, scenes: { cover: { added: [photo, onPhoto] } } })).toBe(true);
  });

  it("a text just below the photo's box is on the ground and judged (no fade is guessed)", () => {
    const below = { ...onPhoto, id: "a-below", y: 60, colour: "#ffffff" };
    expect(codes(ask([], { ...doc, scenes: { cover: { added: [photo, below] } } }))).toContain("scenes.cover.added[1] contrast under 4.5:1");
    const inside = { ...onPhoto, id: "a-inside", y: 40, colour: "#ffffff" };
    expect("value" in ask([], { ...doc, scenes: { cover: { added: [photo, inside] } } })).toBe(true);
  });

  it("the scene's height comes from its board: the same photo covers a landscape scene, so the text on it passes", () => {
    const line = small("#ffffff");
    const land = { ...doc, scenes: { cover: { layout: { mode: "free", board: "landscape" }, added: [photo, line] } } };
    expect("value" in ask([], land)).toBe(true);
    const port = { ...doc, scenes: { cover: { layout: { mode: "free", board: "portrait" }, added: [photo, line] } } };
    expect(codes(ask([], port))).toContain("scenes.cover.added[1] contrast under 4.5:1");
  });

  it("a small photo and no words layer in the request (a whole-style theme): white ink on the light ground is still refused", () => {
    const small40 = { ...photo, w: 40, x: 70 };
    const d = { ...doc, scenes: { cover: { added: [small40] } } };
    const c = checkChange(json({ said, theme: { ink: "#ffffff" } }), cat, { doc: d });
    expect(codes(c)).toContain("scenes.cover.ink contrast under 4.5:1");
  });

  it("accent and muted words are small words on the ground: 4.5:1, so the live case's muted 3.75:1 is refused with a path", () => {
    const c = ask([{ op: "look", scene: "cover", theme: { ink: "#2a1020", muted: "#7a6342", accent: "#f2c9a6" } }]);
    expect(codes(c)).toEqual(expect.arrayContaining(["scenes.cover.muted contrast under 4.5:1", "scenes.cover.accent contrast under 4.5:1"]));
    expect("value" in ask([{ op: "look", scene: "cover", theme: { ink: "#2a1020", muted: "#5a4630", accent: "#6a3a00" } }])).toBe(true);
  });

  it("a draft is judged the same way", () => {
    const c = checkChange(json({ said, theme: { ground: "#f6c9a8", ink: "#2a1020", muted: "#7a6342" }, scenes: { cover: { added: [photo] } } }), cat, {});
    expect(codes(c)).toContain("scenes.cover.muted contrast under 4.5:1");
  });
});
