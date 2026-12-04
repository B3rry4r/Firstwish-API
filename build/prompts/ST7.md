TASK ST7 (LIVE-AI4 findings after ST6) | TIER T1 | bundle API + web | Budget 120 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST6.md, $S/build/liveai4/REPORT.md and
change-result-390.png, change-result-1440.png, styles-card-390.png. Never call the real Anthropic API (stand-in answer as the live one: set Love · Birthday,
free-form cover with an added photo across the top fading into a peach ground; after "Make the cover darker and the title bigger" the title is plum over the
photo, "Happy birthday, Babe." white italic on peach, the date, kicker and "SCROLL DOWN" light on light). Worktrees API $S/build/wt/st7-api (API head in spawn
line), web $S/build/wt/st7-web (web head); stack name st7, ports 5560-5579, TEST_DB_PREFIX=st7. Pictures 390 and 1440, light and dark.
 1. MED text on the ground of a photo scene is not checked: studio-contrast.ts skips any scene with a photo. Check every text layer whose box sits on the
    ground (outside the photo box, or on the part where the photo fades into the ground) against that ground: 3:1 for text 24 px and up, 4.5:1 below.
    Only text whose box sits on the photo itself is left out of the ratio check. Problem code + path, so the one retry fixes it. Specs: the live case
    (white on peach, light small lines) is refused; a fixed answer passes; a text on the photo is not refused.
 2. MED text over the photo itself: the renderer draws a legibility halo behind any text layer that overlaps a photo (dark halo for light text, light
    halo for dark text, from the text colour), the same in the editor, Preview, the card and the sent wish (one shared engine path, no fork). Measure
    the halo on the computed style; pictures of the live case before and after.
 3. The instruction tells the model the rule in one or two lines (text on the ground meets the ratio; "darker" darkens the photo's overlay and keeps text
    readable). LOW the "Your styles" card shows the cover photo without the style's changes (darkened overlay): find why and draw the style's own cover.
Tests: specs for 1 and 2; API tsc, lint, gates (0 new; no toFixed/parseFloat), contracts, studio specs; web tsc, lint, test:client, build.
Commit on st7 in both repos; do not push; stop your stack by PID (and any browser you start); remove worktrees. Hand back ONCE in 10 lines.
