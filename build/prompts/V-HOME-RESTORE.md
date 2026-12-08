# V-HOME-RESTORE (verifier brief; paste the builder's claims at the end when spawning). Sonnet. T1 with a three-way design comparison.

VERIFIER HOME-RESTORE | TIER T1 (design conformance) | Budget 90 steps. You built none of it and change no product code, test or gate.
Read /home/user/Firstwish-API/build/common-rules.md and ../prompts/fixbatch/VERIFIER.md. $S, ports and db prefix: from the lead's spawn line.
THE DESIGN is web commit 71113ca: app/app/page.tsx -> components/app/feed/Feed.tsx with Stories, Rail, Cards, Live, Aside, Player, Gallery,
glyphs, yours.ts, spaces.ts and styles/app-feed.css. The branch is `home-restore` (web, and API if it has commits). Base is ccr-91b3ed11-fx445c.
Compare THREE ways: design, base, branch.
1. Static: `python3 /home/user/Firstwish-API/build/handover/skills/design-lock/scripts/route_components.py --repo <web worktree> --ref 71113ca
   --head HEAD`: /app must no longer FAIL (Aside, Cards, Live, Rail, Stories reachable again). Quote its /app lines.
2. Build the design (detached worktree at 71113ca, its own port; it runs on its own device data, no server) and the branch on a local stack
   seeded so every tab and card kind shows (showing wishes from 2 creators, one followed; new styles; a signed-in normal account and a
   creator account). Take the same pictures of both: 360, 390, 1280, 1440; light and dark; normal and creator; tabs For you / Following /
   Styles; Following empty; the story viewer, the wish player and the style player open; the end card; the desktop aside. Save pairs
   (design | branch) to $S/build/vhrpics and write a board.html of the pairs.
3. Structure, by measurement not by eye: for each pair list the blocks top to bottom with their boxes (% of viewport), the scroll-snap
   container and its snap type, what is fixed or sticky (the rail, the tabs, the bottom bar), counts of circles, cards, rail buttons.
   Every block the design has that the branch lacks, or in a different order or size (> 12% of the viewport), is a finding (blocker if a
   whole part is missing). CSS: diff styles/app-feed.css against 71113ca's; every removed or changed rule needs a reason from the builder.
4. Behaviour: snapping lands one wish per screen; only the wish in view plays; react, save, share, follow each call the REAL server (check
   the network log: no localStorage, no fixtures; `python3 scripts/gates/run.py` green) and survive a reload; the Following tab shows only
   followed creators' wishes (and the design's empty state when none); paging loads more at the end; signed-out people are handled as the
   design draws. Later additions kept and placed inside the design's own controls: Saved page link, "Make one like this", Report, real
   follower counts. Greeting-and-list layout (Home.tsx) gone; /app/wishes still lists the person's own wishes.
5. Overflow 0 at 360 and 390; zero console errors; keyboard reach of the rail and tabs; nothing drawn that does nothing.
6. API (if touched): lint, tsc, gates, contracts equal, the new spec, plus the always-run erase/privacy specs via
   `TEST_DB_PREFIX=<prefix> node scripts/test-runner.mjs <specs>`; wrong role and signed-out calls on the new read.
Verdict `merge` or `fix`; findings by severity with file:line and how to reproduce; "also on base: yes/no"; what was NOT run and why.
A builder's reason for a missing designed part is a claim, not an excuse. Hand back in 20 lines; stop what you start by PID; never push.
CLAIMS (from the builder's hand-back, one per line):
