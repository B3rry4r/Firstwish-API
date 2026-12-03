VERIFIER MK2 (photo order by captions; opening time in the chosen zone; small faults) | TIER T1 | Budget 40 steps. You did not build this. Test, do not trust.
You fix nothing. Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/mk2/NOTES.md. Read
build/prompts/MK2.md, ruling MK2 in build/rulings-phase3.md, $S/build/ma1/REPORT.md findings 4, 6, 9, 10, 11; pictures $S/build/ma1/pics (before), $S/build/mk2/pics.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Under test: web branch `mk2` head f7df2c1 (on 4bcb9fb) in your own detached worktree
$S/build/wt/vmk2 (`npm ci`); base worktree at 4bcb9fb; API worktree at API ccr-91b3ed11-fx445c. Stacks by scripts/live/stack.mjs (names vmk2, vmk2b, ports
5540-5579, TEST_DB_PREFIX=vmk2), BUILT, stand-in providers.
 1. Photo story: "Order by my captions" off with its reason until 2 captions; on with 2; no 422, no console error; base shows the 422.
 2. Zone: browser in UTC with Lagos chosen, and browser in Lagos with London and New York chosen: the day step, the ticket, the maker preview
    (cover date and sealed opening) say the same moment; a time near midnight that falls on another day in the chosen zone shows that day.
    The note's `zone` (lib/draft.ts build) is never sent to the server (watch the PATCH bodies) and an old saved note with no zone still loads.
    The recipient's own page (the published wish) is unchanged from base: say what zone it shows.
 3. "Time zone" label like DAY and TIME; gap under "40% off"; "Add N more photos to continue." count is right as photos are added and removed.
 4. Console errors on the BUILT maker on branch and base (each new one listed); no overflow at 360. `npx tsc --noEmit`, `npm run gates` (0 new),
    `npm run test:client`, `npm run lint` (863 or fewer), `npm run build`.
Write $S/build/verify/mk2/VERDICT.md (12 lines or fewer): MERGE or FIX FIRST, NOT run. Stop your stacks by PID; remove worktrees. Hand back ONCE in 6 lines.
