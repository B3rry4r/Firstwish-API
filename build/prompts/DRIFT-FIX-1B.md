# DRIFT-FIX-1B (from V-DRIFT-FIX-1's report, 9 Dec 2026; owner ruling R24). Small. Web only. Branch drift-fix-1b (from web ccr 6717c7c: Home restore and drift-fix-1 merged).

TASK DRIFT-FIX-1B | TIER T1 | web | Budget 110 steps | Sonnet. A lean verifier checks you against the design.
Read /home/user/Firstwish-API/build/common-rules.md first. $S, ports, prefix: the lead's spawn line. THE DESIGN is web commit 71113ca.
1. THE CLOSE X ON A PLAYED WISH. The design's played wish (71113ca:components/wish/Showcase.tsx line 34 and `.wp-x` in styles/wish.css) has a
   round close X fixed at the top right, going to /showing. W7 (46d2b21) removed it with no owner ruling; today only the "..." actions
   button sits in that corner (same 44x44 box), and app/w/mine still has its X. Restore the X in its designed place on every played wish
   (a real person's wish at its link, house wishes, /sample and /t if the design gave it to them: check each at 71113ca). The "..." button
   (owner ruling R22, keep it and its sheet exactly) moves to the X's left, where the design kept its pill; on phones the row reads, from
   the right: X, "...", then the kind pill on house wishes. Nothing overlaps at 360 (measure the three boxes), and none of them covers
   the wish's own controls (Open it, the passcode gate, the end card: check each style in scripts/check-played-layout.mjs's list).
   Where the X goes: the design sends everyone to /showing. Keep that for a visitor; a signed-in person who came from inside the app goes
   back where they came from when there is a same-site page to go back to (history), else /showing. Never a dead X.
2. THE STYLE PLAYER ON HOME CLOSES BY ITSELF. The verifier saw the style player opened from a Home style card close about 1.4 s after
   opening (on the old Home). On this branch Home is the restored feed (components/app/feed/Feed.tsx opens StylePlayer at ~L48, with the
   chips from components/app/feed/Player.tsx). FIRST reproduce on this branch: open /app, tap a style card and a style circle, wait 8 s:
   the player must stay open until the person closes it, at 390 and 1440. If it closes by itself, find the cause (a scroll or snap
   handler, an observer pausing "the one playing item", history/popstate, a re-mount of the feed item) and fix it at the cause. If it
   does not reproduce, say so with the timings you measured, and add the check anyway. Same check for the wish player and the story viewers.
3. FOCUS IN THE TWO SHEETS (also wrong in the design, so this is an addition the owner's "no bug" rule asks for, with no visible change):
   the kind/occasion sheet (components/wish/KindSwitch.tsx) and the actions sheet (ShowcaseMenu): while open, Tab stays inside; Escape
   and Done close it; focus returns to the button that opened it.
FENCE allow: components/wish/**, components/app/feed/**, app/w/**, app/sample/**, app/t/**, styles/wish.css, styles/app-feed.css, scripts/**
FENCE deny: scripts/gates/**, components/app/studio/**, lib/engine/**, components/app/maker/**, app/app/wishes/**, components/site/**
FENCE no-delete: components/**, app/**
Shared files (Showcase.tsx, ShowcaseMenu.tsx, wish.css, feed/Feed.tsx, feed/Player.tsx): list every route that renders each and check
each: the receiver's link, a house wish, /sample, /t, the maker preview, Studio Preview, the render page (must show NO X and no buttons:
it is what the video is made from), the feed players. One writer per CSS property per element.
Setup: `git -C /home/user/Firstwish-web worktree add $S/build/wt/df1b-web drift-fix-1b`; cp -al node_modules in; API stack from the main
API clone's current head in a detached worktree; design build of 71113ca in its own worktree and port.
Proof: pairs design | yours at 360, 390 and 1440, light and dark: a real wish at its link, a house wish, the open "..." sheet; to
$S/build/df1bpics. A check script scripts/check-played-close.mjs (X present, 44x44, not covered, goes where it should; the three boxes do
not overlap at 360; the render page has none; the Home style player stays open 8 s; focus stays in the sheets): FAILS on the base
6717c7c (show the red run), passes on yours. Overflow 0 at 360 and 390; zero console errors.
Checks (EXIT lines, quiet logs): web tsc, `python3 scripts/gates/run.py`, eslint on changed files, test:client, next build,
scripts/check-played-layout.mjs, scripts/check-end-card.mjs, scripts/check-kind-switch.mjs. Never edit scripts/gates/**. Never push.
Commit on drift-fix-1b ending with: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Stop what you start by PID (never pkill), stack down, remove your worktrees (git checkout -- tsconfig.json first). Hand back ONCE in 12
lines with nothing running: head, each item done or not with file:line, the cause found for item 2 (or the measured proof it does not
happen), every route checked for the shared files, checks with EXIT, claims for the verifier one per line.
