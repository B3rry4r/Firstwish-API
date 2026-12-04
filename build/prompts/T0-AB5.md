T0 AB5 (a stale spec after the Studio AI merge; the seed export) | TIER T0 | Budget 15 steps. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/t0ab5-*.log). S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Work: a branch `t0ab5` from API ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/t0ab5 (`npm ci`, `npx prisma generate`).
 1. src/modules/ai-writing/tests/api-base-5-ai.spec.ts:48-51 still expects the old stand-in Studio answer ({said, ops: []}). The stand-in now
    gives a realistic draft on purpose (ST3, T0-SI). The case keeps its point: the stand-in's Studio answer parses as a style change: assert
    parseChange is not null, said is one or more plain strings, and base is a real scene-set slug or "blank". Run it with the system text the
    Studio really sends (import the instruction builder) as well as the old short one.
 2. Run `WEB_REPO=/home/user/Firstwish-web node scripts/export-seed-data.mjs` in your worktree; commit the regenerated prisma/seed-data files
    (ChapterSpec.json, SOURCE.json) and run src/**/reference-data.spec.ts.
Checks: `npx tsc --noEmit`, `npm run lint`, the two specs. Commit on t0ab5; do not push; remove your worktree. Hand back ONCE in 3 lines with the head sha.
