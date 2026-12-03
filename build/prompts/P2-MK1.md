PATCH MK1 round 2 (the lead's look at $S/build/pmk1pics/panel-360-light.png) | TIER T1 | Budget 20 steps. Close the named finding. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/p2mk1-*.log). S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Work: web branch `mk1` head 4e0d7b4 in $S/build/wt/p2mk1 (`git worktree add $S/build/wt/p2mk1 mk1`, `npm ci`); stack (name p2mk1, ports 5440-5459, TEST_DB_PREFIX=p2mk1), BUILT.
 1. LOW at 360 the button "WRITE MY LETTER" wraps to two lines beside Speak: it stays on one line at 360 (Write my note too, and the longest
    label any kind uses), with Speak still a 44 px or larger microphone button on the same row (shorter Speak, or a smaller label size).
Pictures of the open panel at 360 and 390. Checks: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run lint` (863 or fewer), `npm run check:css`, `npm run build`.
Commit on mk1; do not push; stop your stack by PID; remove your worktrees. Hand back ONCE in 3 lines.
