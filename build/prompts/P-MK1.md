PATCH MK1 round 1 | TIER T1 | Budget 40 steps. Close the named findings. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/pmk1-*.log). Read build/prompts/MK1.md and
$S/build/verify/mk1/VERDICT.md. S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Work: web branch `mk1` head 4111625 in $S/build/wt/pmk1 (`git worktree add $S/build/wt/pmk1 mk1`, `npm ci`); API worktree $S/build/wt/pmk1-api at API
ccr-91b3ed11-fx445c; stack by scripts/live/stack.mjs (name pmk1, ports 5440-5459, TEST_DB_PREFIX=pmk1), BUILT, stand-in providers.
 1. MED scripts/live/flows/w5-maker2.mjs: update it to the new words ("Help me write it", "Write my letter", the Speak control, Use this with
    Replace / Add after) so it passes end to end as base did (97 PASS on base); run it.
 2. MED (raised from the verdict's LOW 6: the owner's complaint is losing words): the helper's saved state can never make a save fail. Keep
    makerNote under the server's 8192 cap by measuring the JSON it will send (quotes and line breaks count) and trimming the help words, never
    the letter; the letter save always goes through. A paste over 2000 in the help box says it was cut ("Only the first 2000 characters are
    kept"). Test with 2000 quote marks and 2000 line breaks: the letter saves (200).
 3. LOW 7: Speak is a microphone button on the same row as "Write my letter" (labelled "Speak", 44 px or more), and Close sits at the panel's top
    right. 360 and 1440, light and dark pictures of the open panel.
Checks: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint` (863 or fewer), `npm run check:css`, `npm run build`. No overflow at
360. Commit on mk1; do not push; stop your stack by PID; remove your worktrees. Hand back ONCE in 5 lines.
