VERIFY sw-h | TIER T1 (lean) | Budget 50 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/SWEEP.md, rows W001, W086, W120 in
build/sweep/triage.csv and their lines in build/sweeps/web.md. Web branch sw-h a9abeac (base fab9c6e). Worktrees $S/build/wt/vswh-web (detached) and an
API worktree at 0be1a02 for the stack (scripts/live/stack.mjs in the web repo, name vswh, ports 5820-5839, TEST_DB_PREFIX=vswh). No real provider.
 1. W001: in a browser at 390 (light), a wish whose kind holds 6 photos with 4 already: pick 4 more; only 2 are sent and the words say so. Pictures.
 2. W086: one real upload each on the maker and the vault through the stack: the server accepts the body with fileName (no 400/422), and the stored
    name shown back is right. Any upload refused is a HIGH.
 3. W120: after a payment's state changes (stand-in), the ticket shows the new state at once, not 8 s late; two wishes never share a cached answer.
 4. W114/W115 GONE claims: spot-check one in code. tsc, test:client on head and base; any new FAIL line is a finding.
Output $S/build/verify/swh/VERDICT.md: MERGE or FIX, findings with severity and file:line, pictures. Stop stack and browsers by PID; remove worktrees.
Hand back ONCE in 10 lines.
