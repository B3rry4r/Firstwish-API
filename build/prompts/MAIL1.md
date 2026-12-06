TASK MAIL1 (owner, 6 Dec) | TIER T1 | API (+ web public/ file) | Budget 90 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md. Worktree $S/build/wt/mail1-api (branch mail1,
head in the spawn line), web $S/build/wt/mail1-web; stack mail1, ports 5940-5959, TEST_DB_PREFIX=mail1. Never send a real email.
Cause found by the lead: the owner typed a test account's code (all codes look the same: "Your Firstwish code: N"), and every code email lands in
Gmail Promotions (sender auth is fine: Resend SPF and DKIM pass; the 12 KB branded layout reads as marketing).
 1. Code emails (user sign-in, staff sign-in, staff invite, any other code in src/modules/notices/catalog.ts): a plain transactional layout:
    text first, no images, no web fonts, no banner, no marketing footer, one short line of brand; under 3 KB HTML; the text part kept.
    Subjects say what the code is for: "Firstwish sign-in code: N", "Firstwish team sign-in code: N" (staff), "You are invited to the Firstwish
    team" (invite). The body names the address it was sent to ("for name@...") and what it opens (the app / the team dashboard).
 2. Every email: a stable From "Firstwish <hello@moxnafrica.com>" (check the env, do not change the address), a Reply-To if one exists, and no
    tracking pixel or link tracking in code emails (check the Resend call). Add List-Unsubscribe only to non-code, non-receipt emails.
 3. BIMI preparation (the owner will add DNS and buy nothing yet): in the web repo add public/bimi/firstwish.svg, the Firstwish mark (from the
    site's logo SVG) as SVG Tiny PS (square, solid background, baseProfile="tiny-ps", a <title>, no scripts, no external refs, under 32 KB).
Tests: update notices specs for the new subjects and layout; size check under 3 KB; API tsc and lint; web lint. Commit on mail1 in both repos;
do not push; stop what you start by PID; remove worktrees. Hand back ONCE in 8 lines.
