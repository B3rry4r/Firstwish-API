# HOME-RESTORE-R1 (fix round 1 of HOME-RESTORE, from V-HOME-RESTORE's verdict FIX, 9 Dec 2026). Sonnet. Branch home-restore (web and API).

TASK HOME-RESTORE-R1 | TIER T1 fix round 1 of 2 | web + API | Budget 60 steps. The lead reads your diff; keep product code small.
Read /home/user/Firstwish-API/build/common-rules.md first. $S, ports and db prefix: the lead's spawn line.
THE DESIGN is web commit 71113ca (`git show 71113ca:components/app/feed/<file>`). The verifier measured Home equal to it in structure.
Fix ONLY these; change nothing else on the screen:
1. API (MED): GET /v1/creators (list) returns counts.wishes null, so the desktop aside never shows "N on show". In
   src/modules/creators/creators.service.ts `list`, fill counts.wishes for each row of the page with the same true count the one-creator read
   uses (showing.publicCountOf); no contract shape change (the field exists). Add a spec case (creators or showing/tests/hr-following.spec.ts):
   a creator with 2 wishes on show lists counts.wishes 2, one with none lists 0. Show it RED on the branch before your fix.
2. Web (MED): components/app/feed/Cards.tsx ~L244 (countLine): "1 follower" (singular) and "N followers"; add " · N on show" when the
   number is above 0, exactly as the design writes it ("2.1K followers · 3 on show"). Keep the design's number format.
3. Web (LOW, design): components/app/feed/yours.ts `started()` hides empty drafts from "Yours"; the design lists every draft. List every draft.
4. Web (LOW): the feed wish player (PlayShowing) threw "reading 'length'" on a wish whose content lacked an expected list. Find the read,
   guard it so a wish with a missing list plays what it has (no crash, no blank overlay). At most 6 lines; no new UI.
5. Scripts (T0): scripts/live/flows/fb09.mjs and scripts/live/flows/w3.mjs still target the deleted `.ff-fd` layout (16 refs). Point them at the
   restored feed's own classes (read components/app/feed/*.tsx for the names); `node --check` each. They are live-check tools: do not run them.
6. Dead leftovers: the `.ff-fd` rules in styles/** and lib/feed-room.ts. Remove each ONLY if `git grep` shows no importer and no user in
   app/, components/, lib/, scripts/; say what you removed and the grep that proves it.
FENCE allow: src/modules/creators/**, src/modules/showing/tests/**, components/app/feed/**, scripts/live/flows/fb09.mjs, scripts/live/flows/w3.mjs, styles/app-feed.css, styles/**, lib/feed-room.ts, scripts/test-feed-fb09.mjs
FENCE deny: scripts/gates/**, app/**, lib/contracts/**
Setup (branches exist, no -b): `git -C /home/user/Firstwish-web worktree add $S/build/wt/hr1-web home-restore`;
`git -C /home/user/Firstwish-API worktree add $S/build/wt/hr1-api home-restore`; cp -al node_modules into each.
Checks (quiet logs, EXIT lines): web tsc, `python3 scripts/gates/run.py`, eslint on changed files, `node scripts/test-feed-fb09.mjs`;
API lint, tsc, bash scripts/gates.sh, contracts check (export must show no diff), `TEST_DB_PREFIX=hr1 node scripts/test-runner.mjs
src/modules/creators src/modules/showing src/modules/follows`. One picture pair of the 1440 aside (light) before and after to $S/build/hr1pics
is enough (stack `scripts/stack.sh up hr1 <port>`; seed one creator with 1 follower and 2 wishes on show). Never edit scripts/gates/**. Never push.
Commit on home-restore in each repo ending with: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Stop what you start by PID, stack down, remove your worktrees (keep branches). Hand back ONCE in 10 lines with nothing running: both heads,
each of the 6 items as done / not done with file:line, the red-then-green spec proof, checks with EXIT, anything not run.
