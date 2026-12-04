BUILDER ST2 (owner ruling OW3: the Open plan starts with 6 credits once) | TIER T2 (credits) | Budget 50 steps.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/st2-*.log). Read ruling OW3 in build/rulings-phase3.md
and $S/build/cs1/REPORT.md finding 4. S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Files: scripts/seed.mjs (creator.open.creditsOnce),
src/modules/studio/creator-state.service.ts, a one-off guarded top-up, their specs; the web only if a page writes "3 credits" by hand (then web branch st2).
Work: API branch `st2` from API ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/st2 (`npm ci`, `npx prisma generate`).
 1. The price book gives Open 6 credits once; a new creator row starts with 6.
 2. Creators already made with the old 3: each Open creator who has never bought credits or a plan gets +3 ONCE, in one transaction, recorded so
    it can never run twice (a ledger line or a marker; follow how credits are recorded today). Creators who bought anything are left as they are
    (they already could draft). Runs on deploy (the seed step or a migration), safe to run again. A spec for: once only, buyers untouched, two
    deploys at once.
 3. Every place that says what Open gives (the site's plan tickets, the app's plan sheet, emails) shows 6 from the price book: grep the web for
    a hand-written 3; list each in your hand-back.
Checks: `npx tsc --noEmit`, `npm run lint`, `npm run gates` (0 new), contracts, the studio and seed specs. Commit on st2; do not push; remove your worktree.
Hand back ONCE in 6 lines.
