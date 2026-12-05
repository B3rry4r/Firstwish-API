SWEEP builder | tier and bundles in your spawn line | Budget: T2 130 steps (+40 per extra bundle), T1 90 (+30), T0 40 (+20).
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md. Your rows are in build/sweep/triage.csv (column
bundle); the full text of each row is the line it came from in build/sweeps/api.md or web.md (grep its words). Fix exactly those rows, nothing else.
For each row first confirm it is still true on your head (a repro, a grep or a failing spec). If it is already fixed, say GONE with the proof; if it
needs a product choice or a new capability, stop on that row and say OWNER or FEATURE. Never change a price, a promise, a legal text or a money rule
on your own. Worktree(s) under $S/build/wt/<branch>-api or -web from the heads in your spawn line, on the new branch named there; stack and ports as
given; TEST_DB_PREFIX=<branch>. Never call a real provider. Tests: a spec for every fixed row (T0: the affected spec or a grep proof is enough);
API tsc, lint, gates (0 new), contracts, affected specs; web tsc, lint, test:client, and build when you touched a page. Logs to
$S/build/logs/<branch>-*.log, print tail -n 15 ending in EXIT n. Commit on your branch, do not push; stop what you start by PID; remove worktrees.
Hand back ONCE in 10 lines: head sha per repo; per row FIXED / GONE / OWNER / FEATURE with one line of proof; tests with EXIT lines.
