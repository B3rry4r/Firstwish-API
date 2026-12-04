TASK ST6 (LIVE-AI3 findings after ST5) | TIER T1 | bundle API + web | Budget 120 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST5.md, $S/build/liveai3/REPORT.md and
editor1-1440.png, card-crop.png, change-result-390.png. Never call the real Anthropic API (stand-in answers as the live one did: base harvest-light,
made birthday + 60th/mother, free-form cover with an added photo). Worktrees API $S/build/wt/st6-api (API head in spawn line), web $S/build/wt/st6-web
(web head); stack name st6, ports 5540-5559, TEST_DB_PREFIX=st6. Pictures 390 and 1440, light and dark.
 1. MED wrong set: for "a 60th birthday for my mother" the real model picked base harvest-light, whose set fits only Mother's Day, Thanksgiving and
    Get well, so the editor can only show Mother's Day words. The instruction must list each set's occasions (from the catalogue, not typed) and
    say to pick a set that fits the brief's kind; the checker refuses a base whose set fits none of the answer's made kinds/occasions (problem code
    + path, so the one retry fixes it). Check that every RECIPES kind has at least one set (say which kinds have none, if any).
 2. MED photo not drawn on the cover canvas: in the editor (Free form on, as an AI draft opens) the cover's photo shows in the scene-strip thumbnail
    but not on the canvas (editor1-1440.png). Reproduce with a free-form cover holding the set's photo and an added photo; fix so the canvas draws
    what the thumbnail and Preview draw.
 3. LOW the "Your styles" card shows the set's default cover, not the style's own (darkened) cover. LOW a "title bigger" change made the title
    fill the width edge to edge: keep a margin (size bounded by the frame).
Tests: specs for 1 and 2; API tsc, lint, gates (0 new; no toFixed/parseFloat), contracts, studio specs; web tsc, lint, test:client, build.
Commit on st6 in both repos; do not push; stop your stack by PID (and any browser you start); remove worktrees. Hand back ONCE in 10 lines.
