import { StandinAiWriting } from "../../../common/ports/adapters/standins";
import { askAiChecked } from "../ai-call";
import { buildInstruction, buildSchema, TOOL_DESCRIPTION, TOOL_NAME, type Catalogue } from "../studio-ai-prompt";
import { checkChange, cleanTarget } from "../studio-ai.service";
import { contrastRatio } from "../studio-contrast";

const cat: Catalogue = { sets: [{ base: "harvest-light", name: "Harvest Light", line: "late sun", dimension: "drawn", orientation: "portrait", pace: "film", kinds: ["celebration"], mood: ["warm"] }], chapters: [], bank: [] };
const doc = { base: "harvest-light", theme: { ground: "#fbf1e0", ink: "#3b2a14" }, scenes: { cover: { added: [{ id: "a-name", kind: "text", what: "text", name: "Name", x: 20, y: 90, w: 40, size: 40, colour: "ink" }] } } };
const target = { scene: "cover", layers: [{ id: "title#1", kind: "words", name: "Title", title: true }, { id: "a-name", kind: "text", name: "Name", added: true }], look: { ground: "#fbf1e0", ink: "#3b2a14" } };
const said = ["Made it darker."];
const json = (v: unknown) => JSON.stringify(v);

describe("ST5 contrast of text on its ground", () => {
  it("the ratio is WCAG's", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#2a1b0f", "#3b2a14")).toBeLessThan(3);
  });

  it("a darker ground with the ink left dark is refused, naming the layer path", () => {
    const c = checkChange(json({ said, ops: [{ op: "look", scene: "cover", theme: { ground: "#2a1b0f" } }] }), cat, { doc, target });
    expect("problems" in c && c.problems.map((p) => p.code)).toEqual(expect.arrayContaining(["scenes.cover.ink contrast under 3:1", "scenes.cover.added[0] contrast under 3:1"]));
  });

  it("a darker ground with a light ink is accepted", () => {
    const c = checkChange(json({ said, ops: [{ op: "look", scene: "cover", theme: { ground: "#2a1b0f", ink: "#f6e9d2" } }] }), cat, { doc, target });
    expect("value" in c).toBe(true);
  });

  it("an added text with its own dark colour on the dark ground is refused", () => {
    const c = checkChange(json({ said, ops: [{ op: "look", scene: "cover", theme: { ground: "#2a1b0f", ink: "#f6e9d2" } }, { op: "change", scene: "cover", id: "a-name", set: { colour: "#3b2a14" } }] }), cat, { doc, target });
    expect("problems" in c && c.problems[0].code).toBe("scenes.cover.added[0] contrast under 3:1");
  });

  it("light ink over a full-width photo on a light ground is not judged; the same scene without the photo is refused", () => {
    // ST7: the photo covers the whole scene, so the name sits on it (text on the ground of a photo scene is judged: st7-ai.spec.ts)
    const photo = { id: "a-photo", kind: "photo", what: "f1", name: "Photo", x: 50, y: 50, w: 100, h: 2.4 };
    const withPhoto = { ...doc, scenes: { cover: { added: [photo, ...doc.scenes.cover.added] } } };
    const ask = { said, ops: [{ op: "look", scene: "cover", theme: { ink: "#f6e9d2" } }] };
    expect("value" in checkChange(json(ask), cat, { doc: withPhoto, target })).toBe(true);
    const c = checkChange(json(ask), cat, { doc, target });
    expect("problems" in c && c.problems.map((p) => p.code)).toContain("scenes.cover.ink contrast under 3:1");
  });

  it("a set scene with its own photo layer, light ink on a light ground, is not judged; dark on dark with no photo is refused", () => {
    const ask = { said, ops: [{ op: "look", scene: "cover", theme: { ink: "#f6e9d2" } }] };
    const onPhoto = { ...target, layers: [...target.layers, { id: "photo#1", kind: "photo", name: "Photo" }] };
    expect("value" in checkChange(json(ask), cat, { doc, target: onPhoto })).toBe(true);
    const dark = { said, ops: [{ op: "look", scene: "cover", theme: { ground: "#2a1b0f" } }] };
    const c = checkChange(json(dark), cat, { doc, target });
    expect("problems" in c && c.problems.map((p) => p.code)).toContain("scenes.cover.ink contrast under 3:1");
  });

  it("the one retry fixes it: the second ask lists the layer, and the fixed answer is kept", async () => {
    const ai = new StandinAiWriting();
    ai.queue(json({ said, ops: [{ op: "look", scene: "cover", theme: { ground: "#2a1b0f" } }] }), json({ said, ops: [{ op: "look", scene: "cover", theme: { ground: "#2a1b0f", ink: "#f6e9d2" } }] }));
    const r = await askAiChecked(ai, { system: "x", prompt: "ask", maxTokens: 10 }, (t) => checkChange(t, cat, { doc, target }));
    expect(r.attempts).toBe(2);
    expect(r.value).not.toBeNull();
    expect(ai.requests[1].prompt).toContain("scenes.cover.ink");
  });

  it("a draft that leaves a colour to the scene set is not judged", () => {
    const c = checkChange(json({ said, scenes: { cover: { tempo: "calm" } } }), cat, { doc: undefined, target: undefined });
    expect("value" in c).toBe(true);
  });
});

describe("ST5 the change request names the scene's real layers", () => {
  it("keeps the layers, which is the title and the colours, and drops anything else", () => {
    const t = cleanTarget({ ...target, secret: "x", layers: [...target.layers, { id: "x".repeat(200), kind: "text", name: "n", file: "f.png" }] });
    expect(t.layers).toHaveLength(3);
    expect((t.layers as Record<string, unknown>[])[0]).toEqual({ id: "title#1", kind: "words", name: "Title", title: true });
    expect((t.layers as Record<string, unknown>[])[2]).not.toHaveProperty("file");
    expect(t).not.toHaveProperty("secret");
    expect(t.look).toEqual(target.look);
  });

  it("the instruction says what the layers are and that a title is not an added name", () => {
    const text = buildInstruction(cat);
    expect(text).toContain("target.layers");
    expect(text).toContain("title: true");
    expect(text).toContain("3 to 1");
  });

  it("the stand-in resizes the layer marked as the title, not the small added name", async () => {
    const prompt = JSON.stringify({ task: "change", target, instruction: "Make the cover darker and the title bigger." });
    const { text } = await new StandinAiWriting().write({ system: buildInstruction(cat), prompt, maxTokens: 1000, tool: { name: TOOL_NAME, description: TOOL_DESCRIPTION, schema: buildSchema(cat) } });
    const ops = (JSON.parse(text) as { ops: Record<string, unknown>[] }).ops;
    expect(ops).toContainEqual({ op: "animate", scene: "cover", layer: "title#1", set: { size: 125 } });
    expect(checkChange(text, cat, { doc, target })).toHaveProperty("value");
  });
});

describe("ST5 what a style is made for is a kind and an occasion the catalogue has", () => {
  it("refuses a free word as a kind", () => {
    const c = checkChange(json({ said, made: { kinds: ["birthday"], occasions: { birthday: ["60th birthday"] } } }), cat);
    expect("problems" in c && c.problems.map((p) => p.code)).toEqual(expect.arrayContaining(["made.kinds unknown kind", "made.occasions unknown kind"]));
  });
  it("takes celebration with the birthday occasion", () => {
    expect(checkChange(json({ said, made: { kinds: ["celebration"], occasions: { celebration: ["birthday"] } } }), cat)).toHaveProperty("value");
  });
});
