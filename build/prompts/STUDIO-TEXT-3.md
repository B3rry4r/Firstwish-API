# STUDIO-TEXT-3 (9 Dec 2026): third pass, cut by CAUSE. Step 1 is a diagnosis; it changes no product file.

TASK STUDIO-TEXT-3 step 1 | TIER T1 (diagnosis) | web only, read-only on product | Budget 70 steps | Sonnet.
Read /home/user/Firstwish-API/build/common-rules.md, then in build/handover/JOURNAL.md the 9 Dec entry "STUDIO-TEXT-2 back INCOMPLETE"
(what is fixed, what is not, what is unproven). The owner's complaint: in the Studio, making a heading bigger makes it snap small,
and letter spacing does nothing. Two builder passes cut by style did not converge: 2944 cells, 132 fail on run f3.
Branch `studio-text` (web) is at b5e5d40: `git -C /home/user/Firstwish-web worktree add --detach $S/build/wt/st3-web b5e5d40`,
`cp -al` node_modules in. Stack: an API worktree detached at the API work branch head, `scripts/stack.sh up st3 <port>`, seed a fresh
database, build the web once and serve it (ports and prefix from the spawn line). Start a build or a matrix shard only with 5 GB free.
THE MATRIX: `scripts/check-studio-text.mjs` (npm run check:studio-text; CHECK_DEEP=all; it shards: read its header for the variables
the last builder used, and its logs $S/build/st2/f3-s0.log, f3-s1.log). `scripts/check-studio-text-more.mjs` is the rest of the Text panel.
DO, in this order:
1. Run the whole matrix ONCE on b5e5d40 with the script as committed (43 of 43 styles, 2 shards, logs to $S/build/st3/). This is the
   first run after the last script edits (the held-size mark, the played wish named "Ada"): the count is the new truth.
2. Sort EVERY failing cell into causes. A cause is one mechanism at one file:line that explains a set of cells (for example "the
   style's scene remounts the title after the rig wrote, so the write is lost", "a GSAP tween writes letterSpacing inline after the
   rig", "the style's own fit overwrites the size variable", "the check script reads the wrong box"). For each cause: ONE proven
   example (open the Studio in a browser on that style, do what the cell does, read the element's inline style, data-fs-* marks and
   computed style before and after, and name the writer that wins: use a MutationObserver or a stack trace on the style setter),
   the list of styles and cells it explains, and whether it is the PRODUCT's fault or the SCRIPT's.
   Start with Runway and Invitation (the Studio has no effect on their words at all), then GSAP letter spacing (Cinema, Aso-ebi,
   The Question), then the rest by count.
3. Propose the fix for each product cause in two lines (where, what), and group the causes into file-disjoint bundles a builder can
   take (the rig and lib/engine in one bundle; each style family's own files in another). Do not fix anything in the product.
   You MAY fix the script where a cell is the script's fault (commit on a new local branch `studio-text-3` made from b5e5d40 in your
   worktree: `git switch -c studio-text-3`), and re-run only those styles.
4. Also run once on b5e5d40 and report counts: check-studio-held, check-studio-title, check-studio-reload, check-played-layout
   (set WEB; the last builder forgot) and the same check-played-layout on the web work branch build if a slot allows (Mixtape and
   First Day at 390 showed cut text on the head: is it on the base too?).
Never push. Kill only your PIDs; never pkill; stack down, databases dropped, worktrees removed at the end; no real address anywhere.
Write the full table to $S/build/st3/CAUSES.md (cause | file:line | proof | styles and cell count | product or script | fix in two
lines | bundle). Hand back ONCE in 18 lines: the matrix count; the causes by cell count with file:line; cells no cause explains;
the proposed bundles; the four other checks' counts; NOT RUN with reasons.
