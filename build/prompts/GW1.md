BUILDER GW1 (ruling OW1; HS1, HU4, IF5) | TIER T2 (files from people with no account; screening; erase) | Budget 150 steps. A friend on a group wish's link adds photos and words as well as a voice. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=gw1; logs $S/build/logs/gw1-*.log). NEVER commit the web's tsconfig.json.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read /home/user/Firstwish-API/build/common-rules.md (copy rules); rulings OW1,
HS1, HU4, IF5, IM1 to IM4 (END of build/rulings-phase3.md); build/prompts/INT-7.md lines 9-10 (how a registry reopen is done); src/modules/gather/**
(the voice path: ask, signed put, confirm, limits, screening, the owner's view, removal, erase); the upload, clean copy and sizes path for the
owner's photos; the web's app/g/** and the owner's gather screen.
Work: API branch `gw1` from ccr-91b3ed11-fx445c (head in your spawn line) in your own worktree $S/build/wt/gw1 (`npm ci`, `npx prisma generate`); web
branch `gw1` from web ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/gw1-web (`npm ci`); stack by scripts/live/stack.mjs (name gw1,
ports 5480-5499, TEST_DB_PREFIX=gw1), BUILT, API_DIR at your API worktree.
 1. Server: on /g/:slug a friend may add up to 3 photos (the owner's photo path: signed put, kinds without HEIC, size limit, screening, clean
    copy, sizes) and up to 280 characters of words, with their first name, as well as a voice. Counted against the wish's photo limit (only what
    arrived, HU4); asks limited per address and per link as for voices; the link's on/off and open rules as HS1. One additive registry reopen
    (DEC rows citing OW1; reconcile twice identical; freeze); a migration if a table is needed; contracts synced to the web.
 2. The owner sees each friend's photos and words arrive (with the first name) on the group screen and may remove any; removal and the wish's
    and the account's erase remove the rows, the names, the words and the stored files (IF5).
 3. The wish shows friends' photos and words where friends' voices show, marked with the first name, for a receiver and under the render page.
 4. Web: the gather page /g/<slug> takes a voice and/or photos and/or words (each optional, at least one), shows the server's refusal words,
    and works at 360 with every state (sending, sent, refused, link off, full).
Prove on the stack: a friend with no account adds 2 photos and words; the owner sees and removes one photo; the receiver sees the rest marked
with the name; a 4th photo, 281 characters, a HEIC and a link turned off are refused in words; another link cannot add to this wish; an erase
leaves no row or file (list the bucket keys). Pictures at 360 of the gather page states and the receiver's view.
Checks: API: typecheck; the WHOLE `npm run lint`; scripts/gates.sh; check-contracts, check-drift, check-routes; the gather, uploads and wishes
specs (new specs for each rule). Web: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint` (863 or fewer),
`npm run check:css`, `npm run build`. Commit on both gw1 branches; do not push; stop your stack by PID; remove your worktrees; drop your databases.
Hand back ONCE in 12 lines: heads; DEC ids; each item with numbers; NOT run.
