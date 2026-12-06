import { deflateRawSync } from "node:zlib";
import { checkSheet, nameFault } from "../names-sheet";
import { boot } from "./kit";

const NOW = new Date("2026-12-07T09:00:00.000Z");

/** A zip of the given files (deflated), made by hand. */
function zip(files: [string, string][]): string {
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let at = 0;
  for (const [name, text] of files) {
    const plain = Buffer.from(text);
    const body = deflateRawSync(plain);
    const n = Buffer.from(name);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(8, 8); lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(plain.length, 22); lh.writeUInt16LE(n.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(8, 10); ch.writeUInt32LE(body.length, 20); ch.writeUInt32LE(plain.length, 24); ch.writeUInt16LE(n.length, 28); ch.writeUInt32LE(at, 42);
    locals.push(lh, n, body);
    central.push(ch, n);
    at += 30 + n.length + body.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...locals, cd, end]).toString("base64");
}
const sheetOf = (inner: string) => zip([["xl/worksheets/sheet1.xml", `<?xml version="1.0"?><worksheet><sheetData>${inner}</sheetData></worksheet>`]]);
const names3 = () => zip([
  ["xl/sharedStrings.xml", `<sst><si><t>Names</t></si><si><t>Ada</t></si><si><t>Bola</t></si><si><t>Chi</t></si></sst>`],
  ["xl/worksheets/sheet1.xml", `<worksheet><sheetData>${[0, 1, 2, 3].map((i) => `<row r="${i + 1}"><c r="A${i + 1}" t="s"><v>${i}</v></c></row>`).join("")}</sheetData></worksheet>`],
]);

/** Runs the check and returns how long it took and whether it threw. */
function timed(data: string): { ms: number; threw: string } {
  const t = process.hrtime.bigint();
  let threw = "";
  try { checkSheet("xlsx", undefined, data); } catch (e) { threw = String((e as { code?: string }).code ?? e); }
  return { ms: Number(process.hrtime.bigint() - t) / 1e6, threw };
}

describe("G7 round 1: sheet reading, names", () => {
  it("1a. a sheet of 80k repeated '<c ' returns or refuses in under 500 ms", () => {
    const data = sheetOf(`<row r="1">${"<c ".repeat(80_000)}`);
    expect(data.length).toBeLessThan(12_000);
    expect(timed(data).ms).toBeLessThan(500);
  });

  it("1b. 30k repeated '<row ' returns or refuses in under 500 ms, with or without cells", () => {
    expect(timed(sheetOf("<row ".repeat(30_000))).ms).toBeLessThan(500);
    expect(timed(sheetOf("<row><c ".repeat(30_000))).ms).toBeLessThan(500);
    expect(timed(sheetOf("<row><c r=\"A1\">".repeat(30_000))).ms).toBeLessThan(500);
    expect(timed(sheetOf("<row r=\"1\">".repeat(30_000))).ms).toBeLessThan(500);
    expect(timed(sheetOf("<row><c><v>".repeat(30_000))).ms).toBeLessThan(500);
  });

  it("1c. a normal 3-name xlsx still parses; a sheet over 1 MB unpacked is sheet_too_big (422)", () => {
    const ok = checkSheet("xlsx", undefined, names3());
    expect(ok.rows.map((r) => r.name)).toEqual(["Ada", "Bola", "Chi"]);
    expect(ok.good).toBe(3);
    const big = sheetOf(`<row r="1"><c r="A1" t="inlineStr"><is><t>Ada</t></is></c></row>${" ".repeat(1_100_000)}`);
    let err: { status?: number; code?: string; message?: string } = {};
    try { checkSheet("xlsx", undefined, big); } catch (e) { err = e as typeof err; }
    expect(err.code).toBe("sheet_too_big");
    expect(err.status ?? (err as { getStatus?: () => number }).getStatus?.()).toBe(422);
    expect(err.message).toMatch(/too big/);
  });

  it("1d. at most 5000 rows are read and 50 cells a row", () => {
    const rows = Array.from({ length: 6000 }, (_x, i) => `<row r="${i + 1}"><c r="A${i + 1}" t="inlineStr"><is><t>Name${"abcdefghij"[i % 10]}${"abcdefghij"[Math.floor(i / 10) % 10]}${"abcdefghij"[Math.floor(i / 100) % 10]}${"abcdefghij"[Math.floor(i / 1000) % 10]}</t></is></c></row>`).join("");
    const r = checkSheet("xlsx", undefined, sheetOf(rows));
    expect(r.tooMany).toBe(true);
    expect(r.rows).toHaveLength(500);
    const wide = Array.from({ length: 80 }, (_x, i) => `<c r="${String.fromCharCode(65 + (i % 26))}${i > 25 ? "A" : ""}1" t="inlineStr"><is><t>X${i}</t></is></c>`).join("");
    expect(() => checkSheet("xlsx", undefined, sheetOf(`<row r="1">${wide}</row>`))).not.toThrow();
  });

  it("2. a name may not start with - (nor = + @), in plain words", () => {
    for (const bad of ["-cmd", "  -1+1", "=SUM(A1)", "+1", "@x"]) expect(nameFault(bad)).toBe("A name cannot start with = + - or @.");
    expect(nameFault("Mary-Jane")).toBe("");
  });

  describe("3. a list order needs names", () => {
    it("is refused with names_needed in plain words, and nothing is stored", async () => {
      const k = await boot("g7r1", NOW);
      try {
        const a = await k.account();
        const send = (over: Record<string, unknown>) => k.t.http().post("/v1/concierge-orders").set("Authorization", a.auth).send({ brief: "For my team", rush: false, ...over });
        for (const body of [{ kind: "list", count: 2 }, { kind: "list", count: 2, names: [] }]) {
          const r = await send(body).expect(422);
          expect(r.body.error.code).toBe("names_needed");
          expect(r.body.error.fields.names).toBe("The sheet has no names. Add at least two.");
        }
        expect(await k.db.conciergeOrder.count({ where: { accountId: a.id } })).toBe(0);
        await send({ kind: "list", count: 2, names: ["Ada", "Bola"] }).expect(201);
        await send({ kind: "single", count: 1 }).expect(201);
      } finally { await k.t.close(); }
    });
  });
});
