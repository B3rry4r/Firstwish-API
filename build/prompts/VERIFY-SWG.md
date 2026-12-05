VERIFY sw-g | TIER T1 (lean) | Budget 40 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/SWEEP.md, rows A100, A110, A129 in
build/sweep/triage.csv and their lines in build/sweeps/api.md. API branch sw-g 0d7a5a5 (base 9bab302). Worktree $S/build/wt/vswg-api (detached);
TEST_DB_PREFIX=vswg. Never call a real provider. Logs $S/build/logs/vswg-*.log.
 1. A100 (fillClipLengths shares reads, remembers unreadable ids per process, bounded 5000): a clip unreadable once and fixed later is not stuck
    "unreadable" forever in a running process in a way a user would see? A 503 is not remembered? Any race between parallel readers?
 2. A110: a legacy HEIC studio file gives url null and the list still answers; the web handles a null url (grep its use) without a broken picture.
 3. A129: a photo moved into voice/cover/clip/sound is checked (422); an ordinary wish save with the same file in two roles it is allowed is not refused.
 4. git diff 9bab302 0d7a5a5 -- prisma/migrations is empty. Affected specs on head and base; any new FAIL line is a finding.
Output $S/build/verify/swg/VERDICT.md: MERGE or FIX, findings with severity and file:line. Remove worktrees; hand back ONCE in 10 lines.
