VERIFIER W26 (Signed as an add-on; one shared plan list) | TIER T1 | Budget 30 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/w26/NOTES.md. Read build/prompts/W26.md
and P-W26.md; the pictures in $S/build/w26pics/.
Under test: web branch `w26` head c7564e7 (on e40f596) in your own detached worktree $S/build/wt/vw26 (`npm ci`); base worktree at e40f596; API worktree
at API ccr-91b3ed11-fx445c (`npm ci`, `npx prisma generate`). Stacks by scripts/live/stack.mjs (names vw26 and vw26b, ports 5760-5799, TEST_DB_PREFIX=vw26), BUILT.
 1. /creators at 360, 390 and 1440, light and dark: two plan tickets (Open "Start free", Creator "Become a Creator"), Signed once as an add-on
    with its price and days from the server; each button leads where it says (signed out through sign-up, signed in straight to the creator start).
 2. The tickets' lists and the app's Studio plan sheet now come from lib/plan-gives.ts: the same words in both; the Studio sheet otherwise looks
    and works as on base (move plan, add Signed).
 3. Console errors on the BUILT site (not dev): /creators, /app/creator/studio, /, /pricing on branch and on base: list each new one.
 4. `npx tsc --noEmit`, `npm run gates` (0 new), `npm run lint` (863 or fewer), `npm run build`; only the creators page, the plan sheet, lib and css.
Write $S/build/verify/w26/VERDICT.md (12 lines or fewer): MERGE or FIX FIRST, NOT run. Stop your stacks by PID; remove your worktrees. Hand back ONCE in 6 lines.
