VERIFIER ST4 (Studio: edit text, change background, no save on open) | TIER T1 | Budget 50 steps. You did not build this. Test, do not trust. You fix
nothing. Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/st4/NOTES.md. Read
build/prompts/ST4.md, ruling SA3, $S/build/cs1/REPORT.md findings 6-8; pictures $S/build/st4/. S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Under test: web branch `st4` head c18d990 (on 5e301c5) in $S/build/wt/vst4 (`npm ci`); base worktree at 5e301c5; API worktree at API ccr-91b3ed11-fx445c.
Stacks by scripts/live/stack.mjs (names vst4, vst4b, ports 5700-5739, TEST_DB_PREFIX=vst4), BUILT, stand-in providers.
 1. The `touched` flag (Editor.tsx): the biggest risk is an edit that no longer saves. Drive EVERY kind of edit on branch (text size, colour,
    font, Look preset, theme ground, scene gradient, background picture, add/move/resize/delete an element, edit text, layout tool, moment,
    opening/ending pick, undo and redo, an AI change on the stand-in): each saves (watch the PATCH) and survives reload. Compare with base.
 2. Words: template Text pane line; "Edit text" by mouse, keyboard (Tab + Enter) and touch at 390; typed text saved, reloads, shows in Preview.
    "Your own words" is gone with nothing left pointing at it.
 3. Background: the Layers card, This scene vs Every scene, "A photo covers this background" with Go to photo on Noir cover; a template
    without a photo; a blank style; the change shows on the canvas and in Preview on that scene.
 4. Console errors on the BUILT studio, branch vs base; no overflow at 360 and 390; `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`,
    `npm run lint` (863 or fewer), `npm run build`.
Write $S/build/verify/st4/VERDICT.md (14 lines or fewer): MERGE or FIX FIRST with findings by severity, NOT run. Stop your stacks by PID; remove worktrees.
Hand back ONCE in 6 lines.
