TASK QF4 (QA-FULL, Studio) | TIER T1 | web | Budget 90 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/sweeps/qa-full-6dec.md (MED8, MED9).
Worktree $S/build/wt/qf4-web (head in the spawn line; QB1's Studio changes are in); stack qf4, ports 6200-6219. Never call the real AI.
 1. MED8: the Studio editor opens with another person's sample text and clips the cover name: a new style opens with the creator's own
    name/handle or neutral placeholder words, and the cover name never clips at 360/390/1440 (measure).
 2. MED9: "Open plan" and "6 credits" open the same sheet: each opens what its label says (plans vs credits). "Needs the Creator plan"
    starters do nothing on tap: a tap explains and offers the plan.
 3. Tap every control in the Studio tabs once and list any other control that does nothing or does not do what its label says; fix those.
Tests: web tsc, lint, test:client, build; pictures 390 light/dark. Commit on qf4; do not push; stop by PID; remove worktree. Hand back ONCE in 10 lines.
