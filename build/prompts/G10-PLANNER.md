TASK G10-PLANNER (launch: planners page Acts I, II; wedding page) | TIER T1 | API + web | Budget 170 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, row 12 of build/handover/notes/doc-gap/REPORT.md (API repo),
the live planners and wedding pages. Worktrees: `git worktree add -b g10 $S/build/wt/g10-api <api head>` and g10-web. Stack g10, ports
6240-6259 (not 6000), TEST_DB_PREFIX=g10. Migration stamp 20261221090000 or later; say which E- ids the registry gave new routes.
 1. A wedding group: one wedding keeps its three wishes together (save-the-date, invitation, thank-you, as the wedding page lists), made
    together from one form (couple names, date, venue, one style for all three), each a normal wish with its own ticket price from the
    price book. Pro planners see their weddings in a planner list; a person sees the group on their wishes page.
 2. "Change the venue once": editing venue/date/time on the group updates every wish in the group, and every guest link shows the new
    details at once (the wish links read from the group). Sealed wishes keep their sealed content except the shared details; say so on screen.
 3. One style for all three; changing it changes all three that are not yet sealed.
Specs: create three together, edit once -> all three reads change, another account cannot read or edit the group, a group with one wish erased.
Tests: affected specs; registry/contracts; web sync, tsc, lint, test:client, build; screens 360/390 light/dark to $S/build/g10pics.
Commit on g10 in both repos; do not push; stop by PID. Hand back ONCE in 12 lines, one claim per line.
