# DRIFT-FIX-2A (from notes/design-drift/REPORT-2BC.md rebuild items 1, 2 and 3; owner ruling R24). 9 Dec 2026. Customer screens.

TASK DRIFT-FIX-2A | TIER T1 | web (+ API only if a read or write is missing) | Budget 180 steps | Sonnet. A separate verifier compares you with the design.
Read /home/user/Firstwish-API/build/common-rules.md first, then rows of notes/design-drift/REPORT-2BC.md for your routes. $S, ports, prefix: spawn line.
THE DESIGN is web commit 71113ca. Open it before you write (`git show 71113ca:<path>`). Designed parts were dropped during wiring with no
owner ruling. Restore each AS DESIGNED (same place, order, markup classes, words), on real server data. Keep everything added since.
1. /app/wishes/[id] (design: 71113ca:app/app/wishes/[id]/page.tsx lines 138-170). Gone now (app/app/wishes/[id]/page.tsx ~L312-345):
   a. "Preview" (btn ghost, opens the played wish in a new tab) beside Share on a SEALED wish and after the buttons on a LIVE wish
      (removed by 5203eb4). Restore both. The owner's preview must not count as the receiver's open and must not start the wish's life:
      find how the maker's preview plays a wish without opening it and use that; prove it (opens count and state unchanged after Preview).
   b. The row "Change it / Edit it before it opens." on a SEALED wish (first row of fl-rows; removed by 69d22b7), going to the maker at
      the design's step. Today the page has EDIT_CLOSED / `closed`: read how the server decides an edit is allowed. If the server already
      allows editing a sealed wish before it opens, wire the row to it. If it does not, ADD it on the API branch (registry, contracts
      export, web sync, spec): words, pictures and date may change before the first open; the style, the price paid, the add-ons, the
      owner and the link never change, and nothing is charged or refunded. When editing is closed the row is not offered and the page
      says so with the existing EDIT_CLOSED line. If the API work is more than about 150 lines, HALT and report what is missing.
2. /showing (design: 71113ca:components/site/ShowingGallery.tsx lines 90-104): the section "Featured styles" (h2 with the wipe, the link
   "All N styles ->", a cat-grid of poster cards) between the wishes and the creators shelf, removed by 95019b4. Restore it in the same
   place with the real styles: N is the real count of styles on; the posters are the first styles the public styles read returns in its own
   order (the design drew 4: check `featured()` at 71113ca), drawn with the poster component /styles uses today (StylePoster). No fixtures.
3. Public /styles/[slug] (design: 71113ca:app/styles/[slug]/page.tsx lines 65-72 and components/site/WishFrames.tsx with its `.wf-*`
   CSS): for a style that has a `look`, the section "Showcase · Wish № N" / "<Name>'s wish, in <Style>." with the four frames (01 The seal,
   02 The name, 03 The letter, 04 The candle) dressed in the style's look, then "Watch a wish play in <Style> ->". Removed by 95019b4;
   the page shows "Watch it move" for every style now. LEAD'S RULING: restore it for the styles the design gave it to, in the same place,
   and keep "Watch it move" where the design had it (styles with no look) plus anything added since. The design typed the name, date,
   number, letter and photos in; today they come from the SERVER'S house wish for that style (the one /w/house-<slug> plays; see how
   DRIFT-FIX-1's lib/style-switch.ts and lib/samples.ts read GET /v1/sample-wishes): name, wish number, date, kind and occasion, the
   letter's opening words, its pictures. The moment labels and captions are the design's own words and stay. A style whose house wish
   lacks a part draws that frame with what the wish has; a style with no house wish keeps "Watch it move". No fixtures, no typed-in people.
FENCE allow: app/app/wishes/**, components/site/**, app/showing/**, app/styles/**, lib/**, styles/**, scripts/**, src/modules/wishes/**, src/modules/maker/**, src/contracts/**, src/registry/**, prisma/seed-data/**
FENCE deny: scripts/gates/**, components/app/feed/**, components/app/studio/**, lib/engine/**, components/wish/**
FENCE no-delete: components/**, app/**
Shared files you change: list every route that renders each (grep) and check each still looks the same.
Setup: branch drift-fix-2a exists in both repos (no -b): `git -C /home/user/Firstwish-web worktree add $S/build/wt/df2a-web drift-fix-2a`
(and df2a-api if needed); cp -al node_modules in. Stack `scripts/stack.sh up df2a <apiport>`; web `next build && next start -p <webport>`;
the design build in $S/build/wt/df2a-design (detached 71113ca) on its own port.
Proof: pairs design | yours at 390 and 1440, light and dark: a sealed wish and a live wish detail; /showing scrolled to the shelf;
/styles/<a style with a look> at the showcase section and /styles/<a style without one>; to
$S/build/df2apics. Overflow 0 at 360 and 390; zero console errors. A check script per restored part that FAILS on the base (show the red run).
`python3 /home/user/Firstwish-API/build/handover/skills/design-lock/scripts/route_components.py --repo <worktree> --ref 71113ca --head WORKTREE`
before and after: quote the lines for /app/wishes/[id], /showing and /styles/[slug].
Checks (EXIT lines, quiet logs): web tsc, `python3 scripts/gates/run.py`, lint, test:client, next build; API if touched: lint, tsc, gates,
contracts, affected specs plus every path in build/handover/tools/invariants.txt via `TEST_DB_PREFIX=df2a node scripts/test-runner.mjs`.
A migration only if unavoidable (stamp 20261223090000_<name>; say why). Never edit scripts/gates/**. Never push. Commit on drift-fix-2a ending with:
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Stop what you start by PID (never pkill), `stack.sh down df2a`, remove your worktrees (keep the branches). Hand back ONCE in 12 lines with
nothing of yours running: heads, what was restored and where (file:line), the real reads and writes used, anything of the design you could
not match and why, checks with EXIT, claims for the verifier one per line.
