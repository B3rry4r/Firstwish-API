# DESIGN-DRIFT (brief as given on 8 Dec 2026; $S = the session scratch folder)

TASK DESIGN-DRIFT | audit, findings only, no code changes | Budget 150 steps.
The owner found that the Home tab no longer matches its design: on 16 Nov the wiring work (web commits from 1afde0b, W1..W10, and later fixes)
replaced designed screens with layouts nobody drew. Find EVERY other screen where that happened, so the owner never finds another.
THE DESIGN = web commit 71113ca (16 Nov 09:19 UTC, the last version before wiring). NOW = the head of ccr-91b3ed11-fx445c (what is live).
Ignore Home (/app): it is being rebuilt by another agent. Ignore pure wiring (sample text replaced by real data, loading/error states added) and
ruled changes (owner rulings in /home/user/Firstwish-API/build/rulings.md R1-R23; lead rulings in build/rulings-phase3.md; the owner's asked
changes in build/handover/JOURNAL.md, e.g. the maker words step MK1, wish actions out of the dots, Studio fixes). Report only STRUCTURE drift:
sections removed, re-ordered or replaced, a different layout pattern, a designed component deleted and replaced by a different one, a
designed tab/rail/carousel turned into a list, designed visuals gone.
Method: 1) `git -C /home/user/Firstwish-web diff --stat 71113ca ccr-91b3ed11-fx445c -- app components styles` and the deleted files list
(`--diff-filter=D`); for each deleted designed component, find what replaced it. 2) Render both: S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad;
design in a detached worktree `git -C /home/user/Firstwish-web worktree add --detach $S/build/wt/dd-design 71113ca` (cp -al node_modules; next build;
next start -p 6984; it runs on device data, turn on sample data in You if it has that switch); NOW = the live site https://firstwish.moxnafrica.com
for signed-out pages, and for signed-in pages a local stack (API `scripts/stack.sh up dd 6985` in /home/user/Firstwish-API, web head in
$S/build/wt/dd-now on 6986 with STACK_WEB_ORIGINS=http://127.0.0.1:6986). Screenshot each route at 390 (and 1440 for the app shell and
public pages), light, design vs now, side by side, to $S/build/ddpics. Cover: public site pages, sign-in/welcome, every /app route
(wishes, a wish, new/maker steps, styles, creators, creator page, saved, notices, payments, you, pass, dates, concierge, pro, studio /app/creator),
the played wish /w/..., gather /g/..., business pages.
Never push, buy, send or type a password. Stop what you start by PID; `stack.sh down dd`; remove your worktrees.
Write the report to $S/build/design-drift.md: one row per drift: route, what the design had, what is there now, the commit that changed it
(git log -S or blame), severity (HIGH = a designed structure replaced; MED = a designed section missing; LOW = smaller), picture names.
Hand back ONCE in 15 lines: counts by severity, the HIGH rows in one line each, routes you could not render and why.
