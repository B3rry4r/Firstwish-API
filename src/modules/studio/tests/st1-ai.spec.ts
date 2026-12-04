import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { AiWritingPort } from "../../../common/ports/ai.port";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { ownDatabase } from "../../../../test/kit/own-db";
import { tag } from "../../staff-accounts/tests/staff-kit";
import { RUN } from "../../../../test/kit/unique";
import { Logger } from "@nestjs/common";
import { StudioAiService, maskSecrets } from "../studio-ai.service";
import { loadWeb, WEB_PRESENT } from "../../reference-data/tests/web-files";
import { buildInstruction, buildSchema } from "../studio-ai-prompt";

const ROOT = join(__dirname, "../../../..");
const NOW = new Date("2026-12-04T09:00:00.000Z");
const ids = new UuidV7Maker();
type Body = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

let t: TestApp;
let db: PrismaService;
let seq = 0;

const own = ownDatabase("st1");
beforeAll(async () => {
  own.use();
  t = await createTestApp({ now: NOW });
  db = t.app.get(PrismaService);
  const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
});
afterAll(async () => {
  await t.close();
  own.drop();
});

async function creator(credits: number, plan: "open" | "creator" = "creator") {
  const id = ids.next();
  await db.account.create({ data: { id, contact: `st1-${RUN}-${++seq}@example.com`, handle: `st1${tag()}`, sides: ["person", "creator"] as never, lastSide: "creator" } });
  await db.creator.create({ data: { id: ids.next(), accountId: id, name: `Maker ${seq}` } });
  const token = `c-${tag()}`;
  t.tokens.set(token, { kind: "user", accountId: id, sides: ["person", "creator"] as never });
  await db.creatorState.create({
    data: { id: ids.next(), accountId: id, plan, credits, reviewsLeft: 1, extraReviews: 0, packs: 0, renews: null, periodEndsAt: new Date(NOW.getTime() + 20 * 86_400_000), on: true, signed: false },
  });
  return { id, h: { Authorization: `Bearer ${token}` } };
}
type Creator = Awaited<ReturnType<typeof creator>>;
const post = (c: Creator, path: string, body: Body) => t.http().post(`/v1${path}`).set(c.h).send(body);
const credits = async (c: Creator) => (await db.creatorState.findUniqueOrThrow({ where: { accountId: c.id } })).credits;
const rowsOf = (c: Creator) => db.aiRequest.findMany({ where: { accountId: c.id }, orderBy: { id: "asc" } });
const doc = { name: "Gold hour", base: "noir", art: [], scenes: {}, made: { kinds: ["love"] }, tags: {}, theme: {} };
const ASK = "Warm and golden for my wife's birthday";

// the five failing kinds of CS1 finding 2, and the good one
const A = { said: ["I tinted a warm scene set gold."], base: "bloom", theme: { accent: "#c8693a" }, ops: [] };
const B = { said: "I made it warm and golden.", base: "bloom" };
const C = "Here is your style:\n```json\n" + JSON.stringify({ said: ["I <3 this one."], base: "bloom", scenes: [] }) + "\n```";
const D = { said: ["Made it a stack."], base: "bloom", scenes: { cover: { layout: { mode: "stack" } } } };
const E = { said: ["Started from Golden Hour."], base: "golden-hour" };
const json = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v));

describe("the instruction and the tool", () => {
  it("holds every scene set the engine knows, each with a line; a set added and not described fails here", async () => {
    const cat = await t.app.get(StudioAiService).catalogue();
    const seed = JSON.parse(readFileSync(join(ROOT, "prisma/seed-data/Template.json"), "utf8")).rows as { seedKey: string; base: string; name: string }[];
    const text = buildInstruction(cat);
    expect(seed.length).toBeGreaterThanOrEqual(40);
    const known = (await db.template.findMany({ select: { base: true } })).map((r) => r.base as string);
    for (const slug of new Set([...seed.map((r) => r.base), ...known])) expect(text).toContain(`- ${slug}: `);
    for (const r of seed) expect(text).toContain(r.name);
    const schema = buildSchema(cat) as { properties: { base: { enum: string[] }; scenes: { properties: Record<string, unknown> } } };
    expect(schema.properties.base.enum).toEqual(expect.arrayContaining([...seed.map((r) => r.base), "blank"]));
    expect(Object.keys(schema.properties.scenes.properties)).toEqual(expect.arrayContaining(["opening", "cover", "ending", "letter", "reasons"]));
    for (const w of ["ground2", "mode", "free", "landscape", "contain", "shape", "layout", "animate", "grain"]) expect(text).toContain(w);
  });

  it("is under 12k tokens (about 4 characters a token)", async () => {
    const text = buildInstruction(await t.app.get(StudioAiService).catalogue());
    const tokens = Math.ceil(text.length / 4);
    console.log(`ST1 instruction: ${text.length} characters, about ${tokens} tokens`);
    expect(tokens).toBeLessThan(12_000);
  });

  it("a request goes out through the one forced tool with the instruction, for a draft and a change alike", async () => {
    const c = await creator(10);
    const before = t.ai.requests.length;
    expect((await post(c, "/ai/studio-draft", { prompt: ASK })).status).toBe(200);
    expect((await post(c, "/ai/studio-change", { instruction: "warmer", style: doc })).status).toBe(200);
    const [d, ch] = t.ai.requests.slice(before);
    expect(d.system).toBe(ch.system);
    expect(d.tool?.name).toBe("answer_style");
    expect(d.tool?.schema).toEqual(ch.tool?.schema);
    expect(d.system).toContain("- bloom: ");
    expect(JSON.stringify(d.tool?.schema)).toContain("golden");
    expect(JSON.stringify(d)).not.toContain("ANTHROPIC");
  });
});

describe("the five CS1 kinds", () => {
  it("A: a scene set, a tint: accepted", async () => {
    const c = await creator(10);
    t.ai.queue(json(A));
    const r = await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ base: "bloom", theme: { accent: "#c8693a" }, credits: 6 });
  });

  it.each([["B said a string", B], ["C fenced, markup, scenes a list", C], ["D layout mode stack", D], ["E a scene set that does not exist", E]])("%s: refused, asked once more with the problems listed; the retry's good answer is kept", async (_n, bad) => {
    const c = await creator(10);
    const before = t.ai.requests.length;
    t.ai.queue(json(bad), json(A));
    const r = await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ base: "bloom", credits: 6 });
    const [first, second] = t.ai.requests.slice(before);
    expect(first.prompt).not.toContain("refused");
    expect(second.prompt).toContain("Your last answer was refused");
    expect(second.prompt.length).toBeGreaterThan(first.prompt.length);
    expect((await rowsOf(c)).map((x) => [x.status, x.creditsSpent])).toEqual([["done", 4]]);
  });

  it("E names the unknown scene set in the problems it sends back", async () => {
    const c = await creator(10);
    const before = t.ai.requests.length;
    t.ai.queue(json(E), json(A));
    await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(t.ai.requests[before + 1].prompt).toContain("golden-hour");
    expect(t.ai.requests[before + 1].prompt).toContain("is not a scene set");
  });

  it("D: the problem names the layout field", async () => {
    const c = await creator(10);
    const before = t.ai.requests.length;
    t.ai.queue(json(D), json(A));
    await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(t.ai.requests[before + 1].prompt).toContain("layout");
  });
});

describe("a failure refunds once and is kept with its reason", () => {
  it.each([["B", B], ["C", C], ["D", D], ["E", E]])("%s twice: 502, the credits come back once, the reason is on the row", async (_n, bad) => {
    const c = await creator(10);
    t.ai.queue(json(bad), json(bad));
    const r = await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(r.status).toBe(502);
    expect(r.body.error.code).toBe("ai_failed");
    expect(await credits(c)).toBe(10);
    const rows = await rowsOf(c);
    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe("failed");
    expect(rows[0].reason).toMatch(/^refused: /);
    expect(rows[0].reason).not.toContain(ASK);
    await t.app.get(StudioAiService).refund(c.id, rows[0].id, 4);
    expect(await credits(c)).toBe(10);
  });

  it("a provider error and a timeout are logged on the row too, and never carry the creator's words or a key", async () => {
    const c = await creator(10);
    const port = t.app.get(AiWritingPort);
    const spy = jest.spyOn(port, "write");
    try {
      spy.mockRejectedValueOnce(new Error("anthropic answered 529: overloaded sk-ant-SECRET123"));
      expect((await post(c, "/ai/studio-draft", { prompt: ASK })).status).toBe(502);
    } finally {
      spy.mockRestore();
    }
    const rows = await rowsOf(c);
    expect(rows[0].reason).toContain("provider error: anthropic answered 529");
    expect(rows[0].reason).not.toContain("SECRET123");
    expect(rows[0].reason).not.toContain(ASK);
    expect(await credits(c)).toBe(10);
  });

  it("a request nobody answered is failed by the sweep with its reason, and gives its credits back once", async () => {
    const c = await creator(10);
    await db.creatorState.update({ where: { accountId: c.id }, data: { credits: 6 } });
    await db.aiRequest.create({ data: { id: ids.next(), accountId: c.id, kind: "studio_draft", creditsSpent: 4, status: "queued", model: "pending", createdAt: new Date(NOW.getTime() - 6 * 60_000) } });
    expect(await t.app.get(StudioAiService).sweepStale()).toBeGreaterThanOrEqual(1);
    expect(await credits(c)).toBe(10);
    expect((await rowsOf(c))[0].reason).toMatch(/^timeout/);
  });
});

describe("the limit and the credits before any credit is drawn", () => {
  it("a creator at the draft limit loses nothing and the provider is not asked", async () => {
    const c = await creator(10, "open");
    expect((await post(c, "/studio/styles", { style: doc })).status).toBe(201);
    const before = t.ai.requests.length;
    const r = await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(r.status).toBe(402);
    expect(r.body.error.code).toBe("draft_limit");
    expect(await credits(c)).toBe(10);
    expect(await rowsOf(c)).toHaveLength(0);
    expect(t.ai.requests.length).toBe(before);
  });

  it("with no credits: 402 credits_needed, nothing written, the provider not asked", async () => {
    const c = await creator(0);
    const before = t.ai.requests.length;
    const r = await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(r.status).toBe(402);
    expect(r.body.error.code).toBe("credits_needed");
    expect(await rowsOf(c)).toHaveLength(0);
    expect(t.ai.requests.length).toBe(before);
  });

  it("two requests at once at the credit edge: one is answered, one is 402, the credits are never below nothing", async () => {
    const c = await creator(1);
    const rs = await Promise.all([post(c, "/ai/studio-change", { instruction: "warmer", style: doc }), post(c, "/ai/studio-change", { instruction: "cooler", style: doc })]);
    expect(rs.map((r) => r.status).sort()).toEqual([200, 402]);
    expect(await credits(c)).toBe(0);
    expect(await rowsOf(c)).toHaveLength(1);
  });
});


const cover = (added: unknown[]) => ({ said: ["Added a heart."], base: "bloom", scenes: { cover: { added } } });
const HEART = { id: "a1", kind: "shape", what: "heart", name: "Heart", x: 50, y: 30, w: 20 };
/** One refused-then-failed draft: the reason kept on the row. */
async function refusedReason(bad: unknown): Promise<{ reason: string | null; creditsAfter: number }> {
  const c = await creator(10);
  t.ai.queue(json(bad), json(bad));
  expect((await post(c, "/ai/studio-draft", { prompt: ASK })).status).toBe(502);
  return { reason: (await rowsOf(c))[0].reason, creditsAfter: (await credits(c)) ?? 0 };
}

describe("P-ST1 1: what the schema accepts, the web's engine plays", () => {
  it("an added thing carries what lib/studio.ts needs (a numeric x, y and w, id, kind, what, name); one without is refused with its path", async () => {
    const cat = await t.app.get(StudioAiService).catalogue();
    const schema = buildSchema(cat) as { $defs: { added: { required: string[] } } };
    expect(schema.$defs.added.required).toEqual(expect.arrayContaining(["id", "kind", "what", "name", "x", "y", "w"]));
    expect(buildInstruction(cat)).toContain("A thing without a numeric x, y and w is not shown");
    const { reason, creditsAfter } = await refusedReason(cover([{ kind: "shape" }]));
    expect(reason).toContain("scenes.cover.added[0].x missing");
    expect(reason).toContain("scenes.cover.added[0].what missing");
    expect(creditsAfter).toBe(10);
    const c = await creator(10);
    t.ai.queue(json(cover([{ ...HEART, x: "50" }])), json(cover([HEART])));
    const r = await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(r.status).toBe(200);
    expect(r.body.scenes.cover.added[0]).toMatchObject({ x: 50, y: 30, w: 20 });
    expect(t.ai.requests.at(-2)?.prompt.length).toBeLessThan(t.ai.requests.at(-1)?.prompt.length ?? 0);
    expect(t.ai.requests.at(-1)?.prompt).toContain("scenes.cover.added[0].x must be a number");
  });

  it("the add op lists the real bank ids and refuses another", async () => {
    const bank = (JSON.parse(readFileSync(join(ROOT, "prisma/seed-data/StudioBank.json"), "utf8")) as { items: { id: string }[] }).items.map((i) => i.id);
    const cat = await t.app.get(StudioAiService).catalogue();
    const text = buildInstruction(cat);
    for (const id of bank) expect(text).toContain(id);
    expect(text).toContain("text-heading");
    const schema = buildSchema(cat) as { $defs: { op: { properties: { bank: { enum: string[] } } } } };
    expect(schema.$defs.op.properties.bank.enum).toEqual(bank);
    const c = await creator(10);
    const good = { said: ["Added a heading."], ops: [{ op: "add", scene: "cover", bank: "text-heading", at: { x: 50, y: 60 } }] };
    t.ai.queue(json({ ...good, ops: [{ op: "add", scene: "cover", bank: "fx-snow" }] }), json(good));
    const r = await post(c, "/ai/studio-draft", { prompt: ASK });
    expect(r.status).toBe(200);
    expect(r.body.ops[0].bank).toBe("text-heading");
    expect(t.ai.requests.at(-1)?.prompt).toContain("ops[0].bank");
  });

  it("the bank ids are the web's own: the seed export matches components/app/studio/bank.ts, so a drift fails here", () => {
    if (!WEB_PRESENT) return; // CI checks out this repository only; the SOURCE.json hash check covers the web file there
    const web = ((loadWeb("../components/app/studio/bank.ts") as { bank: () => { id: string }[] }).bank()).map((b) => b.id);
    const seed = (JSON.parse(readFileSync(join(ROOT, "prisma/seed-data/StudioBank.json"), "utf8")) as { items: { id: string }[] }).items.map((i) => i.id);
    expect(seed).toEqual(web);
  });

  it("change and animate are described with their fields and ranges, and a field outside them is refused", async () => {
    const cat = await t.app.get(StudioAiService).catalogue();
    const text = buildInstruction(cat);
    for (const w of ["opacity 0 to 100", "turn -180 to 180", "size 8 to 240", "align start | center | end", "delay 0 to 12000", "ease soft", "loop: {kind: float", "scroll: {kind: parallax"]) expect(text).toContain(w);
    const a = { said: ["Moved it."], ops: [{ op: "change", scene: "cover", id: "a1", set: { x: 40, opacity: 80 } }, { op: "animate", scene: "cover", layer: "a1", set: { delay: 300, loop: { kind: "float", amount: 120 } } }] };
    const c = await creator(10);
    t.ai.queue(json(a));
    expect((await post(c, "/ai/studio-draft", { prompt: ASK })).status).toBe(200);
    for (const [bad, code] of [
      [{ op: "change", scene: "cover", id: "a1", set: { opacity: 900 } }, "ops[0].set.opacity must be 0 to 100"],
      [{ op: "change", scene: "cover", id: "a1", set: { sparkle: 1 } }, "ops[0].set.<field> unknown"],
      [{ op: "animate", scene: "cover", layer: "a1", set: { loop: { kind: "wobble" } } }, "ops[0].set.loop.kind"],
      [{ op: "change", scene: "nowhere", id: "a1", set: {} }, "ops[0].scene unknown"],
    ] as const) expect((await refusedReason({ said: ["x."], ops: [bad] })).reason).toContain(code);
  });
});

describe("P-ST1 2: the reason and the log hold only codes and paths", () => {
  it("a made-up base and a scene id that is the creator's sentence never reach the row or the log", async () => {
    const warn = jest.spyOn(Logger.prototype, "warn").mockImplementation(() => undefined);
    try {
      const bad = { said: ["x."], base: "../../etc/passwd", scenes: { "Warm and golden for my wife's birthday please": { tempo: "calm" } }, ops: [{ op: "change", scene: "Warm and golden", id: "a", set: {} }] };
      const { reason } = await refusedReason(bad);
      expect(reason).toMatch(/^refused: base unknown; scenes\.<id> unknown scene id/);
      for (const w of ["etc", "passwd", "Warm", "golden", "wife"]) expect(reason).not.toContain(w);
      const logged = warn.mock.calls.map((x) => String(x[0])).join("\n");
      expect(logged).toContain("failed: refused: base unknown");
      expect(logged).not.toContain("refused: refused");
      for (const w of ["etc", "passwd", "golden", "wife"]) expect(logged).not.toContain(w);
    } finally {
      warn.mockRestore();
    }
  });

  it("keys are masked broadly: sk-, x-api-key, Bearer, authorization and a configured secret", () => {
    process.env.ST1_TEST_SECRET = "configured-secret-value-9";
    try {
      const m = maskSecrets("sk-ant-api03-AAAA x-api-key: abc123 Bearer tok.en-1 authorization=Basic zzz and configured-secret-value-9 {\"api_key\":\"q1\"}");
      for (const w of ["sk-ant", "abc123", "tok.en", "zzz", "configured-secret", "q1"]) expect(m).not.toContain(w);
      expect(m).toContain("[hidden]");
    } finally {
      delete process.env.ST1_TEST_SECRET;
    }
  });

  it("a provider failure keeps who answered, the status and the error type, nothing of its body", async () => {
    const c = await creator(10);
    const spy = jest.spyOn(t.app.get(AiWritingPort), "write");
    try {
      spy.mockRejectedValueOnce(new Error('anthropic answered 401: {"type":"error","error":{"type":"authentication_error","message":"invalid x-api-key: sk-ant-LEAK Bearer abc"}} ' + ASK));
      expect((await post(c, "/ai/studio-draft", { prompt: ASK })).status).toBe(502);
    } finally {
      spy.mockRestore();
    }
    const reason = (await rowsOf(c))[0].reason ?? "";
    expect(reason).toBe("provider error: anthropic answered 401 (error)");
    for (const w of ["LEAK", "Bearer", "x-api-key", "golden"]) expect(reason).not.toContain(w);
  });
});

describe("P-ST1 3: the cost of a request", () => {
  it("the tool schema defines each shape once and the scene ids reference it", async () => {
    const cat = await t.app.get(StudioAiService).catalogue();
    const text = JSON.stringify(buildSchema(cat));
    expect(text.match(/"tempo"/g)).toHaveLength(1);
    expect(text.match(/"texture"/g)).toHaveLength(1);
    expect(text.match(/"ground2"/g)).toHaveLength(1);
    expect(text.match(/"\$ref":"#\/\$defs\/scene"/g)!.length).toBeGreaterThanOrEqual(16);
    const instruction = buildInstruction(cat);
    console.log(`P-ST1 tokens: instruction ${instruction.length} chars (~${Math.ceil(instruction.length / 4)}), schema ${text.length} chars (~${Math.ceil(text.length / 4)}), together ~${Math.ceil((instruction.length + text.length) / 4)}`);
    expect(text.length).toBeLessThan(12_000);
  });

  const big = { ...doc, art: Array.from({ length: 150 }, (_, i) => ({ id: `art-${i}`, name: "x".repeat(40) })), poster: { frame: "cover", pad: "q".repeat(500) }, scenes: { cover: { tempo: "calm" }, ending: { tempo: "quick" }, letter: { texture: "grain", pad: "z".repeat(3000) } } };
  it("a change about one scene sends that scene and the theme, not the whole saved style", async () => {
    const c = await creator(10);
    const before = t.ai.requests.length;
    await post(c, "/ai/studio-change", { instruction: "warmer", style: big, target: { scene: "cover" } });
    const p = t.ai.requests[before].prompt;
    expect(p).toContain("\"cover\"");
    for (const w of ["art-1", "\"ending\"", "\"letter\"", "zzzz", "qqqq"]) expect(p).not.toContain(w);
    expect(p).toContain("\"theme\"");
  });

  it("a change about the whole style sends the whole style", async () => {
    const c = await creator(10);
    const before = t.ai.requests.length;
    await post(c, "/ai/studio-change", { instruction: "warmer", style: big, target: {} });
    const p = t.ai.requests[before].prompt;
    for (const w of ["art-1", "\"ending\"", "\"letter\""]) expect(p).toContain(w);
  });

  it("a draft from a saved style sends its look, not its scenes or art", async () => {
    const c = await creator(10, "open");
    const made = await post(c, "/studio/styles", { style: big });
    expect(made.status).toBe(201);
    await db.creatorState.update({ where: { accountId: c.id }, data: { plan: "creator" } });
    const before = t.ai.requests.length;
    const r = await post(c, "/ai/studio-change", { instruction: "warmer", styleId: made.body.id, target: { scene: "cover" } });
    expect(r.status).toBe(200);
    expect(t.ai.requests[before].prompt).not.toContain("zzzz");
    expect(t.ai.requests[before].prompt).not.toContain("art-1");
  });
});

describe("P-ST1 4: bounds the UI has", () => {
  it.each([
    ["scale 9999", { theme: { scale: 9999 } }, "theme.scale must be 0.85 to 1.3"],
    ["track -500", { theme: { track: -500 } }, "theme.track must be -0.04 to 0.3"],
    ["a long display", { theme: { display: "x".repeat(100) } }, "theme.display must be at most 40 characters"],
    ["a long tag", { tags: { mood: ["w".repeat(200)] } }, "tags.mood must be a list of at most 12 words of 40 characters"],
    ["a long palette", { tags: { palette: "p".repeat(200) } }, "tags.palette must be at most 40 characters"],
  ])("%s is refused with its path", async (_n, part, code) => {
    expect((await refusedReason({ said: ["x."], base: "bloom", ...part })).reason).toContain(code);
  });

  it("the UI's own ends are accepted", async () => {
    const c = await creator(10);
    t.ai.queue(json({ said: ["Set."], base: "bloom", theme: { scale: 1.3, track: -0.04, display: "serif" } }));
    expect((await post(c, "/ai/studio-draft", { prompt: ASK })).status).toBe(200);
  });
});
