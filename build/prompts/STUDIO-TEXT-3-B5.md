# STUDIO-TEXT-3-B5 (tweens that write over the creator's text in the PLAYED wish). Written 9 Dec; SPAWNED 9 Dec evening.

TASK STUDIO-TEXT-3-B5 | T1 | web | branch `studio-text-b5` (made by the lead from studio-text 6934fec: Runway and Invitation fixed, the work branch merged in) | Budget 100 steps |
Sonnet. Hand back ONCE, 12 lines. Prefix st3g, ports 6920-6922. Never push. Read /home/user/Firstwish-API/build/common-rules.md, then
/home/user/Firstwish-API/build/handover/notes/studio-text-3/CAUSES.md (C4, C10, C11 and "Remaining FAIL cells").
RULE: a style's tween may animate letter spacing (or size), but where the creator has set that property on the element (the Studio rig
writes it inline with !important; in the played wish the same settings are put on the words), the creator's value is what stands when
the tween ends, and the tween arrives at it instead of jumping. With NO creator setting the animation is exactly as before (same start,
same end value, same time).
CAUSES, proven by value in the played wish:
1. C11 Cinema: components/styles/film/cinema/shots.tsx:582 `fromTo(.st-cinema-from, {letterSpacing:"0.34em"}, {letterSpacing:"0.02em"})`:
   GSAP writes 0.02em inline and the creator's 0.3em is gone (cell reads 0.020em). 2 cells.
2. C4 Aso-ebi: components/styles/film/aso-ebi/type.ts:168-169, tag(): the end value is the style's own spacing read at build time and is
   written inline at the tween's end (cell reads 0.180em). 1 cell.
3. Same family, no cell reads them yet: The Question (stage/the-question plates.tsx:141,177,181,218,389,452, endings/ring.tsx:128,260,
   Opening.tsx:136, Stage.tsx:355). Constellation (Scene.tsx:151-152) is NOT yours: another builder is in that folder; give it the
   line in your hand-back if your helper should be used there. For each tweened element that is a creator-editable layer
   (`[data-layer]`), add a played-wish cell to scripts/check-studio-text.mjs and fix it the same way; if it is not editable, say so.
4. C10 Reel, NOT explained: in the played wish the word is found but carries none of the creator's text (size = own, spacing 0.010em,
   uppercase). Probe the PLAYED page first (tool: notes/studio-text-3/probe-st3.mjs.txt) and name the cause with file and line. If it is
   in the Reel folder, fix it. If it is in shared code (components/engine/**, lib/engine/**), hand the cause back: do not change it.
One helper for the family, if you need one, goes in a NEW file under lib/engine (never lib/engine/fit-words.ts: another builder is in it).
0. FIRST: worktree of your branch under $S/build/wt; cherry-pick the two script commits e1dc6bd and 16a1c9e from local branch
   `studio-text-3` unless the branch already has them.
Fence: components/styles/film/cinema/**, film/aso-ebi/**, film/reel/**, stage/the-question/**; one new file in
lib/engine; scripts/check-studio-text.mjs for cells only (few, local edits: two other builders also edit it). Deny: the Lullaby and
Constellation folders (another bundle), components/app/studio/**, lib/engine/fit-words.ts, components/engine/**, scripts/gates/**.
PROVE: the matrix CHECK_DEEP=all at 390 on your head for Cinema, Aso-ebi, Reel, The Question, with Milestone and
Screening as landscape controls: cells and FAIL by style, against the numbers in CAUSES.md; with no creator setting, the computed letter
spacing 3 s after each tweened scene shows is equal on base and head (a table: site | base | head); tsc, gates (python3
scripts/gates/run.py), lint, test:client, next build EXIT lines. Each fix must be shown red first (the cell's FAIL line on the base).
NOT RUN and NOT EXPLAINED are complete answers. Machine: shared with other heavy agents: one build at a time, logs with EXIT lines, look
again within 4 minutes, re-run a timeout alone. Stop what you start by PID, `stack.sh down st3g`, remove your worktrees, no real email
address in any file.
