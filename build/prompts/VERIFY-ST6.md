VERIFY ST6 | TIER T1 (lean) | Budget 55 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST6.md, $S/build/liveai3/REPORT.md.
API branch st6 aac350d (base 1ac53e8), web branch st6 39b0feb (base 1ad0f63). Worktrees $S/build/wt/vst6-api, vst6-web; stack scripts/live/stack.mjs
in the web repo (name vst6, ports 5560-5579, TEST_DB_PREFIX=vst6). Never call the real Anthropic API. Logs $S/build/logs/vst6-*.log.
 1. Set fit: the instruction lists each set's occasions from the catalogue (not typed); a stand-in answer with base harvest-light for a birthday
    is refused with the hint and the retry picks a fitting set; a fitting answer passes for 3 kinds; credits back once when both fail. The
    builder changed standin-studio-draft.spec.ts's fixture: does the spec keep its point?
 2. Cover photo: a free-form cover with the set's photo and an added photo draws both on the canvas at 390 and 1440 (Free form on), as the
    scene strip and Preview do; a photo with no file shows the sample wish's photo, never 0 height.
 3. The styles card shows the style's own (changed) cover. A grown title fits one line inside the frame margin at 390 and 1440, a long
    two-word name wraps only between words, never inside a word; the normal (ungrown) title of 3 other sets is unchanged vs base.
 4. Base comparison: API studio specs and web test:client on head and base; any new FAIL line is a finding.
Output $S/build/verify/st6/VERDICT.md: MERGE or FIX, findings with severity and file:line, pictures. Stop your stack and browsers by PID; remove
worktrees. Hand back ONCE in 10 lines.
