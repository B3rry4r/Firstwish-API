VERIFY ST7 | TIER T1 (lean) | Budget 55 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST7.md, $S/build/liveai4/REPORT.md
and change-result-390.png. API branch st7 c5b8243 (base b3af5b9), web branch st7 896ff31 (base 5422d9b). Worktrees $S/build/wt/vst7-api, vst7-web; stack
scripts/live/stack.mjs in the web repo (name vst7, ports 5580-5599, TEST_DB_PREFIX=vst7). Never call the real Anthropic API. Logs $S/build/logs/vst7-*.log.
 1. Ground check: the live case (white italic on peach, light date/kicker/"SCROLL DOWN") is refused with a path the retry can fix; a fixed answer passes;
    text on the photo is not refused; an ordinary set cover with no added photo is unchanged vs base. The builder edited the st5-ai.spec fixture: does the
    spec keep its point? Are the assumed 2.1 height and 35% fade plausible against how the web draws an added photo?
 2. Halo: on the live case, which of the cover's visible words (title, greeting, date, kicker, "SCROLL DOWN") are drawn by the two halo'd nodes and which by
    the set's own components (no halo)? Any word over the photo left with no halo and no check is a finding. Halo present in editor, Preview, card and the
    sent wish view; absent on text not over a photo. Measure computed text-shadow at 390 and 1440, light and dark.
 3. Card: draws the style's own added photo/overlay/words; three ordinary styles' cards unchanged vs base. The new setState-in-effect lint warning in
    legibility.ts: harmless or a render loop? Web lint warnings vs base.
 4. Base comparison: API studio specs and web test:client on head and base; any new FAIL line is a finding.
Output $S/build/verify/st7/VERDICT.md: MERGE or FIX, findings with severity and file:line, pictures. Stop your stack and browsers by PID; remove
worktrees. Hand back ONCE in 10 lines.
