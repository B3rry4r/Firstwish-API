BUILDER MK2 (maker small faults from the audit) | TIER T1 | Budget 60 steps.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/mk2-*.log). Read build/common-rules.md, ruling
MK2 in build/rulings-phase3.md, and $S/build/ma1/REPORT.md findings 4, 6, 9, 10, 11 (pictures in $S/build/ma1/pics).
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Files: Fields.tsx ONLY the photo-order part (around :150-:190; MK1 owns the
letter and reasons parts of the same file: touch no other lines), Seal.tsx, Ticket.tsx, Photos.tsx (captions and the Continue reason only; not the
upload code, which MK3 owns), and wherever the ticket preview formats the opening time. Not Write.tsx, Voice.tsx, Maker.tsx.
Work: web branch `mk2` from web ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/mk2 (`npm ci`); API worktree $S/build/wt/mk2-api; stack by
scripts/live/stack.mjs (name mk2, ports 5460-5479, TEST_DB_PREFIX=mk2), BUILT, stand-in providers.
 1. Photo story: "Order by my captions", off with its reason shown until 2 or more photos have captions; no 422 and no console error.
 2. Ticket and every maker preview: the opening time in the zone chosen on the day step (test with the browser in UTC and Lagos chosen, and
    the reverse); the words match the day step exactly.
 3. When step: "Time zone" label styled like DAY and TIME. Ticket: a gap between the "40% off" line and the first card.
 4. Photos: the cover gets a caption row if the story shows the cover's caption, else say why not in one line of your hand-back; a disabled
    Continue says what is missing ("Add 4 more photos").
FIRST pictures as it is, then fixed, at 360 and 1440, light and dark. Checks: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run
lint` (863 or fewer), `npm run check:css`, `npm run build`. Commit on mk2; do not push; stop your stack by PID; remove worktrees. Hand back ONCE in 8 lines.
