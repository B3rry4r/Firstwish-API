VERIFY (lean, T1) | Budget 45 steps | You did not build this. Test, do not trust. Findings only; fix nothing.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, the task's brief build/prompts/<TASK>.md and the
builder's claims (in your spawn line). Make detached worktrees of the task branch(es) at the heads given: $S/build/wt/v-<task>-web / -api
(`git worktree add --detach`); stack v<task>, ports in your spawn line, TEST_DB_PREFIX=v<task>. Compare with the base (the ccr branch) where a
failure appears: a failure also on base is pre-existing, report apart.
 1. Every claim: true or false, with what you ran or measured. 2. The brief's asks: each met or not. 3. Attack: edge states, empty data,
 360 width (scrollWidth <= innerWidth), dark mode, keyboard, double taps, back button; for API, bad input and someone else's data.
 4. Affected specs, tsc, lint on changed files, test:client/build where web changed. One light/dark picture pair per changed screen at 390.
Severity: BLOCKER/HIGH/MED/LOW. Verdict: merge or fix (fix if any BLOCKER/HIGH/MED). Stop all you start by PID; remove your worktrees.
Hand back ONCE in 20 lines: verdict, findings one line each, picture paths.
