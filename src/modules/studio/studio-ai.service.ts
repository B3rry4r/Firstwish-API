import { HttpStatus, Inject, Injectable, Logger, OnApplicationBootstrap, OnModuleInit } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { lockAccount } from "../../common/db/account-lock";
import { PrismaService } from "../../common/db/prisma.service";
import type { Env } from "../../common/env/env";
import { AppError } from "../../common/errors/app-error";
import { Clock } from "../../common/ports/clock.port";
import { isPortTimeout } from "../../common/ports/time-limit";
import { AiWritingPort } from "../../common/ports/ai.port";
import { IdGenerator } from "../../common/ports/ids.port";
import type { StyleChange } from "../../contracts";
import { JobsService, type JobContext, type JobResult } from "../jobs/jobs.service";
import { askAiChecked, type Checked, type Problem } from "./ai-call";
import { CreatorStateService } from "./creator-state.service";
import { StudioStylesService } from "./studio-styles.service";
import { bankEntries, buildInstruction, buildSchema, chaptersOf, listProblems, safePath, setsOf, TOOL_DESCRIPTION, TOOL_NAME, type Catalogue } from "./studio-ai-prompt";
import { contrastProblems, type ContrastContext } from "./studio-contrast";
import { cleanDoc, isObj, json, MAX_DOC_BYTES, obj, shapeParts, type Obj, UUID } from "./studio-doc";

/**
 * Whether the AI can answer at all. A live API with no key cannot (the env check refuses to start without one, so this is the
 * belt for a key removed at run time); the stand-in is a test provider and answers only what a test queued for it.
 */
export class AiAvailability {
  constructor(private readonly env: Pick<Env, "PROVIDERS" | "ANTHROPIC_API_KEY">) {}
  available(): boolean {
    return this.env.PROVIDERS === "standin" || (this.env.ANTHROPIC_API_KEY ?? "").trim() !== "";
  }
}
export const AI_AVAILABILITY = Symbol("AI_AVAILABILITY");

/** XX2: an AI request with no answer after this long is failed and its credits come back (the sweep). */
export const AI_WAIT_MS = 5 * 60_000;
const AI_SWEEP_EVERY_MS = 60_000;
/** The sweep is a job of the checks' kind (the registry's jobs list has no kind of its own for it), told apart by its subject key. */
export const AI_SWEEP_KIND = "style-level-review";
export const AI_SWEEP_KEY = "ai-sweep:all";
const AI_SWEEP_PREFIX = "ai-sweep:";

const MAX_WORDS = 2000;
const MAX_TOKENS = 16_000;
/** One attempt may take two minutes (the fetch and the ai port limit); two attempts end inside AI_WAIT_MS. */
const ATTEMPT_MS = 120_000;

const DESIGN_KEYS = ["name", "base", "brief", "theme", "scenes", "art", "made", "tags", "still", "fallback", "poster", "holds", "ending", "opening", "piece", "sound", "soundSet", "moments", "style"];

type Kind = "studio_draft" | "studio_change";

interface Plan {
  kind: Kind;
  cost: number;
  /** What goes into the AiRequest row. */
  row: { ask?: string; instruction?: string; prompt?: string; description?: string; base?: string; made?: Prisma.InputJsonValue; target?: Prisma.InputJsonValue };
  /** The text sent to the provider: the style document and the creator's words, nothing else (T-74, R13). */
  prompt: string;
  /** What the colour check knows: the style a change is about and the request's own target. */
  ctx?: ContrastContext;
}

const words = (v: unknown, field: string, max: number): string => {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") throw AppError.validation({ [field]: "Must be text." });
  const t = v.trim();
  if (t.length > max) throw AppError.validation({ [field]: `At most ${max} characters.` });
  return t;
};

function designOf(doc: Obj): Obj {
  const out: Obj = {};
  for (const k of DESIGN_KEYS) if (doc[k] !== undefined && doc[k] !== null) out[k] = doc[k];
  return out;
}

/** What a change about ONE scene needs: the scene set, the look, who it is for and that scene's own edits; not the other scenes, the art list or the rest. */
const SCENE_KEYS = ["name", "base", "theme", "made", "tags"];
function sceneDesignOf(doc: Obj, scene: string): Obj {
  const out: Obj = {};
  for (const k of SCENE_KEYS) if (doc[k] !== undefined && doc[k] !== null) out[k] = doc[k];
  const scenes = obj(doc.scenes);
  if (isObj(scenes[scene])) out.scenes = { [scene]: scenes[scene] };
  return out;
}

/** What a draft needs of a style it starts from: its name, scene set, look and who it is for (the scenes are not sent: the draft answers its own). */
const START_KEYS = ["name", "base", "theme", "made", "tags", "brief"];
function startDesignOf(doc: Obj): Obj {
  const out: Obj = {};
  for (const k of START_KEYS) if (doc[k] !== undefined && doc[k] !== null) out[k] = doc[k];
  return out;
}

/**
 * The change request's target: the scene and layer asked about, the scene's real layers (id, kind, name, whether it is the title)
 * and the colours drawn now. Cut to what the instruction says it holds, each text short, so nothing else rides to the provider.
 */
export function cleanTarget(raw: unknown): Obj {
  const t = isObj(raw) ? raw : {};
  const out: Obj = {};
  for (const k of ["scene", "layer"]) if (typeof t[k] === "string" && t[k]) out[k] = t[k].slice(0, 80);
  if (Array.isArray(t.layers)) {
    out.layers = t.layers.filter(isObj).slice(0, 40).map((l) => {
      const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
      const o: Obj = { id: str(l.id, 80), kind: str(l.kind, 20), name: str(l.name, 60) };
      if (l.title === true) o.title = true;
      if (l.added === true) o.added = true;
      if (typeof l.text === "string") o.text = l.text.slice(0, 60);
      if (typeof l.size === "number" && Number.isFinite(l.size)) o.size = l.size;
      return o;
    });
  }
  if (isObj(t.look)) {
    const look: Obj = {};
    for (const k of ["ground", "ink", "muted", "accent"]) if (typeof t.look[k] === "string" && /^#[0-9a-fA-F]{6}$/.test(t.look[k])) look[k] = t.look[k];
    out.look = look;
  }
  return out;
}

/** What the AI says is plain text: a short sentence, no markup. */
const plain = (v: unknown): v is string => typeof v === "string" && v.trim() !== "" && v.length <= 500 && !/[<>]/.test(v);

/**
 * The AI's answer as a StyleChange, or the problems that refuse it (in words, for the next ask). The parts it changes go through the same
 * shape check as a save (SA3); `said` is plain text; with the catalogue, a scene set, scene id, theme colour or op outside the lists refuses.
 */
export function checkChange(text: string, cat?: Catalogue, ctx?: ContrastContext): Checked<Omit<StyleChange, "credits">> {
  const known: Catalogue = cat ?? { sets: [], chapters: [], bank: [] };
  const P = (code: string, hint?: string): Problem => ({ code, hint: hint ?? code });
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return { problems: [P("answer not one JSON object", "The answer was not one JSON object.")] };
  let v: unknown;
  try {
    v = JSON.parse(text.slice(start, end + 1));
  } catch {
    return { problems: [P("answer not valid JSON", "The answer was not valid JSON.")] };
  }
  if (!isObj(v)) return { problems: [P("answer not one JSON object", "The answer was not one JSON object.")] };
  const problems: Problem[] = [];
  if (!Array.isArray(v.said) || v.said.length < 1 || v.said.length > 5 || !v.said.every(plain)) problems.push(P("said invalid", "`said` must be a list of one to three short plain sentences (text only, no < or >, at most 500 characters each)."));
  if (v.ops !== undefined && (!Array.isArray(v.ops) || v.ops.length > 50 || !v.ops.every(isObj))) problems.push(P("ops invalid", "`ops` must be a list of at most 50 objects."));
  const parts: Obj = {};
  for (const [k, m] of Object.entries(shapeParts(v, "answer", parts))) problems.push(P(safePath(k, known), `${k}: ${m}`));
  if (v.base !== undefined && (typeof v.base !== "string" || !v.base.trim() || v.base.length > 80)) problems.push(P("base invalid", "`base` must be the slug of a scene set."));
  if (cat) problems.push(...listProblems(v, cat));
  // ST5: no text left unreadable on its ground (only when nothing else is wrong: the colours of a refused answer mean nothing)
  if (cat && !problems.length) problems.push(...contrastProblems(v, ctx ?? {}));
  if (problems.length) return { problems: problems.slice(0, 12) };
  const out: Omit<StyleChange, "credits"> = { said: (v.said as string[]).map((s) => s.trim()) };
  if (v.base !== undefined) out.base = (v.base as string).trim();
  if (parts.theme !== undefined) out.theme = parts.theme;
  if (parts.scenes !== undefined) out.scenes = parts.scenes as Record<string, unknown>;
  if (parts.made !== undefined) out.made = parts.made;
  if (parts.tags !== undefined) out.tags = parts.tags;
  if (v.ops !== undefined) out.ops = v.ops as Obj[];
  if (Buffer.byteLength(JSON.stringify(out), "utf8") > MAX_DOC_BYTES) return { problems: [P("answer too big", "The answer is too big.")] };
  return { value: out };
}

/** The answer as a StyleChange, or null when it is refused. */
export function parseChange(text: string, cat?: Catalogue): Omit<StyleChange, "credits"> | null {
  const c = checkChange(text, cat);
  return "value" in c ? c.value : null;
}

/** What a failure is, for the log and the request row: never the creator's words, never a key. */
export function reasonOf(failure: unknown, problems: Problem[]): { kind: "timeout" | "provider" | "refused"; reason: string } {
  if (failure !== null && failure !== undefined) {
    if (isPortTimeout(failure)) return { kind: "timeout", reason: "timeout: the provider did not answer in time" };
    // who answered, with what status, and the provider's own error type and message (cut short, keys blanked)
    const m = failure instanceof Error ? failure.message : "";
    const who = /^([a-z]+) answered (\d{3})(?:: ([\s\S]*))?/.exec(m);
    const rest = (who?.[3] ?? "").replace(/\s+/g, " ").trim();
    // an adapter gives "type: message"; a raw JSON body (which may echo a request) gives only its first error type
    const detail = rest.startsWith("{") ? (/"type"\s*:\s*"([a-z_]{3,40})"/.exec(rest)?.[1] ?? "") : /^[a-z_]{3,40}: /.test(rest) ? rest.slice(0, 200) : "";
    return { kind: "provider", reason: maskSecrets(`provider error: ${who ? `${who[1]} answered ${who[2]}${detail ? ` (${detail})` : ""}` : "no readable answer"}`) };
  }
  return { kind: "refused", reason: `refused: ${problems.map((p) => maskSecrets(p.code)).join("; ")}`.slice(0, 600) };
}

/** The secret-looking text of a line blanked: keys (sk-...), x-api-key and authorization headers, Bearer tokens, and the value of any secret the process is configured with. */
export function maskSecrets(text: string, extra: readonly string[] = []): string {
  let t = text;
  const configured = Object.entries(process.env).filter(([k, v]) => /KEY|SECRET|TOKEN|PASSWORD|PASSPHRASE/i.test(k) && (v ?? "").length >= 8).map(([, v]) => v as string);
  for (const s of [...configured, ...extra]) if (s.length >= 8) t = t.split(s).join("[hidden]");
  return t
    .replace(/\b(?:sk|pk|rk|re)[_-][A-Za-z0-9_-]{6,}/g, "[hidden]")
    .replace(/(x-api-key|api[_-]?key|authorization|auth[_-]?token|secret|password)(["']?\s*[:=]\s*["']?)(?:(?:Basic|Bearer|Token|Key)\s+)?[^\s"',;}]+/gi, "$1$2[hidden]")
    .replace(/Bearer\s+[^\s"',;}]+/gi, "Bearer [hidden]")
    // a bare hex string (a key, a hash, a request id of 32 or more digits) has no label to find it by
    .replace(/\b[0-9a-fA-F]{32,}\b/g, "[hidden]");
}

/**
 * Studio AI: a full draft costs the book's `costs.draft` credits, a change `costs.change` (T-22). Credits are drawn in one
 * statement BEFORE the call and given back if the provider fails or times out; the call runs outside any transaction, through the AI
 * port only (which has its own time limit). With no key the route answers 503 and nothing is spent. The request holds the style
 * document and the creator's own words only: no customer photo, no customer words, no audio (T-74, R13).
 */
@Injectable()
export class StudioAiService implements OnModuleInit, OnApplicationBootstrap {
  private readonly log = new Logger(StudioAiService.name);

  constructor(
    private readonly db: PrismaService,
    private readonly clock: Clock,
    private readonly jobs: JobsService,
    private readonly ai: AiWritingPort,
    private readonly ids: IdGenerator,
    private readonly state: CreatorStateService,
    private readonly styles: StudioStylesService,
    @Inject(AI_AVAILABILITY) private readonly availability: AiAvailability,
  ) {}

  /** Not in tests (specs share one database); a spec calls registerAll() and runs the sweep with `only`. */
  onModuleInit(): void {
    if (process.env.NODE_ENV !== "test") this.registerAll();
  }

  onApplicationBootstrap(): void {
    if (process.env.NODE_ENV === "test") return;
    this.jobs.schedule(AI_SWEEP_KIND, this.clock.now(), AI_SWEEP_KEY).catch((e: unknown) => this.log.error(`could not schedule the AI sweep: ${String(e)}`));
  }

  registerAll(): void {
    this.jobs.registerSubject(AI_SWEEP_KIND, AI_SWEEP_PREFIX, (c) => this.sweepJob(c));
  }

  private async sweepJob(c: JobContext): Promise<JobResult> {
    const swept = await this.sweepStale();
    return { changed: { swept }, again: new Date(c.now.getTime() + AI_SWEEP_EVERY_MS) };
  }

  /**
   * XX2: every Studio AI request still waiting after five minutes is marked failed and its credits come back, each in the one
   * transaction that marks it (a crash loses no credit; a second run finds nothing waiting and gives nothing). Answers how many.
   */
  async sweepStale(): Promise<number> {
    const cutoff = new Date(this.clock.now().getTime() - AI_WAIT_MS);
    return this.db.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<{ accountId: string; credits: number }[]>`
        UPDATE ai_request SET status = 'failed', reason = 'timeout: no answer in five minutes'
         WHERE id IN (SELECT id FROM ai_request WHERE status = 'queued' AND kind IN ('studio-draft', 'studio-change') AND "createdAt" <= ${cutoff}
                       ORDER BY "createdAt", id LIMIT 200 FOR UPDATE SKIP LOCKED)
        RETURNING "accountId"::text AS "accountId", "creditsSpent" AS credits`;
      for (const r of rows) await this.state.giveBack(tx, r.accountId, r.credits);
      return rows.length;
    });
  }

  /** E-15 */
  async change(accountId: string, body: { ask?: string; instruction?: string; style?: unknown; styleId?: string; target?: Record<string, unknown> }): Promise<StyleChange> {
    this.requireAvailable();
    const instruction = words(body.instruction, "instruction", 240);
    const ask = words(body.ask, "ask", MAX_WORDS);
    if (!instruction && !ask) throw AppError.validation({ instruction: "Say what you want changed." });
    const doc = await this.styleOf(accountId, body.style, body.styleId);
    const target = cleanTarget(body.target);
    const cost = (await this.state.rules(this.db)).costChange;
    return this.run(accountId, {
      kind: "studio_change",
      cost,
      row: { ask, instruction, target: json(target) },
      ctx: { doc, target },
      prompt: JSON.stringify({ task: "change", ...(typeof target.scene === "string" && target.scene ? { scene: target.scene, style: sceneDesignOf(doc, target.scene) } : { style: designOf(doc) }), target, instruction, ask }),
    });
  }

  /** E-16 */
  async draft(accountId: string, body: { base?: string; description?: string; made?: unknown; prompt?: string; styleId?: string }): Promise<StyleChange> {
    this.requireAvailable();
    const prompt = words(body.prompt, "prompt", MAX_WORDS);
    const description = words(body.description, "description", MAX_WORDS);
    if (!prompt && !description) throw AppError.validation({ prompt: "Describe the style you want." });
    const base = words(body.base, "base", 80);
    if (body.styleId !== undefined && !UUID.test(body.styleId)) throw AppError.notFound("No style has this id.");
    const made = isObj(body.made) ? body.made : {};
    let start: Obj = {};
    if (body.styleId) start = startDesignOf(await this.styleOf(accountId, undefined, body.styleId));
    const cost = (await this.state.rules(this.db)).costDraft;
    return this.run(accountId, {
      kind: "studio_draft",
      cost,
      row: { prompt, description, base, made: json(made) },
      prompt: JSON.stringify({ task: "draft", base, made, start, prompt, description }),
    });
  }

  private requireAvailable(): void {
    if (!this.availability.available()) throw new AppError(HttpStatus.SERVICE_UNAVAILABLE, "ai_unavailable", "The AI helper is not available right now. Nothing was spent.");
  }

  /** The style the words are about: the document sent, or the creator's own stored one (another creator's is 404). */
  private async styleOf(accountId: string, sent: unknown, styleId: string | undefined): Promise<Obj> {
    if (styleId !== undefined) {
      if (!UUID.test(styleId)) throw AppError.notFound("No style has this id.");
      const row = await this.db.studioStyle.findFirst({ where: { id: styleId, accountId } });
      if (!row) throw AppError.notFound("No style has this id.");
      if (sent === undefined) return obj(row.document);
    }
    if (sent === undefined) throw AppError.validation({ style: "Send the style, or the id of one of yours." });
    return cleanDoc(sent);
  }

  /** The scene sets and chapter kinds the catalogue holds now: what the instruction and the schema are built from. */
  async catalogue(): Promise<Catalogue> {
    const [templates, chapters, styles] = await Promise.all([this.db.template.findMany(), this.db.chapterSpec.findMany({ select: { type: true } }), this.db.style.findMany({ where: { packaged: true }, select: { slug: true, kinds: true, occasions: true } })]);
    return { sets: setsOf(templates, styles), chapters: chaptersOf(chapters), bank: bankEntries() };
  }

  private async run(accountId: string, plan: Plan): Promise<StyleChange> {
    const cat = await this.catalogue();
    // 1. one short transaction: the limit and the credits are checked BEFORE any credit goes out, then the credits go in ONE statement
    // and the request is written with them.
    const id = this.ids.id();
    await this.db.$transaction(async (tx) => {
      await lockAccount(tx, accountId);
      if (plan.kind === "studio_draft") await this.styles.assertRoomForNewDraft(tx, accountId);
      const left = await this.state.draw(tx, accountId, plan.cost);
      if (left === null) throw new AppError(HttpStatus.PAYMENT_REQUIRED, "credits_needed", `This needs ${plan.cost} credit${plan.cost === 1 ? "" : "s"}. Buy a credit pack to go on.`);
      await tx.aiRequest.create({ data: { id, accountId, kind: plan.kind, creditsSpent: plan.cost, status: "queued", model: "pending", createdAt: this.clock.now(), ...plan.row } });
    });
    // 2. the provider call (a forced tool with a schema; one more ask on a refusal), outside any transaction (the port holds its own time limit).
    const asked = await askAiChecked(
      this.ai,
      { system: buildInstruction(cat), prompt: plan.prompt, maxTokens: MAX_TOKENS, effort: "medium", timeoutMs: ATTEMPT_MS, tool: { name: TOOL_NAME, description: TOOL_DESCRIPTION, schema: buildSchema(cat) } },
      (text) => checkChange(text, cat, plan.ctx),
    );
    const change = asked.value;
    const model = asked.model;
    const failure = asked.failure;
    // 3. the answer is kept, or the credits come back.
    if (change) {
      const out = change;
      const credits = await this.db.$transaction(async (tx) => {
        // the sweep may have failed this request and given its credits back while the provider was slow: then there is no answer to keep
        const kept = await tx.aiRequest.updateMany({ where: { id, status: "queued" }, data: { status: "done", model, output: json(out as unknown as Obj) } });
        return kept.count ? this.state.balance(tx, accountId) : null;
      });
      if (credits !== null) return { ...out, credits };
      throw new AppError(HttpStatus.BAD_GATEWAY, "ai_failed", "The AI helper took too long. Your credits are back.");
    }
    const why = reasonOf(failure, asked.problems);
    this.log.warn(`studio ai request ${id} (${plan.kind}) failed: ${why.reason} (asked ${asked.attempts}x, ${asked.elapsedMs.join(" ms, ")} ms)`);
    await this.refund(accountId, id, plan.cost, why.reason);
    if (failure && isPortTimeout(failure)) throw failure;
    throw new AppError(HttpStatus.BAD_GATEWAY, "ai_failed", "The AI helper could not answer. Your credits are back.");
  }

  /** Marks the request failed and gives its credits back, once: a second call (a retry) finds it already failed and gives nothing. */
  async refund(accountId: string, requestId: string, cost: number, reason?: string): Promise<void> {
    await this.db.$transaction(async (tx) => {
      const hit = await tx.$queryRaw<{ id: string }[]>`UPDATE ai_request SET status = 'failed', reason = ${reason ?? null} WHERE id = ${requestId}::uuid AND status = 'queued' RETURNING id::text AS id`;
      if (hit.length) await this.state.giveBack(tx, accountId, cost);
    });
  }
}
