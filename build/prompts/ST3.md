BUILDER ST3 (the Studio start: the AI's whole draft applied; "cannot start fresh"; the describe box is a real brief) | TIER T1 | Budget 90 steps.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/st3-*.log). Read build/common-rules.md, rulings SA1
(c) and SA2 in build/rulings-phase3.md, $S/build/cs1/REPORT.md findings 2 (web part), 4, 5 and the describe-box note; pictures $S/build/cs1/.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Files: components/app/studio/Start.tsx, Home.tsx, AiBar.tsx (the change path's
apply only), lib/studio* (draft apply); not Element, Canvas, Layers, Panels (ST4's).
Work: web branch `st3` from web ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/st3 (`npm ci`); API worktree $S/build/wt/st3-api at API
ccr-91b3ed11-fx445c; stack by scripts/live/stack.mjs (name st3, ports 5480-5499, TEST_DB_PREFIX=st3), BUILT, stand-in providers.
 1. SA1 (c): a draft's answer is applied whole (base, theme, scenes, made, tags) into the new style; a change's answer applies its ops and parts.
    Make the stand-in's draft answer realistic enough to show it (a scene set, a theme, a changed scene). No "credits used, nothing made" path.
 2. SA2: at the draft limit, Start says so up front with "Open my draft" and "Delete it and start again" (delete asks once); the describe,
    template and blank starts are off with that reason; no clipped toast at 390. A 402 from the server (a race) shows the same words.
 3. SA2: the describe box is a multi-line brief with the guidance and two full examples, the line on what the AI makes, the cost and the
    credits left; on Studio home too.
FIRST pictures as it is, then fixed, at 390 and 1440, light and dark. Checks: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint`
(863 or fewer), `npm run check:css`, `npm run build`. Commit on st3; do not push; stop your stack by PID; remove worktrees. Hand back ONCE in 8 lines.
