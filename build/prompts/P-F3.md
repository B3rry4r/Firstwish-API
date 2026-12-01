PATCH F3 round 1 | TIER T1 | Budget 25 steps. Close the named finding. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=pf3). S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Read build/handover/verdicts/f3-VERDICT.md. Work: API branch `f3` head 382a146 in your own worktree $S/build/wt/pf3 (`git worktree add $S/build/wt/pf3 f3`).
 M4 (ai-writing.service.ts:72): sayOnce collapses ANY repeated capitalised word ("Happy, Happy day" to "Happy day", "Bora Bora", "Mary Mary").
    Collapse only a doubled copy of the wish's own name (passed in), at the start of the letter or a greeting line; leave every other repeat.
    Specs: "Aisha, Aisha," once; "Happy, Happy day", "Bora Bora", a two-word name "Mary Mary" (its name "Mary Mary") kept.
Checks: typecheck; the WHOLE `npm run lint`; scripts/gates.sh; the ai-writing specs. Commit on f3; do not push; remove your worktree. Hand back ONCE in 5 lines.
