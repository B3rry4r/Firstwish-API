# STUDIO-TEXT-3-B3 (the Studio rig causes; written 9 Dec after the diagnosis reached 41 of 41 styles; the diagnosis agent builds it)

TASK STUDIO-TEXT-3-B3 | T1 | web | branch `studio-text-b3` (made by the lead from studio-text 6934fec = B12's Runway and Invitation fixes
+ the web work branch) | Budget 130 steps | Sonnet. Hand back ONCE, 14 lines. Prefix st3, ports 6970-6972. Never push.
Causes file: /home/user/Firstwish-API/build/handover/notes/studio-text-3/CAUSES.md (yours). Rule of the family: a style's OWN size is
measured once without the creator's text settings; the shown size is own x the creator's percent; when the rig holds a size below what
was asked, the hold is the largest size that fits, and its mark stays for as long as the hold stands, so the panel says "held at N%".
0. Worktree of your branch under $S/build/wt (git worktree add <path> studio-text-b3). Cherry-pick your two script commits (e1dc6bd,
   16a1c9e from studio-text-3) first. API worktree at the API work branch head.
FIX AT THE CAUSE, each with a probe log before and after:
1. C6 the hold (components/app/studio/rig.ts keepMargin, about 392-410): (a) not monotonic: Constellation fits at 140% (53.2px) yet 180% is
   held at 104%: a bigger ask must never give a smaller result than a smaller ask; (b) the held mark (data-fs-held) is lost on a later
   restyle and the panel is silent. Cells: Constellation title 3, Mosaic Words 1 5, Owambe Words 1 7 (state-dependent: edit the title
   first), Owambe title 2. Probe Mosaic and Owambe on their own before you say they share the cause.
2. C7 Gold Card: the full-screen Preview dresses nothing (the layer's edit is not found there; two [data-layer=title] are on screen at
   once: find the key mismatch). The Preview must dress the same parts with the same settings as the canvas. 3 cells.
3. C8 Lullaby: the base the rig multiplies drifts (39.9 for 38) between restyles: name the writer, then fix. 3 cells.
4. Preview "cannot reach the words (no element)" on Cap Toss, Midnight, Milestone: decide with a probe whether the script reads the cover
   after a stepped Preview moved on, or the Preview does not rest on the scene asked; fix the one that is wrong. 3 cells.
Fence: components/app/studio/rig.ts; the Studio Preview's own files (name them before you change them); a style's file only for a cause
you name first with file and line (Lullaby); scripts/check-studio-text.mjs only for cells of these causes (another builder edits that
script on branch studio-text: keep your edits few and local). Deny: components/app/studio/Tools.tsx (if the panel itself is wrong, hand
back the line), Canvas.tsx hostTheme (lines ~90, ~512), lib/engine/fit-words.ts, components/engine/made/**, the Cinema, Aso-ebi and Reel
played-wish cells (another bundle), scripts/gates/**.
PROVE (rig.ts serves every style, so the proof is wide): the matrix CHECK_DEEP=all at 390 on your final head for the 8 styles named
above plus 8 control styles that were clean (Studio Noir, Golden Hour, Banter, Marquee, Love Letter, Grace, Scrapbook, Tailored) plus
Runway and Invitation: cells, FAIL by style, against your m2/m3/m4 numbers; the same at 1280 for the 8 changed styles. With no creator
setting nothing moves: check-played-layout default list on base and head, equal counts. check-studio-held, -title, -reload alone, one
line each. tsc, gates, lint, test:client, next build EXIT lines. Pictures of Constellation at 140 and 180 and Gold Card's Preview at 180
(390, different files) in $S/build/st3pics. A cell you could not explain stays listed as NOT EXPLAINED: no guess.
The machine is shared with three other heavy agents: one build at a time, long commands to a log with an EXIT line, look again within
4 minutes, re-run a timeout alone before believing it. Stop what you start by PID, `stack.sh down st3`, remove your worktrees.
