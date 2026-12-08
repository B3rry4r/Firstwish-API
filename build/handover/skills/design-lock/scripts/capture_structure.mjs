#!/usr/bin/env node
// capture_structure.mjs - screenshot + structural outline of every route x viewport x theme (Playwright).
// Exit codes: 0 ok, 1 a capture failed (load error, sign-in redirect, 0 nodes), 2 usage or broken input.
// Last line: RESULT ok|fail <counts>.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const HELP = `capture_structure.mjs --config design-lock.json --out DIR [--only route|name]

Config (JSON): { "baseURL": "http://localhost:3000",
  "routes": [{ "route": "/app", "name": "home", "waitFor": "main" | 500,
               "steps": [{"goto":"/x"},{"click":"sel"},{"fill":"sel","value":"v"},{"wait":300|"sel"}] }],
  "viewports": [{"w":390,"h":844},{"w":1280,"h":800}], "themes": ["light","dark"],
  "storageState": "auth.json", "initScript": "init.js", "fullPage": false, "freezeAnimations": true }
For each route x viewport x theme writes DIR/<name>__<w>x<h>__<theme>.png and .json (outline of landmarks,
data-part nodes and large blocks, depth <= 6, plus page facts). Exit 0 ok, 1 capture failed, 2 broken input.`;

const args = process.argv.slice(2);
const opt = {};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--help' || a === '-h') { console.log(HELP); process.exit(0); }
  else if (['--config', '--out', '--only'].includes(a)) opt[a.slice(2)] = args[++i];
  else { console.error('unknown argument: ' + a + '\n' + HELP); console.log('RESULT fail usage=1'); process.exit(2); }
}
function die(msg) { console.log('FAIL ' + msg); console.log('RESULT fail broken-input=1'); process.exit(2); }
if (!opt.config || !opt.out) { console.error(HELP); console.log('RESULT fail usage=1'); process.exit(2); }

let cfg;
try { cfg = JSON.parse(fs.readFileSync(opt.config, 'utf8')); } catch (e) { die('cannot read config ' + opt.config + ': ' + e.message); }
const cdir = path.dirname(path.resolve(opt.config));
const rel = (p) => (path.isAbsolute(p) ? p : path.resolve(cdir, p));
if (!cfg.baseURL) die('config has no baseURL');
if (!Array.isArray(cfg.routes) || !cfg.routes.length) die('config has no routes');
const viewports = cfg.viewports && cfg.viewports.length ? cfg.viewports : [{ w: 390, h: 844 }, { w: 1280, h: 800 }];
const themes = cfg.themes && cfg.themes.length ? cfg.themes : ['light'];
let storageState, initScript;
if (cfg.storageState) { storageState = rel(cfg.storageState); if (!fs.existsSync(storageState)) die('storageState not found: ' + storageState); }
if (cfg.initScript) { const p = rel(cfg.initScript); if (!fs.existsSync(p)) die('initScript not found: ' + p); initScript = fs.readFileSync(p, 'utf8'); }
let routes = cfg.routes.filter((r) => r && r.route);
if (opt.only) routes = routes.filter((r) => r.route === opt.only || r.name === opt.only);
if (!routes.length) die('--only matched no route');
fs.mkdirSync(opt.out, { recursive: true });

function loadPlaywright() {
  const req = createRequire(path.resolve('noop.js'));
  try { return req('playwright'); } catch {}
  try { return createRequire(import.meta.url)('playwright'); } catch {}
  try { return createRequire(path.join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright'); } catch {}
  die('playwright is not installed (not installing it from here)');
}
const { chromium } = loadPlaywright();

const slug = (r) => (r.name || r.route.replace(/^\/+|\/+$/g, '').replace(/[^\w-]+/g, '_') || 'index');

// Runs inside the page. Returns { nodes, facts }.
function outlinePage() {
  const VW = window.innerWidth, VH = window.innerHeight;
  const LAND = new Set(['HEADER', 'NAV', 'MAIN', 'SECTION', 'ASIDE', 'FOOTER', 'FORM', 'DIALOG', 'H1', 'H2', 'H3']);
  const IMPLIED = { HEADER: 'banner', NAV: 'navigation', MAIN: 'main', ASIDE: 'complementary', FOOTER: 'contentinfo', FORM: 'form', DIALOG: 'dialog', SECTION: 'region', UL: 'list', OL: 'list', H1: 'heading', H2: 'heading', H3: 'heading' };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const visKids = (el) => Array.from(el.children).filter(visible);
  const pct = (v, d) => Math.round((v / d) * 100);
  const txt = (s) => (s || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const labelOf = (el) => {
    const al = el.getAttribute('aria-label') || el.getAttribute('data-part');
    if (al) return txt(al);
    if (/^H[1-6]$/.test(el.tagName)) return txt(el.textContent);
    const h = el.querySelector('h1,h2,h3,h4,[role=heading]');
    if (h && visible(h)) return txt(h.textContent);
    let own = '';
    for (const n of el.childNodes) if (n.nodeType === 3) own += n.textContent;
    return txt(own);
  };
  const traits = (el, cs) => {
    const t = [];
    if (cs.position === 'fixed' || cs.position === 'sticky') t.push(cs.position);
    if (/(scroll|auto)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) t.push('scroll-x');
    if (/(scroll|auto)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) t.push('scroll-y');
    const snap = cs.scrollSnapType;
    if (snap && snap !== 'none') t.push('snap');
    return t;
  };
  const isKept = (el, r, cs) => {
    if (el.hasAttribute('data-part') || el.hasAttribute('role') || LAND.has(el.tagName)) return true;
    if ((el.tagName === 'UL' || el.tagName === 'OL') && visKids(el).length >= 3) return true;
    const area = (r.width * r.height) / (VW * VH);
    return area >= 0.2 && visKids(el).length >= 2;
  };
  const nodes = [];
  let total = 0;
  const walk = (el, depth, path) => {
    let idx = 0;
    for (const c of Array.from(el.children)) {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'LINK', 'META'].includes(c.tagName)) continue;
      if (!visible(c)) continue;
      const r = c.getBoundingClientRect();
      const cs = getComputedStyle(c);
      let np = path, nd = depth;
      if (isKept(c, r, cs) && depth < 6) {
        const p = path ? path + '.' + idx : String(idx);
        idx++;
        nodes.push({
          path: p, depth: depth + 1, tag: c.tagName.toLowerCase(),
          role: c.getAttribute('role') || IMPLIED[c.tagName] || '',
          part: c.getAttribute('data-part') || '',
          label: labelOf(c),
          cls: (c.getAttribute('class') || '').trim().split(/\s+/)[0] || '',
          box: { x: pct(r.left + scrollX, VW), y: pct(r.top + scrollY, VH), w: pct(r.width, VW), h: pct(r.height, VH) },
          children: visKids(c).length,
          position: cs.position === 'fixed' || cs.position === 'sticky' ? cs.position : '',
          traits: traits(c, cs),
        });
        np = p; nd = depth + 1;
      }
      walk(c, nd, np);
    }
  };
  walk(document.body, 0, '');
  const cnt = (sel) => Array.from(document.querySelectorAll(sel)).filter(visible).length;
  return {
    nodes,
    facts: {
      scrollWidth: document.documentElement.scrollWidth, innerWidth: VW,
      images: cnt('img,svg image,picture'), buttons: cnt('button,[role=button]'), links: cnt('a[href]'),
      inputs: cnt('input,textarea,select'),
    },
  };
}

async function runSteps(page, steps) {
  for (const s of steps || []) {
    if (s.goto) await page.goto(new URL(s.goto, cfg.baseURL).href, { waitUntil: 'load', timeout: 20000 });
    else if (s.click) await page.click(s.click, { timeout: 8000 });
    else if (s.fill) await page.fill(s.fill, String(s.value ?? ''), { timeout: 8000 });
    else if (s.wait !== undefined) { typeof s.wait === 'number' ? await page.waitForTimeout(s.wait) : await page.waitForSelector(String(s.wait), { timeout: 10000 }); }
    else throw new Error('unknown step ' + JSON.stringify(s));
  }
}

const rows = [];
let fails = 0;
const browser = await chromium.launch();
try {
  for (const vp of viewports) for (const theme of themes) {
    const ctxOpt = { viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, colorScheme: theme };
    if (storageState) ctxOpt.storageState = storageState;
    const ctx = await browser.newContext(ctxOpt);
    if (initScript) await ctx.addInitScript(initScript);
    for (const r of routes) {
      const base = slug(r) + '__' + vp.w + 'x' + vp.h + '__' + theme;
      let status = 'ok', note = '', nNodes = 0;
      const page = await ctx.newPage();
      let errors = 0;
      page.on('console', (m) => { if (m.type() === 'error') errors++; });
      page.on('pageerror', () => { errors++; });
      try {
        const url = new URL(r.route, cfg.baseURL).href;
        const resp = await page.goto(url, { waitUntil: 'load', timeout: 25000 });
        if (!resp) throw new Error('no response');
        if (resp.status() >= 400) throw new Error('HTTP ' + resp.status());
        await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
        if (cfg.freezeAnimations !== false) await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
        await runSteps(page, r.steps);
        if (r.waitFor !== undefined) { typeof r.waitFor === 'number' ? await page.waitForTimeout(r.waitFor) : await page.waitForSelector(String(r.waitFor), { timeout: 10000 }); }
        await page.waitForTimeout(250);
        const fin = new URL(page.url());
        if (/\/(sign-?in|log-?in|auth)\b/i.test(fin.pathname) && !/\/(sign-?in|log-?in|auth)\b/i.test(r.route)) throw new Error('redirected to sign-in: ' + fin.pathname);
        const out = await page.evaluate(outlinePage);
        nNodes = out.nodes.length;
        if (!nNodes) throw new Error('0 nodes in outline');
        out.facts.consoleErrors = errors;
        fs.writeFileSync(path.join(opt.out, base + '.json'), JSON.stringify({ route: r.route, name: slug(r), viewport: vp, theme, finalUrl: page.url(), ...out }, null, 1));
        await page.screenshot({ path: path.join(opt.out, base + '.png'), fullPage: !!cfg.fullPage });
      } catch (e) {
        status = 'FAIL'; note = String(e.message || e).split('\n')[0].slice(0, 120); fails++;
      }
      rows.push([r.route, vp.w + 'x' + vp.h, theme, nNodes, status, note]);
      await page.close();
    }
    await ctx.close();
  }
} finally { await browser.close(); }

console.log('ROUTE'.padEnd(28) + 'VIEWPORT'.padEnd(10) + 'THEME'.padEnd(7) + 'NODES'.padEnd(7) + 'STATUS');
for (const [r, v, t, n, s, note] of rows) console.log(r.slice(0, 27).padEnd(28) + v.padEnd(10) + t.padEnd(7) + String(n).padEnd(7) + s + (note ? ' ' + note : ''));
console.log(`RESULT ${fails ? 'fail' : 'ok'} captures=${rows.length} fail=${fails}`);
process.exit(fails ? 1 : 0);
