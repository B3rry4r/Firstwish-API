# DRIFT-FIX-1 (from notes/design-drift/REPORT.md rows 1 and 2; owner ruling R24). Brief as given on 9 Dec 2026.

TASK DRIFT-FIX-1 | TIER T1 | web (+ API only if a read is missing) | Budget 160 steps | Sonnet. A separate verifier compares you with the design.
Read /home/user/Firstwish-API/build/common-rules.md first. $S, ports and db prefix: the lead's spawn line.
THE DESIGN is web commit 71113ca. Open it before you write (`git show 71113ca:<path>`; build it in a detached worktree to see it).
Two designed parts were dropped during wiring (W2 95019b4, W7 46d2b21, then ec5b073) with no owner ruling. Restore both, as designed.
1. Played STYLE showcase (design: app/w/[slug]/page.tsx + components/wish/Showcase.tsx + components/wish/ShowcaseMenu.tsx + its CSS `.wp-menu*`
   at 71113ca): a pill beside the close X reading the current kind and occasion ("Love · Birthday"), opening the sheet "Watch it as another
   kind or occasion" (groups Kind and Occasion, the current one marked, Done). Choosing one replays the same style as that kind/occasion.
   Today components/wish/ShowcaseMenu.tsx is the actions menu (share, report, make one) the owner asked for (WISH-ACTIONS, R22): KEEP that
   menu and the end card exactly as they are. The switch comes back as its own control in its designed place (a new component, e.g.
   components/wish/KindSwitch.tsx, with the design's markup and CSS), on style showcases only (/w/house-*, /sample, the style players that
   the design gave it to); a real person's wish has one kind and shows no switch (as in the design: it hides when there is one option).
2. /app/styles/[slug] (design: app/app/styles/[slug]/page.tsx and the components it renders at 71113ca): the KIND and OCCASION chip rows that
   change the preview, above "Use this style". Restore them in their designed place and order; keep the "By ..." byline that was added since.
   Check the public /styles/[slug] against 71113ca too (the static gate says components/site/WishFrames.tsx is no longer rendered there):
   if the design drew a kind/occasion control or frames there that are gone, restore them the same way and say so.
DATA, the real question: in the design the words per kind/occasion were sample data in the browser. Find today's real source: which kinds and
occasions a style supports (the style registry / GET /v1/styles/:slug) and what a style plays for each (house wishes seeded per style, the
sample words in the API's prisma/seed-data, the engine's adapt.ts). Every option the switch offers must play real content from the server; an
option with nothing to play is not offered. If the server has no read that gives "this style as kind K and occasion O", ADD it (API branch
drift-fix-1: registry entry, contracts export, web contracts sync, a spec, seed if needed); if that is more than about 150 API lines, HALT
and report what is missing. Never drop or simplify the control, never use fixtures or browser storage (R10, web gates).
FENCE allow: components/wish/**, components/app/styles/**, components/site/**, app/w/**, app/app/styles/**, app/styles/**, app/sample/**, lib/**, styles/**, scripts/**
FENCE no-delete: components/**, app/**
Shared files you change (components/wish/Showcase.tsx, engine files, shared CSS): list every route that renders each (grep) and check each:
the played wish, /sample, the feed player, the maker preview, Studio Preview, the render page. One writer per CSS property per element.
Setup: branch drift-fix-1 exists in both repos (no -b): `git -C /home/user/Firstwish-web worktree add $S/build/wt/df1-web drift-fix-1`
(and df1-api if needed); cp -al node_modules in. Stack `scripts/stack.sh up df1 <apiport>`; web `next build && next start -p <webport>`;
design build in $S/build/wt/df1-design on its own port.
Proof: pairs design | yours at 390 and 1440, light and dark: the showcase with the pill, the open sheet, after switching kind and after
switching occasion; the style page with the chip rows, after a chip tap; to $S/build/df1pics. Overflow 0 at 360 and 390; zero console errors.
`python3 /home/user/Firstwish-API/build/handover/skills/design-lock/scripts/route_components.py --repo <worktree> --ref 71113ca --head WORKTREE`
before and after: quote the lines for /w/[slug], /app/styles/[slug], /styles/[slug]. A check script for the switch (it must fail on base).
Checks (EXIT lines, quiet logs): web tsc, `python3 scripts/gates/run.py`, lint, test:client, check-end-card, check-played-layout, next build;
API if touched: lint, tsc, gates, contracts, affected specs plus src/modules/accounts/tests/join4-erase.spec.ts via
`TEST_DB_PREFIX=df1 node scripts/test-runner.mjs`. Never edit scripts/gates/**. Never push. Commit on drift-fix-1 ending with:
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Stop what you start by PID, `stack.sh down df1`, remove your worktrees (keep the branches). Hand back ONCE in 12 lines, with nothing of
yours running: heads, what was restored and where it renders (file:line), the real reads used, anything of the design you could not match
and why, checks with EXIT, claims for the verifier one per line.
