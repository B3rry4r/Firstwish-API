AUDIT7 (owner, 6 Dec evening: "properly audit this app"; QA keeps finding bugs). You are ONE auditor of ONE section. Findings only: never edit
code, never commit, never push. S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
How to work:
- Act like a real person who has never seen the app: phone first (Playwright, 390x844, then 360), then desktop 1440. Light and dark.
  Tap EVERY control in your section, every state (empty, loading, error, long text, many items), Back, reload mid-flow, double-tap.
- Judge it as the owner would: does every control work, does the screen make sense without explanation, is anything a dead end, is any
  important action (sharing, "make one like this", sign-up, upgrade, next step) hidden where people will not find it, is copy unclear,
  does anything look broken, clipped, overlapping, unreadable, or off-brand compared with the rest of the site.
- Compare promises: what the public pages (home, how, pricing, the section's own page) say this section does, against what it does.
- Live site: https://firstwish.moxnafrica.com (API https://api-production-693c69f8.up.railway.app). Buy nothing, publish nothing to Now
  Showing, report nothing, send nothing to real people, never type a password, never touch other people's wishes beyond viewing public ones.
  Sign in with the address in your spawn line using the emailed code (read ONLY Firstwish sign-in code emails, newest first, in the owner's
  Gmail; Gmail may show the base address, so match by time). Sign in ONCE and reuse the session (storageState): codes are limited per IP.
  Never write the address into any file, picture name or report: call it "test account".
- One browser, one page at a time; close contexts; stop every process you start by PID. Pictures to $S/build/audit7/pics/<section>-*.png.
Output: write $S/build/audit7/<section>.md: one row per finding:
  ID | severity (HIGH = broken or blocks a person / money / trust; MED = works badly, confusing, hidden key action; LOW = polish) |
  where (URL + control) | steps | expected | actual | picture.
Then hand back ONCE in 10 lines: counts by severity and the 5 worst findings. Budget: 70 steps.
