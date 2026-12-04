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
import { StudioAiService } from "../studio-ai.service";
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
