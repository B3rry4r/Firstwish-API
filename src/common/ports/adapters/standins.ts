import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { appendFileSync, chmodSync, closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EnvError } from "../../env/env";
import { CleanInput, CleanResult, ImageSizesPort, MAX_SOURCE_BYTES, ResizeInput } from "../image-sizes.port";
import { SharpImageSizes } from "./sharp-image-sizes.adapter";
import { ClipLengthInput, ClipLengthPort } from "../clip-length.port";
import { MAX_MEDIA_BYTES, MediaCleanInput, MediaCleanPort, MediaCleanResult } from "../media-clean.port";
import { containerLengthMs } from "./clip-container";
import { Money } from "../../money/money";
import { AiWritingPort, WriteRequest, WriteResult } from "../ai.port";
import { EmailPort, OutgoingEmail, ReceivedEmail, SentEmail } from "../email.port";
import { CardAuthorization, ChargeSaved, PaymentsPort, PaymentStatus, StartPayment, StartedPayment, VerifiedPayment } from "../payments.port";
import type { ScreeningRule } from "../../env/env";
import { ScreenInput, ScreenResult, UploadScreeningPort } from "../screening.port";
import { hmacSha512Hex, signatureMatches } from "../signature";
import { SignUpload, SignedUpload, StoragePort, StoredObject } from "../storage.port";
import { Clock } from "../clock.port";
import { GoogleAuthorizationRequest, GoogleIdClaims, GoogleIdentityPort } from "../google.port";
import { decodePart } from "./google.adapter";
import { ProviderError } from "./http";
import { PING_STAND_IN, type PortPing } from "../ping";

/*
 * In-process stand-ins for every provider. They never make a network call. Each keeps what it was asked to do,
 * so a test can read it back, and has a few helpers to set up the next answer.
 * Used only with PROVIDERS=standin, which the env check refuses in production.
 */

/** The host every stand-in URL uses. ".invalid" never resolves. */
export const STANDIN_HOST = "standin.invalid";
export const STANDIN_PAYSTACK_SECRET = "standin-paystack-secret";

export class StandinPayments extends PaymentsPort {
  /** FB4: a stand-in calls nothing. */
  ping(): Promise<PortPing> {
    return Promise.resolve(PING_STAND_IN);
  }

  readonly started: StartPayment[] = [];
  private readonly payments = new Map<string, { amount: Money; status: PaymentStatus; paidAt: Date | null; authorization?: CardAuthorization | null; channel?: string | null }>();
  /** G6: the saved-card charges asked of the stand-in, and how the next one ends (a spec sets `chargeAnswer`; "throw" is a provider that cannot be reached). */
  readonly charged: ChargeSaved[] = [];
  chargeAnswer: PaymentStatus | "throw" = "success";

  constructor(
    private readonly clock: Clock,
    readonly secret: string = STANDIN_PAYSTACK_SECRET,
  ) {
    super();
  }

  start(input: StartPayment): Promise<StartedPayment> {
    this.started.push(input);
    this.payments.set(input.reference, { amount: input.amount, status: "pending", paidAt: null });
    return Promise.resolve({
      reference: input.reference,
      authorizationUrl: `https://checkout.${STANDIN_HOST}/${encodeURIComponent(input.reference)}${input.callbackUrl ? `?return=${encodeURIComponent(input.callbackUrl)}` : ""}`,
      accessCode: `standin_${input.reference}`,
    });
  }

  /** Sets how a started payment ends, as the payer would at checkout. `card` is the reusable card Paystack gives back on a card payment. */
  settle(reference: string, status: PaymentStatus, amount?: Money, card?: CardAuthorization | null): void {
    const p = this.payments.get(reference);
    if (!p) throw new Error(`No stand-in payment ${reference}`);
    this.payments.set(reference, { amount: amount ?? p.amount, status, paidAt: status === "success" ? this.clock.now() : null, authorization: card ?? null, channel: card ? "card" : (p.channel ?? null) });
  }

  /** G6: a saved-card charge. The same reference again is the same charge (never a second one), as at Paystack. */
  chargeSaved(input: ChargeSaved): Promise<VerifiedPayment> {
    const had = this.payments.get(input.reference);
    if (!had) {
      this.charged.push(input);
      if (this.chargeAnswer === "throw") return Promise.reject(new Error("stand-in provider cannot be reached"));
      const status = this.chargeAnswer;
      this.payments.set(input.reference, { amount: input.amount, status, paidAt: status === "success" ? this.clock.now() : null, authorization: null, channel: "card" });
    }
    return this.verify(input.reference);
  }

  verify(reference: string): Promise<VerifiedPayment> {
    const p = this.payments.get(reference);
    if (!p) return Promise.reject(new Error(`No stand-in payment ${reference}`));
    return Promise.resolve({ reference, status: p.status, amount: p.amount, paidAt: p.paidAt, authorization: p.authorization ?? null, channel: p.channel ?? null });
  }

  verifySignature(rawBody: Buffer, signature: string | undefined): boolean {
    return signatureMatches(this.secret, rawBody, signature);
  }

  /** The signature Paystack would send for this body. */
  sign(body: string | Buffer): string {
    return hmacSha512Hex(this.secret, body);
  }
}

/**
 * The outbox holds sign-in codes, so it is made for its owner alone (mode 0600, also when the file was there already), and a path
 * that cannot be written (a directory, a folder that is not there, no permission) is a config error when the app starts, not a
 * throw at the first send while the request still answers "sent".
 */
function prepareOutbox(path: string): void {
  const bad = (why: string): never => {
    throw new EnvError([{ name: "STANDIN_MAIL_OUTBOX", problem: `${why}: ${path} must be a file this app can write` }]);
  };
  let fd: number;
  try {
    fd = openSync(path, "a", 0o600);
  } catch (e) {
    return bad((e as NodeJS.ErrnoException).code === "EISDIR" ? "it is a directory" : `it cannot be opened for writing (${(e as NodeJS.ErrnoException).code ?? "error"})`);
  }
  try {
    if (!fstatSync(fd).isFile()) bad("it is not a file");
    chmodSync(path, 0o600);
  } finally {
    closeSync(fd);
  }
}

export class StandinEmail extends EmailPort {
  /** FB4: a stand-in calls nothing. */
  ping(): Promise<PortPing> {
    return Promise.resolve(PING_STAND_IN);
  }

  readonly sent: (OutgoingEmail & { id: string })[] = [];
  private seq = 0;

  /** HK1: when `outbox` names a file, each message is also appended there as one JSON line (to, template, subject, text, at). Unset: nothing is written. */
  constructor(private readonly outbox?: string) {
    super();
    if (outbox) prepareOutbox(outbox);
  }

  send(email: OutgoingEmail): Promise<SentEmail> {
    const repeat = email.idempotencyKey ? this.sent.find((e) => e.idempotencyKey === email.idempotencyKey) : undefined;
    if (repeat) return Promise.resolve({ id: repeat.id });
    const id = `standin-email-${++this.seq}`;
    this.sent.push({ ...email, id });
    if (this.outbox) {
      appendFileSync(this.outbox, `${JSON.stringify({ to: email.to, template: email.template ?? null, subject: email.subject, text: email.text, at: new Date().toISOString() })}\n`, { mode: 0o600 });
    }
    return Promise.resolve({ id });
  }

  /** Received mail the provider "holds", by its id (a test sets it; fetchReceived reads it, YY2). */
  readonly received = new Map<string, ReceivedEmail>();

  fetchReceived(id: string): Promise<ReceivedEmail | null> {
    return Promise.resolve(this.received.get(id) ?? null);
  }

  /** The last email sent to an address. */
  lastTo(to: string): (OutgoingEmail & { id: string }) | undefined {
    return [...this.sent].reverse().find((e) => e.to === to);
  }
}

/** M2: the stand-in storage (test stacks only) holds at most this many bytes in all. */
export const STANDIN_MAX_BYTES = 256 * 1024 * 1024;
const DROPPED_KEEP = 10_000;

/**
 * R6 (proofs only): with STANDIN_STORAGE_DIR the stand-in keeps its objects, the signed-put bindings and the landed marks in files of that folder, so two processes of one
 * test stack (the web process and the render worker) see the same storage. A Map or Set in look only: no cap, no order.
 */
const slot = (dir: string, sub: string, key: string): string => join(dir, sub, createHash("sha256").update(key).digest("hex"));
class FileObjects extends Map<string, { bytes: Buffer; contentType: string }> {
  constructor(private readonly dir: string) {
    super();
    mkdirSync(join(dir, "o"), { recursive: true });
  }
  override get(key: string): { bytes: Buffer; contentType: string } | undefined {
    const f = slot(this.dir, "o", key);
    return existsSync(f) ? { bytes: readFileSync(f), contentType: readFileSync(`${f}.type`, "utf8") } : undefined;
  }
  override set(key: string, v: { bytes: Buffer; contentType: string }): this {
    const f = slot(this.dir, "o", key);
    writeFileSync(`${f}.type`, v.contentType);
    writeFileSync(f, v.bytes);
    return this;
  }
  override delete(key: string): boolean {
    const f = slot(this.dir, "o", key);
    const had = existsSync(f);
    rmSync(f, { force: true });
    rmSync(`${f}.type`, { force: true });
    return had;
  }
  override keys(): MapIterator<string> {
    return new Map<string, never>().keys();
  }
}
class FileBound extends Map<string, { contentType: string; contentLength: number }> {
  constructor(private readonly dir: string) {
    super();
    mkdirSync(join(dir, "b"), { recursive: true });
  }
  override get(key: string): { contentType: string; contentLength: number } | undefined {
    const f = slot(this.dir, "b", key);
    return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as { contentType: string; contentLength: number }) : undefined;
  }
  override set(key: string, v: { contentType: string; contentLength: number }): this {
    writeFileSync(slot(this.dir, "b", key), JSON.stringify(v));
    return this;
  }
}
class FileLanded extends Set<string> {
  constructor(private readonly dir: string) {
    super();
    mkdirSync(join(dir, "l"), { recursive: true });
  }
  override has(key: string): boolean {
    return existsSync(slot(this.dir, "l", key));
  }
  override add(key: string): this {
    writeFileSync(slot(this.dir, "l", key), "1");
    return this;
  }
}

export class StandinStorage extends StoragePort {
  /** FB4: a stand-in calls nothing. */
  ping(): Promise<PortPing> {
    return Promise.resolve(PING_STAND_IN);
  }

  /** Oldest first (a Map keeps the order keys were first set in). Bounded by `maxBytes` in total: see store(). */
  private objects: Map<string, { bytes: Buffer; contentType: string }> = new Map();
  private total = 0;
  /** Keys the cap dropped, so a read can say so instead of "not found" (a key is short; the list is cut at DROPPED_KEEP). */
  private readonly dropped = new Set<string>();
  /** Keys a signed put has already filled: a second put to the same ticket is refused, even after the cap dropped the bytes (L1). */
  private landed: Set<string> = new Set();

  /**
   * `base` is where the urls point. Tests keep the host that never resolves; a stack points it at the API's own
   * /v1/standin-storage route (HP3), which serves the bytes of a stored object for a valid signed url.
   */
  constructor(
    private readonly clock: Clock,
    readonly bucket = "standin-bucket",
    private readonly base = `https://storage.${STANDIN_HOST}`,
    /** Test stacks only: the most bytes the stand-in holds in total (M2). The oldest objects go first. */
    readonly maxBytes = STANDIN_MAX_BYTES,
    /** R6 (proofs only): a folder that holds the storage in files, so two processes share it. */
    dir?: string,
  ) {
    super();
    if (dir) {
      this.objects = new FileObjects(dir);
      this.bound = new FileBound(dir);
      this.landed = new FileLanded(dir);
    }
  }

  /** The one place an object is stored: replaces the key's old bytes, then drops the oldest objects until the total fits the cap. */
  private store(key: string, bytes: Buffer, contentType: string): void {
    const old = this.objects.get(key);
    if (old) {
      this.total -= old.bytes.length;
      this.objects.delete(key); // re-set below, so it counts as the newest
    }
    this.dropped.delete(key);
    this.objects.set(key, { bytes, contentType });
    this.total += bytes.length;
    for (const k of this.objects.keys()) {
      if (this.total <= this.maxBytes || k === key) break;
      this.total -= this.objects.get(k)?.bytes.length ?? 0;
      this.objects.delete(k);
      this.dropped.add(k);
      if (this.dropped.size > DROPPED_KEEP) this.dropped.delete(this.dropped.values().next().value as string);
    }
  }

  private remove(key: string): void {
    const o = this.objects.get(key);
    if (o) this.total -= o.bytes.length;
    this.objects.delete(key);
    this.dropped.delete(key);
  }

  /** True when the cap dropped this object (a read meets "gone", not "never there"). */
  wasDropped(key: string): boolean {
    return this.dropped.has(key);
  }

  /** True when a signed put has filled this key already (the first put is the one kept). */
  hasLanded(key: string): boolean {
    return this.landed.has(key);
  }

  /** What each signed PUT bound (X26): the type and the exact length. */
  bound: Map<string, { contentType: string; contentLength: number }> = new Map();

  private sig(key: string, exp: number, bound = ""): string {
    return createHash("sha256").update(`${key}:${exp}:${bound}`).digest("hex").slice(0, 16);
  }

  signUpload(input: SignUpload): Promise<SignedUpload> {
    const expiresAt = new Date(this.clock.now().getTime() + input.expiresInSeconds * 1000);
    const exp = Math.floor(expiresAt.getTime() / 1000);
    const sig = this.sig(input.key, exp, `${input.contentType}:${input.contentLength}`);
    const url = `${this.base}/${this.bucket}/${encodeURI(input.key)}?expires=${exp}&signature=${sig}`;
    this.bound.set(input.key, { contentType: input.contentType, contentLength: input.contentLength });
    const headers = { "content-type": input.contentType, "content-length": String(input.contentLength) };
    return Promise.resolve({ url, method: "PUT", headers, expiresAt });
  }

  /**
   * The browser's signed PUT, as storage takes it: refused (false, nothing stored) when the type or the length differs from what
   * the signature bound (X26). put() below stores without that check, for a test that sets storage up directly.
   */
  putSigned(key: string, bytes: Buffer, contentType: string): boolean {
    const b = this.bound.get(key);
    if (!b || b.contentType !== contentType || b.contentLength !== bytes.length) return false;
    this.store(key, bytes, contentType);
    this.landed.add(key);
    return true;
  }

  /** HQ3: what a signed PUT url asked for (null when no upload was signed for the key). */
  boundFor(key: string): { contentType: string; contentLength: number } | null {
    return this.bound.get(key) ?? null;
  }

  /**
   * HQ3: the signed PUT as a real storage takes it. The signature binds the key, the expiry, the content type and the exact length,
   * so a wrong, expired or borrowed signature, another kind and another size are each refused and nothing is stored.
   */
  receive(key: string, expires: number, signature: string, contentType: string, bytes: Buffer): { ok: true } | { ok: false; status: number; message: string } {
    if (!Number.isFinite(expires) || expires * 1000 < this.clock.now().getTime()) return { ok: false, status: 403, message: "This upload link has expired." };
    const b = this.bound.get(key);
    if (!b) return { ok: false, status: 403, message: "This upload link is not valid." };
    if (signature !== this.sig(key, expires, `${b.contentType}:${b.contentLength}`)) return { ok: false, status: 403, message: "This upload link is not valid." };
    if (contentType !== b.contentType) return { ok: false, status: 403, message: "The file is not the kind this upload was asked for." };
    if (bytes.length !== b.contentLength) return { ok: false, status: 403, message: "The file is not the size this upload was asked for." };
    if (this.landed.has(key)) return { ok: false, status: 409, message: "This upload already has its file. Ask for a new upload link." };
    this.store(key, bytes, contentType);
    this.landed.add(key);
    return { ok: true };
  }

  signDownload(key: string, expiresInSeconds: number, saveAs?: string): Promise<string> {
    const exp = Math.floor(this.clock.now().getTime() / 1000) + expiresInSeconds;
    /* the name is part of what is signed, as a real store signs the response header: it cannot be changed on the address */
    const as = saveAs ? `&saveAs=${encodeURIComponent(saveAs)}` : "";
    return Promise.resolve(`${this.base}/${this.bucket}/${encodeURI(key)}?expires=${exp}&signature=${this.sig(key, exp, saveAs ? `as:${saveAs}` : "")}${as}`);
  }

  /** True when the signature and expiry are right for a signed read of `key` (whether or not the object is still there). */
  signedRead(key: string, expires: number, signature: string, saveAs = ""): boolean {
    return Number.isFinite(expires) && expires * 1000 >= this.clock.now().getTime() && signature === this.sig(key, expires, saveAs ? `as:${saveAs}` : "");
  }

  /** HP3: the bytes behind a signed download url, or null when the signature is wrong, the url has expired or there is no object. */
  serve(key: string, expires: number, signature: string, saveAs = ""): { bytes: Buffer; contentType: string } | null {
    if (!Number.isFinite(expires) || expires * 1000 < this.clock.now().getTime()) return null;
    if (signature !== this.sig(key, expires, saveAs ? `as:${saveAs}` : "")) return null;
    const o = this.objects.get(key);
    return o ? { bytes: o.bytes, contentType: o.contentType } : null;
  }

  /** Puts an object, as the browser's signed upload would. */
  put(key: string, bytes: Buffer, contentType: string): void {
    this.store(key, bytes, contentType);
  }

  /** The server's own write (CA2). */
  putObject(key: string, bytes: Buffer, contentType: string): Promise<void> {
    this.put(key, Buffer.from(bytes), contentType);
    return Promise.resolve();
  }

  head(key: string): Promise<StoredObject | null> {
    const o = this.objects.get(key);
    return Promise.resolve(o ? { size: o.bytes.length, contentType: o.contentType } : null);
  }

  readStart(key: string, bytes: number): Promise<Buffer | null> {
    const o = this.objects.get(key);
    return Promise.resolve(o ? o.bytes.subarray(0, bytes) : null);
  }

  readObject(key: string, maxBytes: number): Promise<Buffer | null> {
    const o = this.objects.get(key);
    if (!o) return Promise.resolve(null);
    if (o.bytes.length > maxBytes) return Promise.reject(new Error(`The stored file is larger than the ${maxBytes} bytes this read allows.`));
    return Promise.resolve(Buffer.from(o.bytes));
  }

  delete(key: string): Promise<void> {
    this.remove(key);
    return Promise.resolve();
  }

  copy(fromKey: string, toKey: string): Promise<void> {
    const o = this.objects.get(fromKey);
    if (!o) return Promise.reject(new Error(`No object at ${fromKey}`));
    this.store(toKey, Buffer.from(o.bytes), o.contentType);
    return Promise.resolve();
  }
}

/** The image-sizes stand-in (X22): records each request and makes nothing. Its clean copy is the picture as it is (a stand-in decodes nothing): a stack that must prove the real clean copy binds SharpImageSizes. */
export class StandinImageSizes extends ImageSizesPort {
  readonly made: ResizeInput[] = [];
  readonly cleaned: CleanInput[] = [];
  constructor(private readonly storage?: StoragePort) {
    super();
  }
  async clean(input: CleanInput): Promise<CleanResult> {
    this.cleaned.push(input);
    const bytes = input.source ?? (this.storage ? await this.storage.readObject(input.sourceKey, MAX_SOURCE_BYTES) : null);
    return { bytes: bytes?.length ?? 0, sha256: bytes ? createHash("sha256").update(bytes).digest("hex") : null, unchanged: true };
  }
  /**
   * Records the request, and (when it has storage) writes the sized copy at targetKey, as the real adapter does: the job marks the size as made, so a signed read
   * of it must find bytes (a stack whose sized urls answered 404 broke every photo the website drew at a size). The copy is made by the real sizing when the
   * source is a picture, else it is the source as it is.
   */
  async resize(input: ResizeInput): Promise<void> {
    this.made.push(input);
    if (!this.storage) return;
    const source = input.source ?? (await this.storage.readObject(input.sourceKey, MAX_SOURCE_BYTES));
    if (!source) return;
    try {
      await new SharpImageSizes(this.storage).resize({ ...input, source });
    } catch {
      await this.storage.putObject(input.targetKey, source, input.contentType);
    }
  }
  /** FB4: a stand-in calls nothing. */
  ping(): Promise<PortPing> {
    return Promise.resolve(PING_STAND_IN);
  }
}

/** The media-clean stand-in (IM3): records each request and rewrites nothing (the file stays as it is, its hash is the file's own). A stack that must prove the real clean file binds FfmpegMediaClean. */
export class StandinMediaClean extends MediaCleanPort {
  readonly cleaned: MediaCleanInput[] = [];
  constructor(private readonly storage?: StoragePort) {
    super();
  }
  async clean(input: MediaCleanInput): Promise<MediaCleanResult> {
    this.cleaned.push(input);
    const bytes = this.storage ? await this.storage.readObject(input.key, MAX_MEDIA_BYTES) : null;
    return { bytes: bytes?.length ?? 0, sha256: bytes ? createHash("sha256").update(bytes).digest("hex") : null, unchanged: true };
  }
  /** FB4: a stand-in calls nothing. */
  ping(): Promise<PortPing> {
    return Promise.resolve(PING_STAND_IN);
  }
}

/**
 * The clip-length stand-in (IL1a): reads the length from the file's own container header in the stand-in storage (an MP4 or WebM header with a length in it),
 * the way the real reader finds it in the file; a file with no readable header, or no video track in it, has no length (null). Never reads a name or a field the
 * browser sent. A stand-in's limit (accepted): it believes the file's header (the real ffprobe adapter reads the content) and reads 1 MB, so a header after that is not seen.
 */
export class StandinClipLength extends ClipLengthPort {
  constructor(private readonly storage: StoragePort) {
    super();
  }
  async lengthMs(input: ClipLengthInput): Promise<number | null> {
    const head = await this.storage.readStart(input.key, 1024 * 1024);
    return head ? containerLengthMs(head) : null;
  }
}

/** ST1: the stand-in honours a forced tool: it answers with the smallest object its schema allows (its required keys, the first allowed value). */
function fillSchema(schema: unknown, key = "", root: unknown = schema): unknown {
  let s = (schema ?? {}) as { $ref?: string; type?: string; enum?: unknown[]; properties?: Record<string, unknown>; required?: string[]; items?: unknown; minItems?: number };
  // a shape defined once under $defs and referenced
  if (typeof s.$ref === "string") s = (s.$ref.replace(/^#\//, "").split("/").reduce((o: unknown, k) => (o as Record<string, unknown> | undefined)?.[k], root) ?? {});
  if (Array.isArray(s.enum) && s.enum.length) return s.enum[0];
  if (s.type === "object") return Object.fromEntries((s.required ?? []).map((k) => [k, fillSchema(s.properties?.[k], k, root)]));
  if (s.type === "array") return key === "said" || (s.minItems ?? 0) > 0 ? [fillSchema(s.items, key, root)] : [];
  if (s.type === "string") return key === "said" || key === "" ? "[stand-in writing] Nothing was changed." : "";
  if (s.type === "number" || s.type === "integer") return 0;
  if (s.type === "boolean") return false;
  return null;
}

/** ST6: the set the stand-in draft starts from: a set that fits a celebration birthday (as the instruction's "Fits only" lists say), else harvest-light. The last such one: the list is by name, and a stack's Open plan cannot open the premium sets early in it. */
function standinBase(system: string): string {
  let pick = "harvest-light";
  for (const line of system.split("\n")) {
    const m = /^- ([a-z0-9-]+): .*Fits only: (.*?)\.( Mood:|$)/.exec(line);
    if (m && /celebration \((every occasion|[^)]*\bbirthday\b[^)]*)\)/.test(m[2])) pick = m[1];
  }
  return pick;
}

/**
 * ST3: the stand-in's Studio answer is a whole, valid style so a stack shows what the web does with one. A draft names a scene set, a
 * theme, a changed scene, what it is made for and its tags; a change gives a theme part and a look op on the scene it was asked about.
 * Marked as stand-in in its first sentence. Nothing here is a model's answer.
 */
function standinStyle(prompt: string, system = ""): string {
  let task = "";
  let target: Record<string, unknown> = {};
  let ask = "";
  try {
    const p = JSON.parse(prompt) as { task?: string; target?: Record<string, unknown>; instruction?: string; prompt?: string };
    task = p.task ?? "";
    target = p.target ?? {};
    ask = `${p.instruction ?? ""} ${p.prompt ?? ""}`.toLowerCase();
  } catch { /* an unreadable prompt gets the draft answer */ }
  if (task === "change") {
    const scene = typeof target.scene === "string" && target.scene ? target.scene : "cover";
    const layers = Array.isArray(target.layers) ? (target.layers as Record<string, unknown>[]) : [];
    const ops: Record<string, unknown>[] = [{ op: "look", scene, theme: { ground: "#2a1b0f", ink: "#f6e9d2", muted: "#d9c7a8" } }];
    if (/bigger|larger/.test(ask)) {
      // like a capable model: the layer the request calls the title; with none named, the first text it can see (as the live one did)
      const title = layers.find((l) => l.title === true) ?? layers.find((l) => l.kind === "text" || l.kind === "words");
      if (title && typeof title.id === "string") ops.push(title.kind === "text" && title.added === true
        ? { op: "change", scene, id: title.id, set: { size: 64 } }
        : { op: "animate", scene, layer: title.id, set: { size: 125 } });
    }
    return JSON.stringify({ said: ["[stand-in writing] Made the cover darker and the title bigger."], theme: { accent: "#d9822b" }, ops });
  }
  // a draft like the live one: a harvest-light base, a gold theme, a cover with an added photo and name, an ending with a quote and hearts
  return JSON.stringify({
    said: ["[stand-in writing] A warm, golden style for a 60th birthday, slow and soft."],
    base: standinBase(system),
    theme: { ground: "#fbf1e0", ground2: "#f1dcb8", ink: "#3b2a14", muted: "#7a6342", accent: "#7a5208", soft: "#e8c27a" },
    scenes: {
      cover: {
        tempo: "calm", layout: { mode: "free", board: "portrait", fit: "cover" },
        added: [
          { id: "a-photo", kind: "photo", what: "photo", name: "Photo", x: 76, y: 20, w: 34 },
          { id: "a-name", kind: "text", what: "text", name: "Name", text: "Aisha", x: 26, y: 90, w: 40, size: 40, colour: "ink" },
        ],
      },
      ending: {
        tempo: "calm", texture: "paper",
        added: [
          { id: "a-quote", kind: "text", what: "text", name: "Quote", text: "Thank you, Mum, from all of us.", x: 50, y: 40, w: 70, size: 28, colour: "ink" },
          { id: "a-heart", kind: "shape", what: "heart", name: "Heart", x: 50, y: 68, w: 16, colour: "accent" },
        ],
      },
    },
    made: { kinds: ["celebration"], occasions: { celebration: ["birthday"] }, best: "portrait" },
    tags: { mood: ["warm", "tender", "calm", "golden"], palette: "golden amber", family: "Light" },
    ops: [],
  });
}

/**
 * HQ3: with nothing queued the stand-in answers in the shape each AI route asks for (the system text names it), so a request on a
 * stack is answered for real: a letter's paragraphs, the reasons, a photo order, a style change. Marked as stand-in text; any
 * other request gets the marked plain line.
 */
function standinAnswer(input: WriteRequest): string {
  const sys = input.system ?? "";
  // a Studio request with a forced tool still gets the realistic draft or change; other tool requests keep the minimal schema fill
  if (input.tool && sys.includes("Studio style")) return standinStyle(input.prompt, sys);
  if (input.tool) return JSON.stringify(fillSchema(input.tool.schema));
  const quoted = input.prompt.replace(/\s+/g, " ").slice(0, 80);
  if (sys.includes('"paras"')) return JSON.stringify({ paras: [`[stand-in writing] ${quoted}`] });
  if (sys.includes('"reasons"')) return JSON.stringify({ reasons: [{ title: "[stand-in writing]" }] });
  if (sys.includes('"order"')) {
    const n = Number(/There are (\d+) photos/.exec(input.prompt)?.[1] ?? 1);
    return JSON.stringify({ order: Array.from({ length: Math.max(1, n) }, (_, i) => i + 1) });
  }
  if (sys.includes("Studio style")) return standinStyle(input.prompt, sys);
  return `[stand-in writing] ${input.prompt.slice(0, 80)}`;
}

export class StandinAiWriting extends AiWritingPort {
  /** FB4: a stand-in calls nothing. */
  ping(): Promise<PortPing> {
    return Promise.resolve(PING_STAND_IN);
  }

  readonly requests: WriteRequest[] = [];
  private readonly queued: string[] = [];

  /** Sets the next answers. Without one the answer is marked as stand-in text. */
  queue(...texts: string[]): void {
    this.queued.push(...texts);
  }

  write(input: WriteRequest): Promise<WriteResult> {
    this.requests.push(input);
    const text = this.queued.shift() ?? standinAnswer(input);
    return Promise.resolve({ text, model: "standin" });
  }
}

export class StandinScreening extends UploadScreeningPort {
  /** FB4: a stand-in calls nothing. */
  ping(): Promise<PortPing> {
    return Promise.resolve(PING_STAND_IN);
  }

  readonly screened: ScreenInput[] = [];

  /** API-BASE-12 case 4: rules by file name (the name is kept in the storage key only while the setting is on). */
  constructor(private readonly rules: readonly ScreeningRule[] = []) {
    super();
  }

  /**
   * Clean (score 0) unless the key contains "reject" (score 1, label "stand-in"). A rule of the STANDIN_SCREENING setting whose text is in the
   * file's name holds the file in screening (score 0.6, a staff decision) or refuses it (score 1, with the kind the rule names as its label).
   */
  screen(input: ScreenInput): Promise<ScreenResult> {
    this.screened.push(input);
    const at = input.key.indexOf("~");
    const name = at < 0 ? "" : input.key.slice(at + 1).toLowerCase();
    const hit = name ? this.rules.find((r) => name.includes(r.text)) : undefined;
    if (input.key.includes("reject") || hit?.action === "reject") {
      // II2: a reject rule may name the kind of refusal; the label is then that kind, as the basic screening writes it
      return Promise.resolve({ verdict: "rejected", score: 1, labels: [hit?.kind ? hit.kind.replace(/-/g, " ") : "stand-in"], reason: "Rejected by the stand-in." });
    }
    if (hit?.action === "hold") return Promise.resolve({ verdict: "rejected", score: 0.6, labels: ["stand-in"], reason: "Held for a look by the stand-in." });
    return Promise.resolve({ verdict: "clean", score: 0, labels: [] });
  }
}

/**
 * The stand-in: ID tokens are signed with a local test key (HS256). Tests make a token with signToken(), or a code with
 * issueCode() that exchangeCode() later trades for that token. No network.
 */
export class StandinGoogle extends GoogleIdentityPort {
  static readonly KEY = "standin-google-signing-key";
  private readonly codes = new Map<string, string>();
  readonly exchanged: { code: string; codeVerifier: string; redirectUri: string }[] = [];
  private seq = 0;

  authorizationUrl(r: GoogleAuthorizationRequest): string {
    const q = new URLSearchParams({ client_id: r.clientId, redirect_uri: r.redirectUri, state: r.state, code_challenge: r.codeChallenge });
    return `http://google.standin.local/authorize?${q.toString()}`;
  }

  signToken(claims: Record<string, unknown>, key = StandinGoogle.KEY): string {
    const head = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const body = Buffer.from(JSON.stringify(claims)).toString("base64url");
    return `${head}.${body}.${createHmac("sha256", key).update(`${head}.${body}`).digest("base64url")}`;
  }

  /** A one-time code that exchangeCode() trades for a token with these claims. */
  issueCode(claims: Record<string, unknown>, key?: string): string {
    const code = `standin-google-code-${++this.seq}`;
    this.codes.set(code, this.signToken(claims, key));
    return code;
  }

  exchangeCode(p: { code: string; codeVerifier: string; redirectUri: string }): Promise<{ idToken: string }> {
    this.exchanged.push(p);
    const idToken = this.codes.get(p.code);
    this.codes.delete(p.code);
    if (!idToken) return Promise.reject(new ProviderError("google", 400, "invalid_grant"));
    return Promise.resolve({ idToken });
  }

  verifySignature(idToken: string): Promise<GoogleIdClaims | null> {
    const [h, p, s] = idToken.split(".");
    if (!h || !p || !s) return Promise.resolve(null);
    const want = Buffer.from(createHmac("sha256", StandinGoogle.KEY).update(`${h}.${p}`).digest("base64url"));
    const given = Buffer.from(s);
    if (want.length !== given.length || !timingSafeEqual(want, given)) return Promise.resolve(null);
    return Promise.resolve(decodePart<GoogleIdClaims>(p));
  }
}
