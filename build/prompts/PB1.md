TASK PB1 (a tester's findings on the live site; owner ruling OW5) | TIER T2 (a price) | bundle API + web | Budget 120 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md and OW5 in build/rulings-phase3.md. Worktrees
$S/build/wt/pb1-api (API head in your spawn line) and $S/build/wt/pb1-web (web head); stack scripts/live/stack.mjs (name pb1, ports 5500-5519,
TEST_DB_PREFIX=pb1). No real payment, no production write: the change reaches production only through the deploy (preDeploy runs migrate and seed).
Live price book today (GET /v1/price-book): pass.year price 2000000 kobo, list 3500000, promotion percentOff 40; every other promoted item is
exactly list x 0.6. Photos per wish from entitlements: moment 6, keepsake 15, signature 15, premiere 20; "five more photos" (+5) on keepsake and
signature; so at most 20.
 1. HIGH money: the Pass's sale price becomes 2100000 kobo (OW5). Find where it is set (seed data, a price-book version, a promo field) and change
    it the way the book changes prices (a new version if that is the rule, never an edit of a sold line), so a deploy makes production show
    ₦21,000 everywhere (pricing page card and text "₦21,000 at 40% off, list ₦35,000", checkout, receipts, staff). Anything already sold
    keeps the price it was sold at. Say how production gets it (the seed on deploy, a marker, or staff) and prove it on the local stack.
 2. The gate this lacked: a spec that every item in the promotion has its sale price = list x (100 - percentOff) / 100 (to the naira), and that
    every "% off" the web shows is worked out from the book, not typed.
 3. MED copy: /make's line "Choose a kind, give us a name, 6 to 15 photos and one voice note" is wrong: say the photo count follows the ticket
    (e.g. "up to 20 photos"), from the book's numbers, not typed. The pricing page's Signature card states its photos ("Up to 15 photos", from
    the book) like the other cards. Check every other place the web states a photo count against the book.
 4. LOW copy: the footer "Made in PH" becomes "Made in Port Harcourt" (every page; search the web for other "PH").
Tests: specs for 1-3; API tsc, lint, gates (0 new), contracts; web tsc, lint, test:client, records, build. Pictures at 390 and 1440 of /pricing
(Pass and ticket cards), /make, the footer. Commit on pb1 in both repos; do not push; stop your stack by PID; remove worktrees. Hand back ONCE
in 10 lines: where the price lives and how production gets 21,000, files, pictures, EXIT lines.
