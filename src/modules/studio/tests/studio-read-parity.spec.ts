import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { addBacking, fixReadable, readings, unmeasured, unreadable, type ReadStyle } from "../studio-read";
import { runChecks } from "../submission-checks";
import type { Obj } from "../studio-doc";

/**
 * SF1 round 1: "readable" is measured ONE way. studio-read.ts is the web app's lib/studio-read.ts, byte for byte (its sha256 is in the
 * fixtures file, which the web repo's scripts/test-studio-read.mjs checks too), and both sides run the same documents through it and
 * must give the same answers. The server's check (runChecks) must then agree with the measure on every document, before and after Fix.
 */
type Case = { name: string; doc: Obj; expect: { unreadable: [string, number, number][]; unmeasured: string[]; readings: [string, string, number][]; afterFix: { unreadable: unknown[]; unmeasured: string[]; stuck: string[]; doc: Obj }; afterBacking: { unreadable: unknown[]; unmeasured: string[]; stuck: string[]; doc: Obj } } };
const fx = JSON.parse(readFileSync(join(__dirname, "studio-read-fixtures.json"), "utf8")) as { sha256: string; cases: Case[] };
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const summary = (st: ReadStyle): { unreadable: [string, number, number][]; unmeasured: string[] } => ({ unreadable: unreadable(st).map((r) => [r.id, Math.round(r.ratio * 100) / 100, r.need]), unmeasured: unmeasured(st) });
const readable = (doc: Obj): { pass: boolean; warn?: string; detail: string } => {
  const c = runChecks(clone(doc), new Map(), {}).find((x) => x.key === "readable");
  if (!c) throw new Error("no readable check");
  return c;
};

describe("studio-read parity (the one measure of readable words)", () => {
  it("is the same file as the web's lib/studio-read.ts", () => {
    const sha = createHash("sha256").update(readFileSync(join(__dirname, "..", "studio-read.ts"))).digest("hex");
    expect(sha).toBe(fx.sha256);
  });

  it.each(fx.cases.map((c) => [c.name, c] as const))("%s: the same readings, the same Fix, the same backing as the web", (_n, c) => {
    const st = clone(c.doc) as unknown as ReadStyle;
    expect(summary(st)).toEqual({ unreadable: c.expect.unreadable, unmeasured: c.expect.unmeasured });
    expect(readings(st).map((r) => [r.id, r.back.kind, r.back.samples.length])).toEqual(c.expect.readings);
    const fixed = fixReadable(clone(c.doc) as unknown as ReadStyle);
    expect(fixed.st).toEqual(c.expect.afterFix.doc);
    expect(fixed.stuck).toEqual(c.expect.afterFix.stuck);
    const backed = addBacking(clone(c.doc) as unknown as ReadStyle);
    expect(backed.st).toEqual(c.expect.afterBacking.doc);
    expect(backed.stuck).toEqual(c.expect.afterBacking.stuck);
  });

  it.each(fx.cases.map((c) => [c.name, c] as const))("%s: the server's check agrees with the measure, before and after Fix and after a backing", (_n, c) => {
    const pass = (d: Obj): boolean => readable(d).pass;
    expect(pass(c.doc)).toBe(c.expect.unreadable.length === 0);
    expect(pass(c.expect.afterFix.doc)).toBe(c.expect.afterFix.unreadable.length === 0);
    expect(pass(c.expect.afterBacking.doc)).toBe(c.expect.afterBacking.unreadable.length === 0);
  });

  it("a picture with no recorded cells is a plain warning, never a silent pass", () => {
    const c = fx.cases.find((x) => x.name.startsWith("I_"));
    const r = readable(c!.doc);
    expect(r.pass).toBe(true);
    expect(r.warn).toMatch(/could not be measured/);
    expect(r.detail).toMatch(/could not be measured/);
  });

  it("a picture with recorded cells is measured: the server refuses what the editor refuses", () => {
    const c = fx.cases.find((x) => x.name.startsWith("G_"));
    const r = readable(c!.doc);
    expect(r.pass).toBe(false);
    expect(r.detail).toMatch(/: 1\. It needs/);
  });
});
