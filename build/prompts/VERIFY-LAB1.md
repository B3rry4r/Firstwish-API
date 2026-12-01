VERIFIER LAB1 (ruling OW2) | TIER T1 | Budget 20 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/lab1/NOTES.md. Read build/prompts/LAB1.md.
Under test: web branch `lab1` head bc90aae (on 8aa4b9e) in your own detached worktree $S/build/wt/vlab1 (`npm ci`); API worktree $S/build/wt/vlab1-api at API
ccr-91b3ed11-fx445c (`npm ci`, `npx prisma generate`); stack by scripts/live/stack.mjs (name vlab1, ports 5760-5779, TEST_DB_PREFIX=vlab1), BUILT.
 1. Signed out and as a customer: /lab, /lab/motion, /lab/<two styles>: the not-found page, no lab content drawn, noindex; the lab's controls are
    not reachable by keyboard or by a direct deep link with query parameters.
 2. Staff: the Styles screen's "Style lab" link opens it; /lab/motion and a style page play.
 3. The rest of the site unchanged: /styles, /w/<slug>, /render/<token> and the staff Styles screen work as on 8aa4b9e.
 4. `npx tsc --noEmit`, `npm run gates` (0 new), `npm run lint` (863 or fewer), `npm run build`; only app/lab/** and Styles.tsx in the diff.
Write $S/build/verify/lab1/VERDICT.md (12 lines or fewer): MERGE or FIX FIRST, NOT run. Stop your stack by PID; remove your worktrees. Hand back ONCE in 6 lines.
