VERIFY sw-a | TIER T2 (lean: two small erase changes) | Budget 50 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/SWEEP.md, rows A035 and A121 in
build/sweep/triage.csv and their lines in build/sweeps/api.md. API branch sw-a 882041a (base 76ae80f). Worktree $S/build/wt/vswa-api (detached);
TEST_DB_PREFIX=vswa. Never call a real provider. Logs $S/build/logs/vswa-*.log.
 1. A121: renderJob.deleteMany in wish-lifecycle releaseFiles. Which paths call releaseFiles: only the final erase, or also a restorable remove
    (30-day window)? A restored wish must keep its paid video. Does anything read a RenderJob for money (videoRefunded, refunds, ledger, payments
    FKs, staff numbers)? A deleted row must not lose a refund owed or break a money read. A run still holding the job: no crash, no write.
 2. A035: the style.creator UPDATE. Only that account's creator ids are cleared; another creator's styles and a template creator's id are untouched;
    royalties/earnings reads for other creators are unchanged; the update runs inside the erase transaction.
 3. The changed spec ab19-r2-h1-m1 ("failed" became "skipped"): does it keep its point? Affected specs on head and base; any new FAIL line is a finding.
Output $S/build/verify/swa/VERDICT.md: MERGE or FIX, findings with severity and file:line. Remove worktrees; hand back ONCE in 10 lines.
