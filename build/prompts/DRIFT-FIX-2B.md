# DRIFT-FIX-2B (from notes/design-drift/REPORT-2BC.md rebuild items 4 and 5; owner ruling R24). 9 Dec 2026. Business (Pro) screens.

TASK DRIFT-FIX-2B | TIER T1 | web (+ API only if a read or write is missing) | Budget 140 steps | Sonnet. A separate verifier compares you with the design.
Read /home/user/Firstwish-API/build/common-rules.md first, then rows of notes/design-drift/REPORT-2BC.md for your routes. $S, ports, prefix: spawn line.
THE DESIGN is web commit 71113ca. Open it before you write (`git show 71113ca:<path>`). Designed parts were dropped during wiring with no
owner ruling. Restore each AS DESIGNED (same place, order, markup classes, words), on real server data. Keep everything added since.
1. /app/pro/reveal/new (design: 71113ca:app/app/pro/reveal/new/page.tsx lines 131-183): the stand-alone entry "01 Frames", where the
   photographer uploads the frames for a reveal without first choosing a shoot. Removed by 880e7c5 (W9); today the page is shoot-only
   ("Choose a shoot" first). The lead's note then said it returns when the server can take files: it can now (the stored-files uploads the
   vault and the maker use). Restore the designed entry and its states (empty, uploading, each frame's progress and failure, remove a
   frame, the designed limits), uploading through the real stored-files flow; keep "Choose a shoot" as the other way in, placed where the
   design put it. The "Use sample photos" button stays gone (owner ruling R8: nothing faked). If creating a reveal from uploaded frames
   with no shoot needs server work, ADD it on the API branch (registry, contracts export, web sync, spec; the same plan limits, storage
   counting and erase rules as vault files: an erased business leaves no file). More than about 200 API lines: HALT and report.
2. /app/pro Today (design: 71113ca:app/app/pro/page.tsx lines 27-29 and 45, components/app/pro/vault.tsx VaultFigure `note`): in
   "Needs you", the line "<client> · N favourites back" for each shoot whose client sent favourites and has no finals yet, linking to the
   shoot in the vault, first in the designed order (favourites, unopened reveals, dates; at most three); and the Vault tile's note
   "N more this month". Removed by 8a45a25 (W8). Restore both from real reads (shoots with their hearts and finals; the vault's use this
   month); add the count to an existing read if it is missing. Zero favourites draws no line (as designed).
FENCE allow: app/app/pro/**, components/app/pro/**, lib/**, styles/**, scripts/**, src/modules/reveal*/**, src/modules/vault*/**, src/modules/shoots*/**, src/modules/stored-files/**, src/modules/business*/**, src/modules/pro*/**, src/contracts/**, src/registry/**
FENCE deny: scripts/gates/**, components/app/feed/**, components/app/studio/**, lib/engine/**, components/wish/**, components/admin/**
FENCE no-delete: components/**, app/**
Shared files you change: list every route that renders each (grep) and check each still looks the same.
Setup: branch drift-fix-2b exists in both repos (no -b): `git -C /home/user/Firstwish-web worktree add $S/build/wt/df2b-web drift-fix-2b`
(and df2b-api if needed); cp -al node_modules in. Stack `scripts/stack.sh up df2b <apiport>`; web `next build && next start -p <webport>`;
the design build in $S/build/wt/df2b-design (detached 71113ca) on its own port. Seed a business on a plan with a shoot that has
favourites back and no finals.
Proof: pairs design | yours at 390 and 1440, light and dark: reveal/new empty, with three frames, one failed; Today with a favourites
line and the vault note; to $S/build/df2bpics. Overflow 0 at 360 and 390; zero console errors. A check script per restored part that
FAILS on the base (show the red run). route_components.py (path in notes) before and after for /app/pro and /app/pro/reveal/new.
Checks (EXIT lines, quiet logs): web tsc, `python3 scripts/gates/run.py`, lint, test:client, next build; API if touched: lint, tsc, gates,
contracts, affected specs plus every path in build/handover/tools/invariants.txt via `TEST_DB_PREFIX=df2b node scripts/test-runner.mjs`.
A migration only if unavoidable (stamp 20261223090100_<name>; say why). Never edit scripts/gates/**. Never push. Commit on drift-fix-2b ending with:
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Stop what you start by PID (never pkill), `stack.sh down df2b`, remove your worktrees (keep the branches). Hand back ONCE in 12 lines with
nothing of yours running: heads, what was restored and where (file:line), the real reads and writes used, anything of the design you could
not match and why, checks with EXIT, claims for the verifier one per line.
