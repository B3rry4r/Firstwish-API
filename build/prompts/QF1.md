TASK QF1 (QA-FULL, make a wish) | TIER T1 | web (+API if the cause is there) | Budget 120 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/sweeps/qa-full-6dec.md (HIGH1, MED1, MED5,
LOW1-4) and the pictures in $S/build/qa-full/. Worktrees $S/build/wt/qf1-web, qf1-api (heads in the spawn line; QB1's Skip fix is in);
stack qf1, ports 6160-6179, TEST_DB_PREFIX=qf1. Pictures 360 and 390, light/dark, before/after.
 1. HIGH: "My favourite memory" Continue saves the memory text as the wish NAME and jumps to step 1; the memory chapter is then missing. Find
    the field mix-up (likely the same keyAfter/at logic or a field key clash), fix it, and add a client test that types every question of
    every kind and checks each answer lands in its own field and the next screen is the next question.
 2. MED: every "Make a wish" tap while signed in makes another empty draft: reuse the open empty draft (or make the draft only on first save).
 3. MED: the welcome date picker covers the fields and allows past days: no past days for an upcoming date; nothing covered at 360.
 4. LOW: "Pick the first" made clear; no dead Continue on kind/occasion steps (it continues or is hidden until chosen); the photos hint not
    hidden under Continue; no line across the wax seal.
Tests: web tsc, lint, test:client, build; drive the whole maker for love, birthday and wedding at 390. Commit on qf1; do not push; stop by PID;
remove worktrees. Hand back ONCE in 10 lines.
