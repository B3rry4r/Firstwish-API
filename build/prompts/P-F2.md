PATCH F2 round 1 (ruling WL3) | TIER T1 | Budget 40 steps. Close the named findings. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/pf2-*.log).
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/prompts/F2.md, build/handover/verdicts/f2-VERDICT.md, ruling WL3.
Work: web branch `f2` head ff27b21 in your own worktree $S/build/wt/pf2 (`git worktree add $S/build/wt/pf2 f2`, `npm ci`); API worktree $S/build/wt/pf2-api
at API ccr-91b3ed11-fx445c (`npm ci`, `npx prisma generate`); stack by scripts/live/stack.mjs (name pf2, ports 5440-5459, TEST_DB_PREFIX=pf2), BUILT.
 1. WL3: take out L7 entirely (lib/link-gone.ts and every caller): missing links answer as they did on 2d418b0, with no request to the server
    beyond the page's own read. Show: 70 page loads of /w/<real slug> from one place do not lock the link (no 429 on the next GET).
 2. M5 the-aisle: Back and Next are 15 x 15 at 360 and 28 x 28 at 1440 (the-aisle.css:131): 44 px or more, each press moves on, at 360 and 1440;
    not drawn under the render page (`node scripts/live/flows/r4.mjs` with R4_CASES limited to the-aisle: done and clean).
Checks: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run lint` (863 or fewer), `npm run check:css`, `npm run build`. Commit on f2; do not push; stop
your stack by PID; remove your worktrees. Hand back ONCE in 6 lines.
