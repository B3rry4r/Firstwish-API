import { StandinAiWriting } from "../../../common/ports/adapters/standins";
import { buildInstruction, buildSchema, TOOL_DESCRIPTION, TOOL_NAME, type Catalogue } from "../studio-ai-prompt";
import { parseChange } from "../studio-ai.service";

/** T0-SI: a Studio request with a forced tool gets the stand-in's realistic draft or change, not the bare schema fill. */
describe("stand-in Studio answer with a forced tool", () => {
  const cat: Catalogue = { sets: [{ base: "harvest-light", name: "Harvest Light", line: "warm", dimension: "film", orientation: "wide", pace: "calm", kinds: ["celebration"], mood: ["warm"] }], chapters: [], bank: [] };
  const ask = (prompt: string, system = buildInstruction(cat)) =>
    new StandinAiWriting().write({ system, prompt, maxTokens: 1000, tool: { name: TOOL_NAME, description: TOOL_DESCRIPTION, schema: buildSchema(cat) } });

  it("a draft comes back with a scene set, a theme and a changed scene, and passes parseChange", async () => {
    const { text } = await ask(JSON.stringify({ task: "draft", prompt: "warm" }));
    const v = JSON.parse(text) as Record<string, unknown>;
    expect(v.base).toBe("harvest-light");
    expect(v.theme).toBeTruthy();
    expect(v.scenes).toHaveProperty("cover.added");
    expect(v.made).toEqual(expect.objectContaining({ kinds: ["celebration"] }));
    expect(parseChange(text, cat)).not.toBeNull();
  });

  it("other forced-tool requests keep the schema fill", async () => {
    const r = await ask("x", "Something else.");
    expect(JSON.parse(r.text)).not.toHaveProperty("theme");
  });
});
