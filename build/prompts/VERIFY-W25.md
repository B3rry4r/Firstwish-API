VERIFIER W25 | TIER T1 | Budget 30 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/w25/NOTES.md. Read build/prompts/W25.md;
the builder's pictures in $S/build/pics/w25/.
Under test: web branch `w25` head 1f709f0 (on ecd67f6) in your own detached worktree $S/build/wt/vw25 (`npm ci`); API worktree $S/build/wt/vw25-api at
API ccr-91b3ed11-fx445c (`npm ci`, `npx prisma generate`); stack by scripts/live/stack.mjs (name vw25, ports 5760-5779, TEST_DB_PREFIX=vw25), BUILT.
 1. Studio's "Your plan" sheet at 360, 390 and 1440, light and dark: each plan a card, nothing runs together, prices from the server, the current
    plan marked; the main button's words fit on one line at 360 (they wrap now: a LOW if so); moving plan and adding Signed still work.
 2. /creators signed out: "Apply to build" (hero, each plan ticket, closing) leads through sign-up to the creator start (/app/creator); a signed-in
    person goes there at once; "Questions? Write to us" opens /contact. Nothing else on the page changed.
 3. `npx tsc --noEmit`, `npm run gates` (0 new), `npm run lint` (863 or fewer), `npm run build`; only the plan sheet, the creators page and their
    css in the diff.
Write $S/build/verify/w25/VERDICT.md (12 lines or fewer): MERGE or FIX FIRST, NOT run. Stop your stack by PID; remove your worktrees. Hand back ONCE in 6 lines.
