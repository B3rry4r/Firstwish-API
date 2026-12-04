import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { AnthropicWriting } from "../../../common/ports/adapters/anthropic.adapter";
import type { WriteRequest } from "../../../common/ports/ai.port";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { ownDatabase } from "../../../../test/kit/own-db";
import { tag } from "../../staff-accounts/tests/staff-kit";
import { RUN } from "../../../../test/kit/unique";
import { askAiChecked } from "../ai-call";
import { reasonOf } from "../studio-ai.service";

/** P2-ST1 round 2: the real Studio draft request, built by the service and sent through the real adapter to a fake fetch (nothing leaves the machine). */
const ROOT = join(__dirname, "../../../..");
const NOW = new Date("2026-12-04T09:00:00.000Z");
const ids = new UuidV7Maker();
type Body = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const own = ownDatabase("p2st1");
let t: TestApp;
let db: PrismaService;
let seq = 0;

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

const KEY = "sk-ant-TESTKEY123456";
function fake(status: number, json: unknown) {
  const calls: { url: string; body: Body; headers: Record<string, string> }[] = [];
  const spy = jest.spyOn(globalThis, "fetch").mockImplementation((url, init) => {
    calls.push({ url: url as string, body: JSON.parse(init?.body as string), headers: init?.headers as Record<string, string> });
    return Promise.resolve(new Response(JSON.stringify(json), { status, headers: { "content-type": "application/json" } }));
  });
  return { calls, restore: () => spy.mockRestore() };
}
const adapter = () => new AnthropicWriting(KEY, "claude-sonnet-5-5", "http://provider.test");
const TOOL = { name: "t", description: "d", schema: { type: "object" } };
const asked = (extra: Partial<WriteRequest> = {}): WriteRequest => ({ prompt: "p", maxTokens: 100, tool: TOOL, ...extra });
const ok = (content: unknown[], extra: Body = {}) => ({ model: "claude-sonnet-5-5", content, stop_reason: "end_turn", ...extra });

async function studioRequest(): Promise<WriteRequest> {
  const id = ids.next();
  await db.account.create({ data: { id, contact: `p2st1-${RUN}-${++seq}@example.com`, handle: `p2${tag()}`, sides: ["person", "creator"] as never, lastSide: "creator" } });
  await db.creator.create({ data: { id: ids.next(), accountId: id, name: "Maker" } });
  const token = `c-${tag()}`;
  t.tokens.set(token, { kind: "user", accountId: id, sides: ["person", "creator"] as never });
  await db.creatorState.create({
    data: { id: ids.next(), accountId: id, plan: "creator", credits: 10, reviewsLeft: 1, extraReviews: 0, packs: 0, renews: null, periodEndsAt: new Date(NOW.getTime() + 20 * 86_400_000), on: true, signed: false },
  });
  const before = t.ai.requests.length;
  const r = await t.http().post("/v1/ai/studio-draft").set({ Authorization: `Bearer ${token}` }).send({ prompt: "Warm and golden" });
  expect(r.status).toBe(200);
  return t.ai.requests[before];
}

describe("the real Studio draft request, through the real adapter", () => {
  it("is a body the provider accepts: auto tool choice, no sampling or thinking switches, room, effort, resolvable refs, plain JSON", async () => {
    const req = await studioRequest();
    const f = fake(200, ok([{ type: "tool_use", name: req.tool?.name, input: { said: ["x"] } }]));
    try {
      await adapter().write(req);
    } finally {
      f.restore();
    }
    const raw = JSON.stringify(f.calls[0].body);
    const b = f.calls[0].body;
    expect(JSON.parse(raw)).toEqual(b);
    expect(["tool", "any"]).not.toContain(b.tool_choice?.type);
    for (const k of ["temperature", "top_p", "top_k"]) expect(b).not.toHaveProperty(k);
    expect(raw).not.toContain("budget_tokens");
    expect(b.thinking?.type).not.toBe("disabled");
    expect(b.max_tokens).toBeGreaterThanOrEqual(8000);
    expect(["low", "medium", "high"]).toContain(b.output_config?.effort);
    expect(b.system).toContain(`Answer only by calling the tool ${req.tool?.name} once.`);
    const schema = b.tools[0].input_schema as { $defs: Record<string, unknown> };
    const refs = [...JSON.stringify(schema).matchAll(/"\$ref":"#\/\$defs\/([^"]+)"/g)].map((m) => m[1]);
    expect(refs.length).toBeGreaterThan(0);
    for (const name of refs) expect(schema.$defs).toHaveProperty(name);
    expect(f.calls[0].headers["x-api-key"]).toBe(KEY);
  });

  it("a Studio attempt may take two minutes and two attempts end inside the wait", async () => {
    const req = await studioRequest();
    expect(req.timeoutMs).toBe(120_000);
    expect(2 * (req.timeoutMs ?? 0)).toBeLessThan(5 * 60_000);
  });
});

describe("the Anthropic adapter's answers", () => {
  const run = async (status: number, json: unknown, req = asked()) => {
    const f = fake(status, json);
    try {
      return await adapter().write(req);
    } finally {
      f.restore();
    }
  };
  it("a tool_use answer is the tool's input", async () => {
    expect((await run(200, ok([{ type: "thinking" }, { type: "tool_use", input: { a: 1 } }]))).text).toBe('{"a":1}');
  });
  it("no tool_use but one JSON object in the text: that object", async () => {
    expect((await run(200, ok([{ type: "text", text: '{"a":2}' }]))).text).toBe('{"a":2}');
  });
  it("no tool_use and words that are not one JSON object: empty, so the checker lists the problem", async () => {
    expect((await run(200, ok([{ type: "text", text: "Here you go: {a" }]))).text).toBe("");
    expect((await run(200, ok([]))).text).toBe("");
  });
  it("max_tokens is cut_off; a refusal is model_refused with its category", async () => {
    expect(await run(200, ok([{ type: "tool_use", input: { a: 1 } }], { stop_reason: "max_tokens" }))).toMatchObject({ text: "", stop: { code: "cut_off" } });
    expect(await run(200, ok([], { stop_reason: "refusal", stop_details: { category: "cyber" } }))).toMatchObject({ text: "", stop: { code: "model_refused", detail: "cyber" } });
  });
  it("a stop is not asked again, and its problem code is kept as the reason", async () => {
    const f = fake(200, ok([], { stop_reason: "max_tokens" }));
    try {
      const a = await askAiChecked(adapter(), asked(), () => ({ problems: [] }));
      expect(a.attempts).toBe(1);
      expect(f.calls.length).toBe(1);
      expect(reasonOf(a.failure, a.problems).reason).toBe("refused: cut_off");
      expect(a.elapsedMs.length).toBe(1);
    } finally {
      f.restore();
    }
  });
  it("a 400 body gives a reason with the type and the message, short and with the key blanked", async () => {
    const f = fake(400, { type: "error", error: { type: "invalid_request_error", message: `tool_choice is not allowed. key ${KEY} ${"x".repeat(400)}` } });
    try {
      const a = await askAiChecked(adapter(), asked(), () => ({ problems: [] }));
      const why = reasonOf(a.failure, a.problems);
      expect(why.kind).toBe("provider");
      expect(why.reason).toContain("anthropic answered 400 (invalid_request_error: tool_choice is not allowed.");
      expect(why.reason).not.toContain(KEY);
      expect(why.reason).toContain("[hidden]");
      expect(why.reason.length).toBeLessThan(300);
      expect(a.attempts).toBe(1);
    } finally {
      f.restore();
    }
  });
  it("the ping gives the model room to think and a short limit, and says ok on a word", async () => {
    const f = fake(200, ok([{ type: "text", text: "ok" }]));
    try {
      expect(await adapter().ping()).toEqual({ state: "ok" });
    } finally {
      f.restore();
    }
    expect(f.calls[0].body.max_tokens).toBeGreaterThanOrEqual(64);
  });
});
