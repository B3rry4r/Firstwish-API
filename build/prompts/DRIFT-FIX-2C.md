# DRIFT-FIX-2C (from notes/design-drift/REPORT-2BC.md rebuild items 6 to 9; owner ruling R24). 9 Dec 2026. Admin screens.

TASK DRIFT-FIX-2C | TIER T1 | web (+ API only if a field is missing) | Budget 170 steps | Sonnet. A separate verifier compares you with the design.
Read /home/user/Firstwish-API/build/common-rules.md first, then rows of notes/design-drift/REPORT-2BC.md for your routes. $S, ports, prefix: spawn line.
THE DESIGN is web commit 71113ca. Open it before you write (`git show 71113ca:<path>`). Designed parts were dropped during wiring
(c8c2d28, f980278) with no owner ruling. Restore each AS DESIGNED (same place, order, markup classes, words), on real server data.
Keep everything added since; the "Sample" and "Provisional" tags stay gone (owner ruling R8: nothing faked).
1. "Decided" history on /admin/moderation, /admin/showing and /admin/styles/review (design: 71113ca:components/admin/b/Moderation.tsx
   87-95, Showing.tsx 106-112, Review.tsx "Decided" block, parts.tsx DecidedLine and WishLine): the block under the queue listing what was
   decided, by whom and when, plus Moderation's wish line. The server already returns decided, decidedBy, decidedAt: draw them.
2. /admin/concierge/[id] (design: 71113ca:components/admin/c/Concierge.tsx 118-135): "Its record" timeline, the "Names and dates" table
   and the Names stat with the next date. Use the order's real events and people; add fields to the admin read if missing.
3. /admin/creators (design: 71113ca:components/admin/b/Creators.tsx 29-44): the "Payout threshold" tile (the real setting, as Prices
   shows it), the "Paid uses" column, and the creator's name as a link to /admin/people/<id>.
4. /admin/support/[id] (design: 71113ca:components/admin/d/Thread.tsx 68-76): in "Tied to", the wish's state and its opens, and the
   person's "Joined". The thread read needs the wish (state, opens) and the account's join date: add them to the admin read (registry,
   contracts export, web sync, spec; admin-only, never on a public read; an erased wish or person shows the erased wording already used).
Roles: every restored link and number obeys the admin roles (a role that cannot open People gets the name as text, not a dead link).
More than about 200 API lines in total: HALT and report what is missing.
FENCE allow: components/admin/**, app/admin/**, lib/**, styles/**, scripts/**, src/modules/admin*/**, src/modules/support*/**, src/modules/concierge*/**, src/modules/creators/**, src/modules/moderation*/**, src/modules/showing/**, src/modules/styles/**, src/contracts/**, src/registry/**
FENCE deny: scripts/gates/**, components/app/**, lib/engine/**, components/wish/**, components/site/**
FENCE no-delete: components/**, app/**
Shared files you change (components/admin/b/parts.tsx and admin CSS): list every admin route that renders each and check each.
Setup: branch drift-fix-2c exists in both repos (no -b): `git -C /home/user/Firstwish-web worktree add $S/build/wt/df2c-web drift-fix-2c`
(and df2c-api if needed); cp -al node_modules in. Stack `scripts/stack.sh up df2c <apiport>`; web `next build && next start -p <webport>`;
the design build in $S/build/wt/df2c-design (detached 71113ca) on its own port. Seed: decided items in each queue, a concierge order
with events and two people, two creators (one paid), a support thread tied to a wish. Sign in as an admin with the stand-in sign-in.
Proof: pairs design | yours at 1280 and 1440 (and 390 where the admin supports it), light and dark, for the seven screens; to
$S/build/df2cpics. Zero console errors. A check script per restored part that FAILS on the base (show the red run).
route_components.py (path in notes) before and after: quote the lines for the admin routes on the FAIL list.
Checks (EXIT lines, quiet logs): web tsc, `python3 scripts/gates/run.py`, lint, test:client, next build; API if touched: lint, tsc, gates,
contracts, affected specs plus every path in build/handover/tools/invariants.txt via `TEST_DB_PREFIX=df2c node scripts/test-runner.mjs`.
A migration only if unavoidable (stamp 20261223090200_<name>; say why). Never edit scripts/gates/**. Never push. Commit on drift-fix-2c ending with:
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Stop what you start by PID (never pkill), `stack.sh down df2c`, remove your worktrees (keep the branches). Hand back ONCE in 12 lines with
nothing of yours running: heads, what was restored and where (file:line), the real reads used, anything of the design you could not match
and why, checks with EXIT, claims for the verifier one per line.
