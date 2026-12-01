BUILDER LAB1 (ruling OW2) | TIER T1 | Budget 40 steps. The style lab opens only for signed-in staff. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/lab1-*.log).
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read ruling OW2; the web's app/lab/** and how staff screens under app/admin
know a staff session (lib/staff-session.ts, app/admin/layout.tsx).
Work: web branch `lab1` from web ccr-91b3ed11-fx445c (head in your spawn line) in your own worktree $S/build/wt/lab1 (`npm ci`); API worktree
$S/build/wt/lab1-api at API ccr-91b3ed11-fx445c; stack by scripts/live/stack.mjs (name lab1, ports 5620-5639, TEST_DB_PREFIX=lab1), BUILT.
You own app/lab/** (and a link to it from a staff screen if one fits, e.g. the staff Styles screen).
 1. Signed out, or signed in as a customer: /lab, /lab/motion and /lab/<style> show the site's not-found page and none of the lab's content.
 2. Signed-in staff: the lab works as today, and a staff screen links to it.
 3. robots noindex stays. Nothing else on the site changes.
Checks: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint` (863 or fewer), `npm run build`; a picture of each case.
Commit on lab1; do not push; stop your stack by PID; remove your worktrees. Hand back ONCE in 6 lines.
