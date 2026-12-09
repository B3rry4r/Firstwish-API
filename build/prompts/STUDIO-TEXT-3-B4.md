# STUDIO-TEXT-3-B4 (the B12 builder continues; written 9 Dec after B12 came back: Runway and Invitation 142 of 142 cells)

TASK STUDIO-TEXT-3-B4 | T1 | web | branch `studio-text` (continue from e334d91) | Budget 110 steps | Sonnet. Hand back ONCE, 14 lines.
Prefix st3b, ports 6950-6952, $S as before. Never push. Rule of the family: a style measures its OWN fit without the creator's text
settings; the shown size is own x the creator's percent; nothing in a style overwrites or clears the Studio rig's inline write.
0. FIRST merge the local web work branch (ccr-91b3ed11-fx445c, now ee256db) into studio-text in your own worktree; name every conflicted
   file and how you resolved it. API worktree at the API work branch head. Rebuild, re-run your Runway + Invitation matrix once: it must
   still say 0 FAIL. Every number after this is measured on the merged head (it is what will ship).
1. HIGH, from the regression sweep (notes/regression-sweep/REPORT-A.md finding 5): in the Studio canvas of a made draft, the chapter
   scenes "A few words", "The photo story", "Voices" show their second `[data-layer=title]` at 28px where the 6 Dec build (7917099)
   shows 70px (letter spacing -0.28px for -0.7px; box height 12px for 61/92/31 at 390 and 16px for 81/121/40 at 1280). It came with
   sw-names 57c47a8 (lib/engine/fit-words.ts). That was measured on the LIVE head, not on studio-text: measure it on your merged head
   first. If it is already right, say so with the numbers. If not, find the writer with the probe (notes/studio-text-3/probe-st3.mjs.txt)
   and fix it at the cause. Either way add cells to scripts/check-studio-text.mjs for a made draft's chapter title: with no setting the
   size equals 70px at 390 and 1280; size 60 and 180, letter spacing, line height hold in the canvas, Studio Preview, after a reload and
   in the played wish. Fence for a fix: lib/engine/fit-words.ts, components/engine/made/**. If the cause is in
   components/app/studio/rig.ts or Tools.tsx: do not change them, hand back the cause with file and line.
2. RULING on your claim 11 (the played-wish size cell): the played page's own size must be MEASURED, not read from the product's stamp.
   Play the same wish with no size setting, read the drawn size, and expect 1.8 x that at 180 (or the held rule with its mark). You may
   also assert that data-fit-base equals that measurement. Prove the cell can fail: in your worktree make the played page ignore the
   percent once, show the FAIL line, undo it.
3. scripts/studio-lib: tick the rights box before "Submit for review" (fb07 added it; check-studio-bars and check-studio-positions stop
   there and check nothing after). Then run each of these ALONE with a long timeout on the merged head and give one line each (ok count,
   FAIL lines word for word): check-studio-held, check-studio-title, check-studio-reload, check-studio-bars, check-studio-positions,
   check-studio-canvas, check-end-card. For any FAIL run the same check on a build of the work branch before calling it this branch's.
4. Runway word35 at 360 (6 fails on base, 7 on head, one run each): run alone three times each side; noise, or real with the element.
PROVE: counts and log names in $S/build/st3b; tsc, gates (python3 scripts/gates/run.py), lint, test:client, next build EXIT lines on the
final head; chapter title pictures at 390 and 1280 (before | after: different files) in $S/build/st3bpics. NOT RUN is a complete answer.
Deny: rig.ts, Tools.tsx, scripts/gates/**, every style folder except a proven cause you name first. Stop what you start by PID,
`stack.sh down st3b`, remove your worktrees. Another agent (prefix st3, ports 6970-6972) is running the matrix on other styles: its
processes are not yours.
