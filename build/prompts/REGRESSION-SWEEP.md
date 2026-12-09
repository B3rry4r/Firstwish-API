# REGRESSION-SWEEP part A (audit; owner ruling R26 "What else is broken?"). Spawned 9 Dec after release train 1; the head is web 6f4ac86 (live). Part B (the walks: Home player matrix, maker, six consumers) is REGRESSION-SWEEP-B.md.

TASK REGRESSION-SWEEP | audit, read-only (no product code changes) | web | Budget 140 steps | Sonnet. Hand back ONCE, 20 lines.
Read /home/user/Firstwish-API/build/common-rules.md first. $S = the session scratch folder (ask the lead for the path, ports and db prefix).
WHY: a fix to shared code (web 57c47a8 "sw-names": lib/engine/fit-words.ts) broke Studio's text size control, because the verifier checked
the played wish (where the finding was) and not the other screens that render the same element. Find every other break of that kind.
SCOPE: every shared file changed between web 7917099 (6 Dec, before the fix batch) and the head:
`git diff --name-only 7917099..HEAD -- lib/engine components/engine components/wish components/styles styles lib/*.ts`.
The merges that touched them: components/engine/Host.tsx (fb11, sf1, sw2b), engine.css (fb11, g9, sw2, sw2b), MomentEnding.tsx, made/Frame.tsx,
made/StudioHost.tsx, made/studio-host.css (sf1), Preview.tsx (fb17), made/Scene.tsx, BrandMark.tsx (g9); components/wish/* (wa1, fb18, sw2,
fb09, qf3, g9, fb08, fb10, fb11, sw2b); lib/engine/adapt.ts (g8, g9, qf3), fit-words.ts and use-fit-words.ts (sw-names), sheets.ts (sf1),
types.ts (g9); 38 files under components/styles (mostly sw-names, sw2, sw2b, fb11); 15 CSS files under styles/.
DO, for EACH changed shared file: (1) list its consumers by grep of imports (and of CSS class use), as routes and surfaces: the played wish
/w/<id> and /w/house-*, the maker preview, Studio canvas, Studio Preview, the made-style host, the render/video page, the feed player,
the wish detail cover, print card, emails preview; (2) on a local stack (seeded: one wish per house style, one made style, one creator), open
each consumer at 390 and 1280 and compare with the same screen built from 7917099 in its own detached worktree: layout boxes of the changed
element, computed font-size / letter-spacing / line-height / transform / position, console errors, and every control that acts on that
element (Studio: size, spacing, line height, font, case, colour, move, layer, rotate, resize, hide; maker: every field that feeds the
element; played wish: tap, keys, end card, menu). A difference that no finding or ruling asked for is a REGRESSION.
Two writers of one CSS property on one element (inline style set from two code paths) is a finding even if it looks right today:
`grep -rn "style\.\(fontSize\|letterSpacing\|transform\|width\|height\)\|setProperty(" components lib | sort` and pair them per element.
Also run every existing check script once and report any that fails or prints a SKIP or checks zero items: `ls scripts/check-*.mjs
scripts/test-*.mjs` (a check that skips is itself a finding).
Do NOT re-test the Studio text size/spacing bug itself (task STUDIO-TEXT has it) or the Home tab (HOME-RESTORE has it).
REPORT to $S/build/regression-sweep.md and hand back: one row per finding: shared file, the merge that changed it, the consumer that broke,
what differs (measured numbers), severity (blocker/high/medium/low), how to reproduce; then the list of two-writer pairs; then the checks
that skip. Pictures (base | head) to $S/build/rspics. Stop what you start by PID; remove your worktrees; never push.
