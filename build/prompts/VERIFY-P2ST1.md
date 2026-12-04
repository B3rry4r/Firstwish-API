VERIFY P2-ST1 | TIER T2 | Budget 60 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md and build/prompts/P2-ST1.md (the brief).
Branch p2st1 commit 005db85 (local repo /home/user/Firstwish-API), base 62f7c89. `git worktree add $S/build/wt/vp2st1 005db85`, `npm ci`,
`npx prisma generate`. Postgres and Redis may need starting (pg_ctlcluster 16 main start; redis-server --daemonize yes --dir $S/redis). Never call
the real Anthropic API. Logs to $S/build/logs/vp2st1-*.log, gated on the EXIT line.
Attack:
 1. Build the real Studio draft and change requests (the spec's fake fetch, or your own) and compare each body field with Anthropic's rules for
    claude-sonnet-5-5: no forced tool_choice; no temperature/top_p/top_k/thinking disabled/budget_tokens; output_config.effort valid; the
    tool's input_schema plain JSON with every $ref resolving. Also the Help-me-write and ping bodies.
 2. Time: per-attempt fetch and port limits; two attempts plus the database work stay under AI_WAIT_MS; the sweep cannot refund an answer
    that is then kept (or the code handles that race); the port wrapper's limit matches the fetch.
 3. Answers: tool_use; JSON in text; prose; cut_off; refusal; 400/429/500 bodies. Each gives the right reason code, at most one retry where the
    brief says, credits back exactly once, no creator words and no key in the reason or the log (try a key-shaped string in an error body).
 4. Base comparison: the studio, ports, ai-writing and contracts specs on 005db85 and on 62f7c89; any new FAIL line is a finding.
Output $S/build/verify/p2st1/VERDICT.md: MERGE or FIX, findings with severity and file:line. Remove your worktree. Hand back ONCE in 10 lines.
