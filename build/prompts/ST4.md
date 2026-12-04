BUILDER ST4 (the PA: "editing text and background of a template or a style does not work") | TIER T1 | Budget 90 steps.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/st4-*.log). Read build/common-rules.md, ruling SA3
in build/rulings-phase3.md, $S/build/cs1/REPORT.md findings 6, 7, 8 (the PATCH on open); pictures $S/build/cs1/.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Files: components/app/studio/Element.tsx, Canvas.tsx, Layers.tsx, Panels.tsx,
LookPanel.tsx, Editor.tsx (the PATCH on open only); not Start, Home, AiBar (ST3's).
Work: web branch `st4` from web ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/st4 (`npm ci`); API worktree $S/build/wt/st4-api; stack by
scripts/live/stack.mjs (name st4, ports 5500-5519, TEST_DB_PREFIX=st4), BUILT, stand-in providers.
 1. Words: the template Text pane says in one line that the words come from each wish; added text has an "Edit text" button that works by
    mouse, keyboard and touch (Playwright touch at 390); "Your own words" either works end to end or is removed.
 2. Background: each scene's own panel has a plain "Background" control (colour, gradient, picture as today); a covering photo is named with a
    way to it; the "Every scene" vs "This scene" choice is clear. Test on Noir (photo cover), a template without one, and a blank style.
 3. Opening a style sends no save until something changes.
FIRST pictures as it is, then fixed, at 390 and 1440, light. Each edit: save, reload, preview shows it. Checks: `npx tsc --noEmit`, `npm run gates` (0 new),
`npm run test:client`, `npm run lint` (863 or fewer), `npm run check:css`, `npm run build`. Commit on st4; do not push; stop your stack by PID; remove
worktrees. Hand back ONCE in 8 lines.
