TASK ST5 (live findings of LIVE-AI2: the AI style works, the result looks wrong) | TIER T1 | bundle API + web | Budget 140 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST1.md, ST3.md (what exists),
$S/build/liveai2/REPORT.md and its pictures (editor1-1440.png, change-result-390.png, preview1-390.png). Never call the real Anthropic API: the
stand-in answers locally (make it answer like the live one did: base harvest-light, theme gold, cover with an added photo and name, a change that
darkens the cover). Worktrees: API $S/build/wt/st5-api from the API head in your spawn line, web $S/build/wt/st5-web from the web head; local
stack scripts/live/stack.mjs (name st5, ports 5460-5479, TEST_DB_PREFIX=st5). Pictures at 390 and 1440, light and dark.
Find the cause of each, then fix (file:line in the hand-back):
 1. MED the editor and Preview of an AI draft for a 60th birthday show "Happy Mother's Day" words: the sample wish shown should follow the
    style's made-for (the first made kind/occasion the set has), on open, for an AI draft and for any style.
 2. MED the cover's ground stays grey-beige although the theme is gold (#fbf1e0, accent #c98a1e): find what overrides the theme on that scene
    (a scene look, a paper, a fixed colour) and make an AI draft's theme show, or have the AI set the scene's own look when the set fixes it.
 3. MED the photo the AI added to the cover does not show on the canvas: an added photo with no file must show the sample wish's photo (as a
    template photo does) or not be added at all.
 4. MED "Make the cover darker and the title bigger" resized the AI's small added name, not the set's big centred title, and left it dark on
    dark. The change request must name the target scene's real layers (ids, kinds, which is the title) so the model can change them; after
    any change, every text layer on a scene must keep contrast >= 3:1 with its ground (the checker refuses an answer that breaks it, with the
    layer path, so the one retry fixes it).
 5. LOW "Your styles" card thumbnail is blank for an AI draft.
Tests: specs for each (the checker's contrast rule, the change request names layers, sample wish by made-for), plus the affected studio specs;
API tsc, lint, gates (0 new), contracts; web tsc, lint, test:client, build. Commit on branches st5 (API) and st5 (web); do not push; stop your
stack by PID; remove your worktrees. Hand back ONCE in 12 lines: causes, fixes, pictures, EXIT lines.
