TASK QF3 (QA-FULL, site and home) | TIER T1 | web + API seed | Budget 120 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/sweeps/qa-full-6dec.md (MED2, MED3, MED4,
MED6, MED7, LOW5-9) and the pictures in $S/build/qa-full/. Worktrees $S/build/wt/qf3-web, qf3-api (heads in the spawn line; QB2's feed and
creator pages are in); stack qf3, ports 6180-6199, TEST_DB_PREFIX=qf3. Pictures 360/390/1440, light/dark.
 1. MED2: "Creators to follow" shows test users to every new user: show only creators with at least one live style or showing wish, never
    accounts without a public creator page; the house creator first.
 2. MED3: the public header says "Sign in" when signed in: show the account/app entry when a session exists.
 3. MED4: /showing must never be an empty page (house wishes once listed; an empty state that points to styles otherwise).
 4. MED6: /w/house-noir black empty top half; the desktop Before and After tile black: find why (missing picture, wrong crop, a style needing
    data the house wish lacks) and fix in the seed or the style.
 5. MED7: a styled 404 page for the public site (site layout, a way home), not the bare Next page.
 6. LOW5-9: duplicate "40% off ... ends 31 January" and "UTC (UTC)"; white band under the Banter preview; the anonymous 401 refresh log in the
    console; "payoutsClose" run together; large gap on home.
Tests: specs for API/seed changes; web tsc, lint, test:client, build; drive each item. Commit on qf3; do not push; stop by PID; remove
worktrees. Hand back ONCE in 10 lines.
