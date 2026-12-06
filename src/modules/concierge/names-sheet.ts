import { inflateRawSync } from "node:zlib";
import { AppError } from "../../common/errors/app-error";

/** The most names one sheet may hold (Default (lead), owner may override). */
export const MAX_NAMES = 500;
export const MAX_NAME_CHARS = 120;
/** A sheet file as base64: far more than 500 names need, far less than a zip bomb. */
export const MAX_SHEET_BASE64 = 400_000;
const MAX_UNPACKED = 4_000_000;

export type SheetFormat = "csv" | "xlsx" | "paste";

export interface SheetRow {
  /** the row's place in the sheet the buyer sent (1 is the first row) */
  row: number;
  name: string;
  ok: boolean;
  /** plain words, empty when the row is fine */
  reason: string;
}

export interface SheetCheck {
  rows: SheetRow[];
  good: number;
  bad: number;
  max: number;
  /** the sheet held more names than one order takes: only the first ones are listed and the order is refused */
  tooMany: boolean;
}

const HEADERS = new Set(["name", "names", "full name", "fullname", "first name", "receiver", "recipient", "who", "for"]);
const clean = (s: string): string => s.replace(/\s+/g, " ").trim();

/** One name, judged on its own. The reason is for the buyer to read. */
export function nameFault(raw: string): string {
  const name = clean(raw);
  if (!name) return "This row is empty.";
  if (name.length > MAX_NAME_CHARS) return `This name is longer than ${MAX_NAME_CHARS} characters.`;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f‪-‮⁦-⁩]/.test(raw)) return "This name has a character we cannot use.";
  if (/^[=+@]/.test(name)) return "A name cannot start with = + or @.";
  if (!/\p{L}/u.test(name)) return "A name needs at least one letter.";
  return "";
}

/** Cells of a comma, semicolon or tab separated sheet; a quoted cell may hold the separator, a quote doubled or a line break. */
function csvGrid(text: string): string[][] {
  const t = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const first = t.split(/\r?\n/, 1)[0] ?? "";
  const sep = [",", ";", "\t"].map((s) => ({ s, n: first.split(s).length })).sort((a, b) => b.n - a.n)[0];
  const d = sep && sep.n > 1 ? sep.s : ",";
  const grid: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) {
      if (c === '"') {
        if (t[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === d) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      row.push(cell); grid.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); grid.push(row); }
  return grid;
}

const unxml = (s: string): string => s
  .replace(/&#x([0-9a-f]+);/gi, (_m, h: string) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_m, n: string) => String.fromCodePoint(Number(n)))
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

/** The files of a zip by name, read from its central directory. Only stored and deflated entries; the unpacked size is capped. */
function unzip(buf: Buffer, want: (name: string) => boolean): Map<string, Buffer> {
  const out = new Map<string, Buffer>();
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { end = i; break; }
  }
  if (end < 0) throw new Error("not a zip");
  const count = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  let total = 0;
  for (let n = 0; n < count; n++) {
    if (p + 46 > buf.length || buf.readUInt32LE(p) !== 0x02014b50) throw new Error("bad zip");
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const plain = buf.readUInt32LE(p + 24);
    const nl = buf.readUInt16LE(p + 28);
    const el = buf.readUInt16LE(p + 30);
    const cl = buf.readUInt16LE(p + 32);
    const at = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nl).toString("utf8");
    p += 46 + nl + el + cl;
    if (!want(name)) continue;
    total += plain;
    if (total > MAX_UNPACKED || at + 30 > buf.length || buf.readUInt32LE(at) !== 0x04034b50) throw new Error("bad zip");
    const start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28);
    const body = buf.subarray(start, start + size);
    out.set(name, method === 0 ? body : inflateRawSync(body, { maxOutputLength: MAX_UNPACKED }));
  }
  return out;
}

const colOf = (ref: string): number => {
  let n = 0;
  for (const ch of ref.replace(/[^A-Z]/gi, "").toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return Math.max(0, n - 1);
};

/** The first sheet of an .xlsx as rows of text. */
function xlsxGrid(buf: Buffer): string[][] {
  const files = unzip(buf, (n) => n === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
  const sheet = [...files.keys()].filter((k) => k.startsWith("xl/worksheets/")).sort((a, b) => Number(/\d+/.exec(a)?.[0]) - Number(/\d+/.exec(b)?.[0]))[0];
  if (!sheet) throw new Error("no sheet");
  const shared = [...(files.get("xl/sharedStrings.xml")?.toString("utf8") ?? "").matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((m) =>
    unxml([...(m[1]).matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")));
  const xml = (files.get(sheet) as Buffer).toString("utf8");
  const grid: string[][] = [];
  for (const r of xml.matchAll(/<row\b[^>]*?(?:\sr="(\d+)")?[^>]*>([\s\S]*?)<\/row>/g)) {
    const line: string[] = [];
    for (const c of (r[2]).matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = c[1];
      const body = c[2] ?? "";
      const ref = /\br="([A-Z]+\d+)"/.exec(attrs)?.[1] ?? "";
      const type = /\bt="(\w+)"/.exec(attrs)?.[1] ?? "";
      const v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? "";
      const text = type === "s" ? (shared[Number(v)] ?? "") : type === "inlineStr" ? unxml([...body.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")) : unxml(v);
      line[ref ? colOf(ref) : line.length] = text;
    }
    grid.push(Array.from(line, (x) => x ?? ""));
    if (grid.length > MAX_NAMES + 50) break;
  }
  return grid;
}

/** Judges the sheet a buyer sent. A header row ("Name") is skipped; blank rows are skipped; every other row is listed with its verdict. */
export function checkSheet(format: SheetFormat, text: string | undefined, data: string | undefined): SheetCheck {
  let grid: string[][];
  try {
    if (format === "xlsx") {
      if (!data) throw AppError.validation({ data: "Send the sheet file." });
      if (data.length > MAX_SHEET_BASE64) throw AppError.validation({ data: "This sheet file is too big. A sheet holds up to 500 names." });
      grid = xlsxGrid(Buffer.from(data, "base64"));
    } else {
      if (typeof text !== "string" || text.length === 0) throw AppError.validation({ text: format === "paste" ? "Paste the names, one on each line." : "Send the sheet file." });
      if (text.length > 200_000) throw AppError.validation({ text: "This is too long. A sheet holds up to 500 names." });
      grid = format === "paste" ? text.split(/\r?\n/).map((l) => [l.split("\t")[0] ?? ""]) : csvGrid(text);
    }
  } catch (e) {
    if (e instanceof AppError) throw e;
    throw AppError.validation({ [format === "xlsx" ? "data" : "text"]: "We could not read this sheet. Send an .xlsx or .csv file, or paste the names." });
  }
  // the column: the one headed with a name word when the first row is a header, else the first column that has something
  const head = grid.find((r) => r.some((c) => clean(c ?? "") !== "")) ?? [];
  const named = head.findIndex((c) => HEADERS.has(clean(c ?? "").toLowerCase()));
  const col = named >= 0 ? named : Math.max(0, head.findIndex((c) => clean(c ?? "") !== ""));
  const rows: SheetRow[] = [];
  const seen = new Map<string, number>();
  let all = 0;
  grid.forEach((r, i) => {
    const raw = r[col] ?? "";
    if (clean(r.join("")) === "") return;
    if (r === head && named >= 0) return;
    all++;
    if (rows.length >= MAX_NAMES) return;
    const name = clean(raw);
    let reason = nameFault(raw);
    if (!reason) {
      const key = name.toLowerCase();
      const first = seen.get(key);
      if (first !== undefined) reason = `The same name as row ${first}.`;
      else seen.set(key, i + 1);
    }
    rows.push({ row: i + 1, name, ok: reason === "", reason });
  });
  const bad = rows.filter((r) => !r.ok).length;
  return { rows, good: rows.length - bad, bad, max: MAX_NAMES, tooMany: all > MAX_NAMES };
}

/** The names an order is placed with: each must pass on its own and no two may be the same. The first fault comes back in words. */
export function namesFault(names: string[]): string {
  if (names.length > MAX_NAMES) return `A sheet holds up to ${MAX_NAMES} names.`;
  const seen = new Map<string, number>();
  for (let i = 0; i < names.length; i++) {
    const reason = nameFault(names[i]);
    if (reason) return `Name ${i + 1}: ${reason}`;
    const key = clean(names[i]).toLowerCase();
    const first = seen.get(key);
    if (first !== undefined) return `Name ${i + 1} is the same as name ${first}.`;
    seen.set(key, i + 1);
  }
  return "";
}

export const cleanName = clean;
