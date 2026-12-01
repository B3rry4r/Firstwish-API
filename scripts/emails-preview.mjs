#!/usr/bin/env node
// ME1: writes every email template, filled with sample values, to one HTML file per template (and its text beside it).
// Usage: npm run emails:preview [-- <folder>]   (default folder: email-preview/). Opens nothing and sends nothing.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(process.argv[2] ?? join(ROOT, "email-preview"));
const tmp = mkdtempSync(join(tmpdir(), "fw-emails-"));
const SAMPLE = {
  name: "Ada", for: "Tunde", date: "14 March 2031", link: "https://firstwish.example/w/tunde-30-abc123", code: "482 915", business: "Lagos Light Studio",
  allowed: "3", used: "5", last4: "4821", bank: "Example Bank", count: "4", subject: "Your question about a wish", text: "Thank you for writing in. We have fixed it, and you can try again now.",
  amount: "NGN 12,500", items: "One wish with a video, kept for 1 year", reference: "FW-20310314-7Q2K",
};
try {
  execFileSync(join(ROOT, "node_modules/.bin/tsc"), [
    "--outDir", tmp, "--module", "commonjs", "--target", "ES2022", "--skipLibCheck", "--strict", "--rootDir", join(ROOT, "src"),
    join(ROOT, "src/modules/notices/email-layout.ts"),
  ], { stdio: "inherit" });
  const require = createRequire(import.meta.url);
  const { renderEmailHtml } = require(join(tmp, "modules/notices/email-layout.js"));
  const { TEMPLATES, fill, fillSubject } = require(join(tmp, "modules/notices/catalog.js"));
  const rows = JSON.parse(readFileSync(join(ROOT, "prisma/seed-data/MessageTemplate.json"), "utf8")).rows;
  mkdirSync(outDir, { recursive: true });
  for (const r of rows) {
    const spec = TEMPLATES[r.key];
    const data = Object.fromEntries(spec.allowed.map((n) => [n, SAMPLE[n]]));
    const subject = fillSubject(r.subject, data);
    const text = fill(r.body, data);
    writeFileSync(join(outDir, `${r.key}.html`), renderEmailHtml({ template: r.key, subject, text, data }));
    writeFileSync(join(outDir, `${r.key}.txt`), `${subject}\n\n${text}\n`);
  }
  console.log(`wrote ${rows.length} templates to ${outDir}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
