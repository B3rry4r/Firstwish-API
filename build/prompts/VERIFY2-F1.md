VERIFIER F1 after fix round 1 (ruling WL1) | TIER T1 re-check | Budget 30 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/f1r1/NOTES.md.
Read build/prompts/P-F1.md (the round), build/handover/verdicts/f1-VERDICT.md, ruling WL1 and R10 (nothing stored in the browser: build/rulings.md).
Under test: web branch `f1` head 60022b6 in your own detached worktree $S/build/wt/v2f1 (`npm ci`); API worktree $S/build/wt/v2f1-api at API
ccr-91b3ed11-fx445c (`npm ci`, `npx prisma generate`); stack by scripts/live/stack.mjs (name v2f1, ports 5740-5759, TEST_DB_PREFIX=v2f1), BUILT.
 1. M2: 5 bare visits to /app/new and 3 reloads: the account's wishes on the server, live and deleted, count 0. A name typed: kept. A photo only:
    kept. Open an existing draft by ?id= and leave: still there. A link with for= or a style: say what it creates and whether a person sees it.
 2. R10: the "pending draft held locally": localStorage, sessionStorage, IndexedDB and cookies stay empty before and after (read them).
 3. L6: no name in any address after the welcome; the Referrer-Policy header is sent on a normal page. M7: two bad files, remove each: words clear.
 4. Flows w4-maker1, p-w5, w5-maker2, w5b, w6-maker3: green. Read the flow edits: each changed expectation follows the new behaviour, none hides a break.
 5. `npx tsc --noEmit`, `npm run gates` (0 new), `npm run lint` (863 or fewer), `npm run build`.
Write $S/build/verify/f1r1/VERDICT.md (15 lines or fewer): MERGE or FIX FIRST, NOT run. Stop your stack by PID; remove your worktrees. Hand back ONCE in 8 lines.
