T0 SI (stand-in order, test-only) | TIER T0 | Budget 15 steps. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/t0si-*.log). S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Work: API branch `st-int` head 5047403 in $S/build/wt/t0si (`git worktree add $S/build/wt/t0si st-int`, `npm ci`, `npx prisma generate`).
 1. src/common/ports/adapters/standins.ts standinAnswer (~l.506-516): with a forced tool, a Studio request (its system says "Studio style")
    gets standinStyle(prompt) (the realistic draft, change or blank answer), not fillSchema; other tool requests keep fillSchema. A spec: a
    stand-in Studio draft on the stand-in comes back with a scene set, a theme and a changed scene, and passes parseChange.
Checks: `npx tsc --noEmit`, `npm run lint`, `npm run gates` (0 new), the studio and ports specs. Commit on st-int; do not push; remove your worktree.
Hand back ONCE in 3 lines with the head sha.
