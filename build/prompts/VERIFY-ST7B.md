VERIFY ST7 round 1 | TIER T1 (lean) | Budget 45 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST7.md, $S/build/verify/st7/VERDICT.md.
API st7 2f7633c (base b3af5b9), web st7 009c149 (base 5422d9b). Worktrees $S/build/wt/vst7b-api, vst7b-web; stack name vst7b, ports 5580-5599,
TEST_DB_PREFIX=vst7b. Never call the real Anthropic API. Logs $S/build/logs/vst7b-*.log.
 1. Re-test each of the 5 earlier findings. Measure the halo on the live case's words at 390 dark and 1440 light, the cells the builder did not run, and in
    Preview. Every word over the photo has one; no word off the photo has one.
 2. The builder judges accent/muted at 3:1 (not 4.5:1 for small text), and does not judge a draft's own palette. Is any small word on the ground (off the
    photo) of the live case left below 4.5:1 with no halo? If so, give the ratio and say whether a user would see it.
 3. useHalos/haloPass on Host: any render loop, layout jump, or cost on a 10-scene wish (time a scroll)? Three ordinary styles' cards and one ordinary
    sent wish, compared with base in pictures: any change other than halos over photos is a finding.
 4. Base comparison: API studio specs and web test:client on head and base; any new FAIL line is a finding.
Output $S/build/verify/st7b/VERDICT.md: MERGE or FIX, findings with severity and file:line, pictures. Stop your stack and browsers by PID; remove
worktrees. Hand back ONCE in 10 lines.
