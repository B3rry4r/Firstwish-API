T0-ST5G | TIER T0 | Budget 20 steps. S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Logs $S/build/logs/t0st5g-*.log.
The gate "no float money (parseFloat/toFixed/toPrecision in src)" fails on API e2e head (branch ccr-91b3ed11-fx445c, head in your spawn line):
src/modules/studio/studio-contrast.ts:89 uses r.toFixed(1) for a contrast ratio in a hint. Round without those calls (e.g. Math.round(r * 10) / 10)
and keep the hint text the same otherwise. Do not edit the gate. Worktree $S/build/wt/t0st5g (`git worktree add -b t0st5g ...`), npm ci;
run `npm run gates`, tsc, lint, and src/modules/studio/tests/st5-ai.spec.ts (a test DB with TEST_DB_PREFIX=t0g), each gated on EXIT.
Commit on t0st5g; do not push; remove your worktree. Hand back ONCE in 3 lines.
