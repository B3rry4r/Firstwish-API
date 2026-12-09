# DRIFT-2 (second design audit pass; owner ruling R24). Not yet spawned when written (9 Dec): waiting for a free heavy slot.

TASK DRIFT-2 | audit, read-only (no product code changes) | web | Budget 170 steps | Sonnet. Hand back ONCE, 22 lines.
Read /home/user/Firstwish-API/build/common-rules.md, then notes/design-drift/REPORT.md (the first pass: 2 MED being fixed by DRIFT-FIX-1, 7 LOW)
and notes/design-drift/static-gate-71113ca-vs-6710b09.txt (the static design gate: 23 routes whose designed components are no longer rendered).
THE DESIGN is web commit 71113ca; "now" is the head of ccr-91b3ed11-fx445c. Structure only (sections, order, navigation, controls, states);
not colour, spacing or copy. $S, ports and db prefix: the lead's spawn line.
A. What the first pass could NOT render. Seed a local stack so each has real content, sign in as the right account kind, and compare with
   the design build at 390 and 1440: /app/pro/vault/[id] and its reveal, /app/pro/wishes/[id], the Studio editor /app/creator/studio/[id]
   (canvas, tools, layers, Preview: structure only, STUDIO-TEXT owns the text controls), /app/concierge/[id], the receiver pages and /g
   with real gifts, the business space with data (Pro Today "Recent" tiles), Pass active, Dates with people, and EVERY /admin route
   (the first pass did not mention admin at all: /admin, audit, businesses, concierge, creators, messages, moderation, numbers, payments,
   people, showing, styles, styles/review, support).
B. Every route in the static gate's FAIL ROUTES line: open the design component it names (git show 71113ca:components/...), say what it
   drew, and find what renders in its place now: app/Pay (6 routes: was it only renamed to PayStart, or did designed steps/states go?),
   app/pro/vault, admin/Wishes, admin/b/parts, site/LivePoster (+22 components behind it, on /showing and /styles), site/WishFrames
   (/styles/[slug]), app/pick (sign-in, sign-up), feed/Cards on /app/styles and /app/styles/[slug]. Skip /app (HOME-RESTORE) and the
   kind/occasion switch (DRIFT-FIX-1).
C. The 7 LOW rows of the first pass (pro/reveal/new "Choose a shoot" first; /showing 43-chip filter and paging; creator profile header;
   creator/published Earnings and Bank; studio "Draft it"; wish detail "Print the card"; /contact cards -> form).
For EVERY difference found in A, B and C give exactly one class, with evidence:
  owner-change: quote the ruling (build/rulings.md R-numbers, build/rulings-phase3.md, build/owner/*.md, JOURNAL.md) with its id;
  addition: a built feature added beside the design that removes nothing designed (name the task from the journal);
  regression: a designed part removed, replaced or reordered with no ruling (give the commit: git log -S / git log -- file) and what to restore;
  same-role rename: the designed part is still drawn by another file (name both).
"Probably intended" is not a class. Where the design drew stand-in data states (e.g. sample people), compare layout only.
REPORT to $S/build/design-drift-2.md: one table (route | design had | now | class | evidence | size: how much of the screen | pictures), then
"REBUILD LIST": the regressions, each with the design files to restore from and the files that render it now, ranked by size and by how
many people open the screen; then "LEDGER": the owner-change rows as ready-to-paste entries for .pipeline-ui/design-changes.json
({id, route, part, kind:"owner-change", owner_words:<exact quote>, date}); then what you could not render and why. Pictures (design | now)
to $S/build/dd2pics. Use scripts in /home/user/Firstwish-API/build/handover/skills/design-lock/scripts (route_components.py --verbose for
one route; capture_structure.mjs + compare_structure.py where sign-in allows). Stop what you start by PID (never pkill), `stack.sh down`,
remove your worktrees, never push, never write a real person's email address anywhere (say "test account").
