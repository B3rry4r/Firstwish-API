# V-STUDIO-TEXT (verifier brief; paste the builder's claims at the end when spawning). Sonnet. T1.

VERIFIER STUDIO-TEXT | TIER T1 | Budget 70 steps. You built none of it and change no product code, test or gate.
Read /home/user/Firstwish-API/build/common-rules.md and ../prompts/fixbatch/VERIFIER.md. Branch `studio-text` (web); base ccr-91b3ed11-fx445c;
last good for text size is web 5ab32be. Owner's words: "increasing it's increased, then the heading just snaps and shrinks, becomes very
small ... letter spacing was not even working."
1. The check must be able to fail: run the builder's scripts/check-studio-text.mjs on the BASE (a detached worktree) and show it RED for
   pinboard size and for letter spacing; then on the branch, green. Read the script: any style, word or control it skips, or a run that
   examined zero cells, is a finding. Count cells run.
2. Do it by hand in a real browser on the branch, as a creator: open Studio on pinboard, status, screening, milestone, aso-ebi, tailored,
   boarding-pass, lookbook, before-and-after and two styles without the long-name fit; select the title/name words; size 60 -> 100 -> 140 ->
   180 -> 100 (computed font-size strictly follows, never snaps, returns to the same value); letter spacing 0 -> 0.1 -> 0.3 -> 0; line
   height, font, case, colour; an added text node the same. Then Preview, reload, publish to a test wish and open the played wish and the
   render page: the same values there. Measure computed styles; pictures at 390 to $S/build/vstpics.
3. Consumers of the shared files changed (lib/engine/fit-words.ts, use-fit-words.ts, components/app/studio/rig.ts and anything else in the
   diff): the long-name fit of SW-NAMES still holds with NO creator size (scripts/check-played-layout.mjs, scripts/test-names-sw.mjs green;
   a 40-character name on pinboard, status and screening at 360 fits); the maker preview; the made-style host; the feed player.
   One writer per property: grep the diff and the element for a second inline font-size or letter-spacing writer.
4. Other Studio checks stay green: check-studio-held, -title, -reload, -positions, -canvas, -bars; tsc, `python3 scripts/gates/run.py`, lint,
   test:client, next build.
Verdict `merge` or `fix`; findings by severity with file:line and how to reproduce; "also on base: yes/no"; what was NOT run and why.
Hand back in 20 lines; stop what you start by PID; never push.
CLAIMS (from the builder's hand-back, one per line):
