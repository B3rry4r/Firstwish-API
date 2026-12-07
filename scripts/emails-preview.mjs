#!/usr/bin/env node
// ME1: writes every email template, filled with sample values, to one HTML file per template (and its text beside it).
// Usage: npm run emails:preview [-- <folder>] [--pictures <folder>]   (default folder: email-preview/). Opens nothing and sends nothing.
// E2: --pictures also writes one sheet per template (<key>.png): the email at 360 and 600 px, light and darkened, beside the live site's home and
// sign-in at 390 (look only). The lockup picture is served from the web checkout's public/email (WEB_DIR, default ../Firstwish-web).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const pi = args.indexOf("--pictures");
const picDir = pi >= 0 ? resolve(args[pi + 1] ?? join(ROOT, "email-preview-pictures")) : null;
if (pi >= 0) args.splice(pi, 2);
const outDir = resolve(args[0] ?? join(ROOT, "email-preview"));
const SITE = process.env.SITE_URL ?? "https://firstwish.moxnafrica.com";
const WEB_DIR = resolve(process.env.WEB_DIR ?? join(ROOT, "../Firstwish-web"));
const tmp = mkdtempSync(join(tmpdir(), "fw-emails-"));
const SAMPLE = {
  name: "Ada", for: "Tunde", date: "14 March 2031", link: "https://firstwish.example/w/tunde-30-abc123", code: "482 915", business: "Lagos Light Studio",
  allowed: "3", used: "5", last4: "4821", bank: "Example Bank", count: "4", subject: "Your question about a wish", text: "Thank you for writing in. We have fixed it, and you can try again now.",
  amount: "NGN 12,500.00", items: "One wish with a video, kept for 1 year", reference: "FW-20310314-7Q2K", when: "14 March 2031, 15:42", method: "Card",
  what: "birthday", video: "a video", month: "March 2031", wish: "Tunde's 30th", until: "14 March 2032", from: "Ada", ask: "a short note", days: "7", lead: "a week", years: "2",
  plan: "Studio", wish_link: "https://firstwish.example/w/tunde-30-abc123", take_down_link: "https://firstwish.example/take-down/abc123",
};
try {
  execFileSync(join(ROOT, "node_modules/.bin/tsc"), [
    "--outDir", tmp, "--module", "commonjs", "--target", "ES2022", "--skipLibCheck", "--strict", "--rootDir", join(ROOT, "src"),
    join(ROOT, "src/modules/notices/email-layout.ts"),
  ], { stdio: "inherit" });
  const require = createRequire(import.meta.url);
  const { renderEmailHtml, siteMoney } = require(join(tmp, "modules/notices/email-layout.js"));
  const { TEMPLATES, fill, fillSubject } = require(join(tmp, "modules/notices/catalog.js"));
  const rows = JSON.parse(readFileSync(join(ROOT, "prisma/seed-data/MessageTemplate.json"), "utf8")).rows;
  mkdirSync(outDir, { recursive: true });
  for (const r of rows) {
    const spec = TEMPLATES[r.key];
    const extra = r.key === "receipt" ? ["when", "method"] : r.key === "refund" ? ["when"] : [];
    const data = Object.fromEntries([...spec.allowed, ...extra].map((n) => [n, siteMoney(SAMPLE[n] ?? `[${n}]`)]));
    const subject = fillSubject(r.subject, data);
    const text = fill(r.body, data);
    writeFileSync(join(outDir, `${r.key}.html`), renderEmailHtml({ template: r.key, subject, text, data, siteUrl: SITE }));
    writeFileSync(join(outDir, `${r.key}.txt`), `${subject}\n\n${text}\n`);
  }
  console.log(`wrote ${rows.length} templates to ${outDir}`);
  if (picDir) await pictures(rows.map((r) => r.key));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

async function pictures(keys) {
// A client that supports prefers-color-scheme is emulated as dark (the layout swaps to the dark lockup); the forced darkening some apps do is the DARKEN rule below, no longer used by the sheets.
  const DARKEN = "td,table,body,h1,p,a{background-color:#1c1c1e !important;color:#e8e6e1 !important;border-color:#3a3a3c !important}td[bgcolor='#c8693a'],td[bgcolor='#c8693a'] a{background-color:#c8693a !important;color:#fff !important}";
  const require = createRequire(import.meta.url);
  let pw;
  try { pw = require("playwright"); } catch { pw = require("/opt/node-tools/node_modules/playwright"); }
  mkdirSync(picDir, { recursive: true });
  const b = await pw.chromium.launch();
  try {
    const png = (f) => readFileSync(join(WEB_DIR, "public/email", f));
    const shotSite = async (path) => {
      const p = await b.newPage({ viewport: { width: 390, height: 844 } });
      await p.goto(SITE + path, { waitUntil: "networkidle" }).catch(() => {});
      await p.waitForTimeout(2500);
      const buf = await p.screenshot();
      await p.close();
      return buf.toString("base64");
    };
    const site = [await shotSite("/"), await shotSite("/sign-in")];
    const shotMail = async (key, width, dark) => {
      const p = await b.newPage({ viewport: { width, height: 800 } });
      await p.route("**/email/*.png", (r) => r.fulfill({ contentType: "image/png", body: png(r.request().url().split("/").pop()) }));
      await p.setContent(readFileSync(join(outDir, `${key}.html`), "utf8"), { waitUntil: "networkidle" });
      if (dark) await p.emulateMedia({ colorScheme: "dark" });
      const buf = await p.screenshot({ fullPage: true });
      await p.close();
      return buf.toString("base64");
    };
    for (const key of keys) {
      const cells = [];
      for (const [w, dark] of [[360, false], [360, true], [600, false], [600, true]]) cells.push([`${w} px${dark ? ", darkened" : ""}`, await shotMail(key, w, dark)]);
      cells.push(["live site, home, 390", site[0]], ["live site, sign-in, 390", site[1]]);
      const html = `<body style="margin:0;background:#888;font:13px sans-serif"><div style="display:flex;gap:16px;padding:16px;align-items:flex-start">${cells.map(([t, d]) => `<div><div style="color:#fff;padding:0 0 6px">${key}: ${t}</div><img style="display:block" src="data:image/png;base64,${d}"></div>`).join("")}</div></body>`;
      const p = await b.newPage({ viewport: { width: 3000, height: 900 } });
      await p.setContent(html, { waitUntil: "load" });
      await p.screenshot({ path: join(picDir, `${key}.png`), fullPage: true });
      await p.close();
    }
    console.log(`wrote ${keys.length} sheets to ${picDir}`);
  } finally {
    await b.close();
  }
}
