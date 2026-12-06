TASK G4-VAULT (launch: creatives, owner 6 Dec) | TIER T1 | web + API | Budget 150 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md and rows 17, 18, 19, 32 of
$S/build/doc-gap/REPORT.md, docs/product/product-plan.txt lines 85-100 and 155-165, the live pages /business and /business/photographers.
Worktrees $S/build/wt/g4-web, g4-api (heads in the spawn line); stack g4, ports 5960-5979, TEST_DB_PREFIX=g4. Pictures 390 and 1440, light/dark.
The API mostly exists (vault.controller.ts, vault-files.controller.ts, reveals.service.ts chosen()/namedFiles, reveal-links downloads). Build:
 1. Vault screens: a shoot's file browser (thumbnails, select), rename a shoot and a file, remove a file, the downloads on/off switch per link.
 2. Send a reveal from CHOSEN files (a picker; default all), sending the `files` list the API accepts.
 3. Favourites split by person: a Couple or Family shoot lets the client heart per person (named people on the reveal; hearts kept per person;
    the creative sees the list per person). API change where needed (additive, migration additive only, specs).
 4. After a reveal the client sees "Turn these photos into a wish for someone you love": it opens make-a-wish with the revealed photos ready
    (the client's own choice of photos; paid to Firstwish as a normal wish). No money code changes: it only starts the maker.
Tests: specs for every API change; web tsc, lint, test:client, build; drive 1-4 in a browser. Commit on g4 in both repos; do not push; stop what
you start by PID; remove worktrees. Hand back ONCE in 10 lines: claims one per line, picture paths.
