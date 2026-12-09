# V-DRIFT-FIX-2B (verifier brief, 9 Dec 2026). Sonnet. T1, with a save-sequence attack. The builder's claims are pasted at the end when spawning.

VERIFIER DRIFT-FIX-2B | TIER T1 | Budget 70 steps. You built none of it and change no product code, test or gate. Test, do not trust.
Read /home/user/Firstwish-API/build/common-rules.md and build/prompts/fixbatch/VERIFIER.md, then the builder's brief build/prompts/DRIFT-FIX-2B.md.
Branch `drift-fix-2b` in the WEB repo (API untouched: confirm with `git diff --stat` against the API merge-base). Compare with
`git merge-base`, never a stale sha. THE DESIGN is web 71113ca. Compare THREE ways (design, base = local web ccr, branch); every finding
says "also on base: yes/no".
What it restores: /app/pro/reveal/new opens on the stand-alone "01 Frames" entry (upload frames with no shoot chosen), with "Or choose a
shoot" as the other way in; /app/pro Today shows "<client> · N favourites back" lines first in "Needs you" and the Vault tile's note.
A. THE SAVE SEQUENCE (the part with no server change: Save = POST /business/shoots, POST /business/shoots/:id/files, POST
   /business/reveals, three calls from the page). Local stack `scripts/stack.sh up vdf2b <port>`, the seed's business account:
 1. Double Save (two fast clicks, and Enter + click): exactly one shoot, one reveal, one wish taken from the plan's count, one mail in the
    outbox. Count rows before and after.
 2. Fail each step in turn (block the request in the browser, or answer 500 once): what does the person see, and does a second Save
    finish the SAME shoot (no second shoot, no second reveal, no frame attached twice)? A shoot left behind with no reveal: is it
    visible in the Vault and usable, or an orphan nobody can explain?
 3. Limits: a business with 0 wishes left; a business over its Vault space; a 16th frame; under 6 frames; a file type or size the
    server refuses. Each is refused with plain words and leaves nothing half-made. Does the frame limit on the page (15, least 6) equal
    the server's own rule for a reveal (name the rule at file:line), and equal the design's numbers?
 4. Frames uploaded then abandoned (leave the page before Save; remove a frame with X; close the tab mid-upload): does each stored
    file go away or stay, does it count against the business's space, and does the server's own cleanup ever collect it (name the job
    or say none)? Compare with the Vault's own new-shoot page on the base: same or worse?
 5. Reload and Back in the middle (after frames uploaded, before Save; after Save): no duplicate, no lost frames without a word.
 6. The shoot-based way (?shoot=, finals, send again) behaves exactly as on the base: walk it once on each.
B. THE SCREENS, three-way at 390 and 1440 (and overflow at 360), light and dark: the Frames block sits where the design put it (order of
   steps 01-0N, heading words, classes), each state drawn as designed (empty, uploading with progress, waiting, being checked, failed
   with "Try again", refused for space); "Use sample photos" appears nowhere; Today's favourites line (two-line row, first, at most
   three lines in the designed order: favourites, unopened reveals, dates), no line at zero favourites or once finals exist; the Vault
   tile's note only when the server says over, and the tile's figure correct for small and large use (KB, MB, GB; 0; exactly at the
   cap) and equal to what /app/pro/vault shows. Known and decided, not findings: the header "New client wish" button is hidden at 960+
   (SW4 ruling: one such button per screen); the sidebar reads "Business".
C. Keyboard and focus: the file chooser, each tile's X and "Try again" reachable by Tab with a visible focus ring and a name a screen
   reader can say ("Remove frame 2"); progress is announced or at least not colour-only.
D. Checks: web tsc, `python3 scripts/gates/run.py`, test:client, scripts/check-pro-today.mjs and scripts/check-pro-reveal-frames.mjs (pass
   on the branch, fail on the base: show the red run), next build. design-lock tools if present on the local `design-lock` branch:
   route_components for /app/pro and /app/pro/reveal/new before and after.
Verdict `merge` or `fix`; findings by severity with file:line and repro; each claim held or not; a NOT RUN list. Pictures to
$S/build/vdf2bpics; temp scripts to $S/build/vdf2b/. Use your OWN worktrees (vdf2b-web detached at the branch head, vdf2b-base detached
at the merge-base, vdf2b-api detached at the API head for the stack), never the builder's. Never push, never commit. Stop what you start
by PID, `stack.sh down vdf2b`, remove your worktrees. Hand back ONCE in 20 lines with nothing of yours running.
