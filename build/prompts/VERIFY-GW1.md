VERIFIER GW1 (ruling OW1; HS1, HU4, IF5, IM1) | TIER T2 (files and words from people with no account) | Budget 70 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=vgw1; logs $S/build/logs/vgw1-*.log). Notes to $S/build/verify/gw1/NOTES.md.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/prompts/GW1.md (the contract); rulings OW1, HS1, HU4, IF5, IM1 to IM4;
the builder's pictures in $S/build/pics/gw1/.
Under test: API branch `gw1` head 45b125c and web branch `gw1` head 01c0a86, in your own detached worktrees $S/build/wt/vgw1 and $S/build/wt/vgw1-web
(`npm ci`; `npx prisma generate` for the API). Stack by scripts/live/stack.mjs (name vgw1, ports 5500-5519), BUILT, API_DIR at your API worktree.
Claims: E-290 POST /g/:slug/gift, E-291 POST /g/:slug/photo/:id/confirm, E-292 DELETE /wishes/:id/gather/gifts/:giftId; table wish_gather_gift;
DEC-332 and DEC-333; up to 3 pictures and 280 characters with a first name; counted against the wish's photo limit (what arrived only); the
voice limits shared; the owner sees and removes; erase removes rows, names, words and files; friends' words join the voices with the name and
pictures follow the wish's own with "From <name>"; at most 12 sets of words per wish.
Attack (a file or words that reach someone who should not see them, a limit beaten, a file kept after erase, live markup, is HIGH):
 1. Limits: two friends at once (parallel requests) past 3 pictures each and past the wish's photo limit; confirm without a put; confirm another
    link's upload id; 281 characters counted in characters (emoji, Yoruba diacritics); the 13th set of words; a closed or opened wish's link.
 2. Words and names: `<script>`, `"><img onerror>` and a javascript: link in the words and the first name: escaped on the gather screen, the
    owner's screen, the receiver's wish and the render page; never live.
 3. Files: a friend's picture with EXIF and GPS: the copy anyone is given carries none (IM1); a held or refused screening never shows to the
    owner as a picture or to the receiver; sizes exist (IM4).
 4. Erase and removal: the owner removes one; the wish's erase; the account's erase: no row, name, words or stored key (list the bucket keys).
 5. Registry additive only (no id or field changed or removed); the migration runs on a copy of a database with data; check-contracts, drift, routes.
 6. The receiver at 360 and 1440 and the render page (`node scripts/live/flows/r4.mjs` on 3 styles with friends' pictures and words): done, clean,
    pictures drawn, the names shown.
 7. API: typecheck; the WHOLE `npm run lint`; scripts/gates.sh; the gather, stored-files, wishes, public-wishes, accounts specs. Web: `npx tsc
    --noEmit`, `npm run gates`, `npm run test:client`, `npm run lint` (863 or fewer), `npm run build`.
Write $S/build/verify/gw1/VERDICT.md (30 lines or fewer): MERGE or FIX FIRST, findings with file:line and picture paths, NOT run. Stop your stack by
PID; remove your worktrees; drop your databases. Hand back ONCE in 15 lines.
