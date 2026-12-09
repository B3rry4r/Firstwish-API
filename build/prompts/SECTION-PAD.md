# SECTION-PAD (design drift found by REGRESSION-SWEEP part A, 9 Dec). Not spawned when written: waits for a free heavy slot.

TASK SECTION-PAD | T1 | web only | Budget 70 steps | Sonnet. Hand back ONCE, 12 lines. Branch `section-pad` (the lead creates it from the
web work branch; worktree under $S/build/wt; never push). Read /home/user/Firstwish-API/build/common-rules.md first.
WHAT IS WRONG: styles/cinema.css:44, the bare rule `section{padding-block:...}`. The design (web commit 71113ca) says
clamp(72px,10vw,136px). QF3 (3348761, 6 Dec) changed it to clamp(56px,7vw,96px); no finding, brief or owner ruling asked for it.
It reaches every bare <section>: the marketing pages (/, /pricing, /how, /contact, /creators, /styles/*, /showing), /app blocks
(`fl-block`), Studio Start, the feed Aside, made-wish sections (components/engine/made/Scene). Measured by the sweep: padding-top 72 -> 56px
at 390 and 128 -> 89.6px at 1280 on 5 of 6 sections of the marketing pages (notes/regression-sweep/REPORT-A.md, finding 3).
THE OWNER'S RULE: the design is not changed unless the owner says so. So the value goes back to the design's.
DO:
1. Put the design's value back on that one rule. Change nothing else in cinema.css.
2. Parts built AFTER 6 Dec on the smaller value may now sit wrong: app/not-found.tsx (the 404 page), the "creators to follow" block,
   /app Home (HOME-RESTORE: it was matched to the design by measurement, so find out whether its blocks override the padding or relied on
   the changed value), Featured styles on /showing and the four-frame showcase on /styles/[slug] (DRIFT-FIX-2A). For each: where the same
   section exists in the design build, its computed padding-block and its height must equal the design's at 390 and 1280 (same data);
   where the design has no such section, use the design's value and show a picture. Do not "fix" a part by a new bare element rule.
3. A check `scripts/check-section-pad.mjs` (no gate files): on /, /pricing, /how, /contact, /creators, /showing, one /styles/<slug> and the
   404 page at 390 and 1280, every bare section's computed padding-top and padding-bottom equals the design formula's value at that width,
   except sections listed in the script with the file and line of their own rule. Exit 1 on a mismatch. It must FAIL on the work branch
   before your change (show the line) and pass after.
PROVE: the check's before and after lines; a table route | width | design height | head height for the marketing pages and /app Home
(design build: the kept worktree $S/build/wt/df2c-design, build it into your own .next copy or your own worktree at 71113ca; never run
next build in a clone); pictures design | now of /, /creators, the 404 page and /app Home at 390 and 1280 into $S/build/sppics; web tsc,
lint, gates (python3 scripts/gates/run.py), test:client: EXIT lines. NOT RUN is a complete answer for a cell you could not reach.
Fence: styles/cinema.css line 44 only; the files of the parts in step 2 only if a measured mismatch needs it; scripts/check-section-pad.mjs.
Never scripts/gates/** or its baseline. Stop what you start by PID, `stack.sh down`, remove your worktrees, no real email address anywhere.
