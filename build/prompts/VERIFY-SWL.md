VERIFY sw-l | TIER T1 (lean) | Budget 45 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/SWEEP.md, rows A117, A132, A133 in
build/sweep/triage.csv and their lines in build/sweeps/api.md. API branch sw-l 9becb2d (base 9270fc5). Worktree $S/build/wt/vswl-api (detached);
TEST_DB_PREFIX=vswl. Never call a real provider. Logs $S/build/logs/vswl-*.log.
 1. A117 (HIGH risk): render-read takes an address bucket "render-probe", 120 a minute, before isKnown. Who calls the render read: the render worker
    (one address, many reads per video: every picture, clip and font of every scene) and the player? Count the reads one real render of a 10-scene wish
    with 20 photos and clips makes, and whether two renders at once from one worker exceed 120 a minute. A render that can be refused by this limit is HIGH.
 2. A132: maskSecrets blanks bare hex 32+: does it blank anything a person needs to read in a reason (a file id, a uuid without dashes, a payment
    reference)? A133: a 45 s timeout gives 504 provider_timeout and the place is given back exactly once.
 3. r5-chromium-renderer.spec failed 20 tests in the builder's run: run it on head and on base; same FAIL lines on both is not a finding.
Output $S/build/verify/swl/VERDICT.md: MERGE or FIX, findings with severity and file:line. Remove worktrees; hand back ONCE in 10 lines.
