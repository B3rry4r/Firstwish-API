// The one live check after a release: status, sideways scroll and console errors on the main public pages, phone and desktop.
//   node build/handover/tools/livecheck.cjs        (uses the machine's Playwright; prints one line per page)
// Pair it with curl checks of the redirects (/studio, /love, /business/plans: 307) and https://api-production-693c69f8.up.railway.app/v1/health.
const { chromium } = require('playwright');
const SITE = process.env.SITE || 'https://firstwish.moxnafrica.com';
const PAGES = ['/', '/styles', '/creators', '/pricing', '/sign-in', '/w/house-status', '/nope-xyz'];
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const w of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
    for (const p of PAGES) {
      const pg = await ctx.newPage(); const errs = [];
      pg.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 120)));
      pg.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 120)));
      const r = await pg.goto(SITE + p, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
      const ov = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => 'x');
      out.push(`${w} ${p} ${r ? r.status() : 'ERR'} overflow=${ov} errors=${errs.length}${errs.length ? ' ' + errs[0] : ''}`);
      await pg.close();
    }
    await ctx.close();
  }
  console.log(out.join('\n')); await b.close();
})();
