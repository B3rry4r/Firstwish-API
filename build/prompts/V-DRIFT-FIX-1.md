# V-DRIFT-FIX-1 (verifier brief, 9 Dec 2026). Sonnet. T1, design check. Web branch drift-fix-1 6733ef8 (base 6710b09). API untouched.

VERIFIER DRIFT-FIX-1 | TIER T1 | Budget 70 steps. You built none of it and change no product code, test or gate. Test, do not trust.
Read /home/user/Firstwish-API/build/common-rules.md and build/prompts/fixbatch/VERIFIER.md, then the builder's brief build/prompts/DRIFT-FIX-1.md.
THE DESIGN is web commit 71113ca. Compare THREE ways on every point: the design build (71113ca), the base (6710b09), the branch (6733ef8):
a difference from the design that is also on the base is "also on base" (report it apart); one the branch introduced is a finding.
What the branch restores: (1) on a played house wish (/w/house-<style>): phones get a pill "Kind · Occasion" and the sheet "Watch it as another
kind or occasion"; desktop gets the LEFT dock "Watch it in" (styles) and the full RIGHT dock (label, Kind · Occasion, Style · level, kinds,
occasions, visible "Make one like this") as 71113ca:components/wish/Showcase.tsx lines 30-62 drew them; (2) /app/styles/[slug] is
`<Gallery slug>` again with the KIND and OCCASION chip rows inside StylePlayer (components/app/feed/Player.tsx), so every opener of
StylePlayer shows them. Files: components/wish/KindSwitch.tsx (new), Showcase.tsx, lib/style-switch.ts (new), feed/Player.tsx, styles/wish.css.
The lead looked at two pairs ($S/build/df1pics/r1-pair-*.png) and wants these answered with measurements:
 A. At 1440 on the branch the picture shows the "..." menu at the top right and NO close X anywhere; the design has the X at the top
    right of the stage. Where is the close control on the branch at 1280 and 1440 (bounding box)? Is it visible, not covered by a dock
    (elementFromPoint at its centre), and does it close? Same for the "..." menu: opens, every entry works.
 B. The left dock lists 43 styles: can every one be reached (scroll inside the dock), does the dock cover the wish or any control at
    1280x720 and 1440x900, is the current style marked, does each link play that style's house wish (try 5, including the last)?
 C. The right dock heading wraps ("LOVE ·" / "ANNIVERSARY") where the design fits one line with a shorter occasion: is that the design's
    own CSS with longer words, or did a width change? Compare the dock's computed width and font with the design.
 D. In the design, which wishes got which dock (71113ca Showcase.tsx `own`, "Wish № N")? On the branch a real person's wish (not a house
    wish) must show what the design showed for it, never a control that changes someone's wish. Seed one real wish and compare.
 E. /app/styles/<slug> at 390 in the LIGHT theme: the design's player panel is dark, the branch's is light (cream). Is the light panel
    also on the base (then "also on base", report apart with the commit that changed it) or new on the branch?
 F. Every opener of StylePlayer shows the chips and plays: the tap in /app/styles, /app/styles/<slug>, Home's style cards and circles
    (components/app/feed/Feed.tsx: on this branch Home is still the OLD layout; say what you could check), Profile.tsx. A chip tap changes
    what plays and the "Use this style" link; "Use this style" lands in the maker with that kind, occasion and style chosen.
 G. Data: every offered kind and occasion has real server content (GET /v1/styles/:slug, GET /v1/sample-wishes); none is offered without
    it; a style with one kind and one occasion shows no switch; no fixture, no browser storage (grep the new files).
 H. Shared files (Showcase.tsx, wish.css, feed/Player.tsx): every route that renders each still looks the same as the base where the
    design did not differ: the receiver's link for a real wish, /sample, /t, the maker preview, Studio Preview, the render page, the end
    card and the actions menu (share, report, make one). scripts/check-played-layout.mjs and scripts/check-end-card.mjs.
Also: overflow 0 at 360 and 390 on /w/house-noir (sheet open and closed) and /app/styles/noir; zero console errors; keyboard: the sheet
traps focus and Escape closes it; the dock links and chips have a visible focus state. Run scripts/check-kind-switch.mjs on the branch
(pass) and on the base (must fail). Design-lock tools (build/handover/skills/design-lock/scripts): scope_fence.py --repo <worktree>
--base 6710b09 --head 6733ef8 --brief build/prompts/DRIFT-FIX-1.md --allow components/app/feed/Player.tsx ; route_components.py
--ref 71113ca --head 6733ef8 (quote the lines for /w/[slug] and /app/styles/[slug]). Checks: web tsc, `python3 scripts/gates/run.py`, test:client.
Verdict `merge` or `fix`; findings by severity with file:line and repro and "also on base: yes/no"; each claim held or not; what was NOT
RUN. Pictures design | base | branch for A to E to $S/build/vdf1pics. Hand back ONCE in 20 lines with nothing running; remove your
worktrees (git checkout -- tsconfig.json first if next build touched it); stack down; stop what you start by PID; never push, never commit.
CLAIMS (from the builder's round-1 hand-back, one per line):
- /app/styles/noir shows the gallery grid under the full-screen player.
- The player shows Kind and Occasion chip rows above "Use this style", and the chips equal the server's kinds and occasions that have a sample.
- A chip tap replays the style as that kind or occasion and changes the "Use this style" link.
- The "By Firstwish @firstwish" line is still in the player.
- Opening the player by a tap in /app/styles also shows the chips.
- /w/house-noir at 1440 has the left dock "Watch it in" with every server style, the current one marked, each going to /w/house-<style>.
- It also has the right dock with label, kind and occasion, "Studio Noir · Starter", the choices, and a visible "Make one like this" button going to /app/new?kind=...&style=noir.
- At 390 there are no docks, only the pill, the sheet and the "..." menu.
- A non-house wish shows no switch or docks, and its menu, report and end card are unchanged.
- Only Player.tsx was edited under components/app/feed. Nothing under components/app/studio, lib/engine or scripts/gates was edited, and tsconfig.json was not committed.
- scripts/test-sw2b.mjs is back to base (S-11 passes unchanged); StyleDetail.tsx is deleted.
