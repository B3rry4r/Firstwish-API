import { readFileSync } from "node:fs";
import { join } from "node:path";
import { StandinAiWriting } from "../../../common/ports/adapters/standins";
import { askAiChecked } from "../ai-call";
import { buildInstruction, setFits, setsOf, type Catalogue } from "../studio-ai-prompt";
import { RECIPES } from "../studio-recipes";
import { checkChange } from "../studio-ai.service";

const seed = (name: string) => (JSON.parse(readFileSync(join(__dirname, "../../../../prisma/seed-data", `${name}.json`), "utf8")) as { rows: Record<string, unknown>[] }).rows;
const templates = seed("Template") as unknown as Parameters<typeof setsOf>[0];
const styles = seed("Style") as unknown as { slug: string; kinds: unknown; occasions: unknown }[];
const sets = setsOf(templates, styles);
const cat: Catalogue = { sets, chapters: [], bank: [] };
const said = ["Made a gold style."];
const json = (v: unknown) => JSON.stringify(v);
const birthday = { kinds: ["celebration"], occasions: { celebration: ["birthday"] }, best: "portrait" };

describe("ST6 a scene set must fit the brief's kind and occasion", () => {
  it("the instruction lists each set's occasions from the catalogue", () => {
    const text = buildInstruction(cat);
    expect(text).toContain("- harvest-light:");
    expect(text).toMatch(/harvest-light: .*Fits only: celebration \(thanksgiving, get-well, mothers-day\)\./);
    expect(text).toMatch(/- banter: .*Fits only: celebration \(every occasion\); group \(every occasion\)\./);
    expect(text).toContain("Fits only");
    expect(text).toContain("Pick the one");
  });

  it("harvest-light for a 60th birthday (celebration/birthday) is refused with a path and the sets that fit", () => {
    const c = checkChange(json({ said, base: "harvest-light", made: birthday }), cat);
    expect("problems" in c).toBe(true);
    if ("problems" in c) {
      expect(c.problems[0].code).toBe("base fits none of made");
      expect(c.problems[0].hint).toContain("celebration/birthday");
      expect(c.problems[0].hint).toMatch(/owambe|tailored|midnight/);
    }
  });

  it("a set that lists birthday, or fits every occasion of the kind, is accepted", () => {
    for (const base of ["owambe", "banter"]) expect(checkChange(json({ said, base, made: birthday }), cat)).toHaveProperty("value");
  });

  it("a kind alone (no occasions) is judged by the kind", () => {
    expect(checkChange(json({ said, base: "harvest-light", made: { kinds: ["celebration"] } }), cat)).toHaveProperty("value");
    expect(checkChange(json({ said, base: "harvest-light", made: { kinds: ["wedding"] } }), cat)).toHaveProperty("problems");
  });

  it("an answer that fits any one made pair is accepted; blank and no made are not judged", () => {
    expect(checkChange(json({ said, base: "harvest-light", made: { kinds: ["celebration"], occasions: { celebration: ["birthday", "mothers-day"] } } }), cat)).toHaveProperty("value");
    expect(checkChange(json({ said, base: "blank", made: birthday }), cat)).toHaveProperty("value");
    expect(checkChange(json({ said, base: "harvest-light" }), cat)).toHaveProperty("value");
  });

  it("the one retry fixes it: the second ask names the path, and the fixed answer is kept", async () => {
    const ai = new StandinAiWriting();
    ai.queue(json({ said, base: "harvest-light", made: birthday }), json({ said, base: "owambe", made: birthday }));
    const r = await askAiChecked(ai, { system: "x", prompt: "ask", maxTokens: 10 }, (t) => checkChange(t, cat));
    expect(r.attempts).toBe(2);
    expect(r.value).not.toBeNull();
    expect(ai.requests[1].prompt).toContain("fits none of the kinds and occasions in made");
  });

  it("the stand-in draft starts from a set that fits its own made-for", async () => {
    const { text } = await new StandinAiWriting().write({ system: buildInstruction(cat), prompt: json({ task: "draft", prompt: "a 60th birthday" }), maxTokens: 1000 });
    const v = JSON.parse(text) as { base: string; made: typeof birthday };
    expect(setFits(sets.find((s) => s.base === v.base)!, "celebration", "birthday")).toBe(true);
    expect(checkChange(text, cat)).toHaveProperty("value");
  });

  it("every RECIPES kind has at least one scene set, and each of its occasions has one", () => {
    const noKind = Object.keys(RECIPES).filter((k) => !sets.some((s) => setFits(s, k)));
    const noOccasion = Object.entries(RECIPES).flatMap(([k, o]) => o.filter((r) => !sets.some((s) => setFits(s, k, r[0]))).map((r) => `${k}/${r[0]}`));
    expect(noKind).toEqual([]);
    expect(noOccasion).toEqual([]);
  });
});
