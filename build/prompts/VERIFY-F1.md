VERIFIER F1 (walk findings, the maker's side of the web) | TIER T1 | Budget 45 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them; another job may run here). Notes to $S/build/verify/f1/NOTES.md.
Read build/prompts/F1.md (the contract); $S/build/walk1/REPORT.md; the builder's pictures in $S/build/f1/pics/.
Under test: web branch `f1` head 5e498a5 (on a3552e4) in your own detached worktree $S/build/wt/vf1 (`npm ci`); base worktree $S/build/wt/vf1-base at a3552e4;
API worktree $S/build/wt/vf1-api at API ccr-91b3ed11-fx445c (`npm ci`, `npx prisma generate`). Stacks by scripts/live/stack.mjs (names vf1 and vf1b,
ports 5740-5779, TEST_DB_PREFIX=vf1), BUILT.
Builder's claims: M2 (empty drafts are removed after a visit; Home points at the draft with content), M3, M7, M8, L2, L3, L6 (the typed name rides in
the link as ?name=), L9 dialog closed; L9 overlap not reproduced. Known by the builder: w5-maker2 and w6-maker3 now fail (not updated).
Attack:
 1. M2: 5 visits to /app/new with nothing typed: how many wishes does the SERVER hold for that account (live, removed, and shown under "Deleted")?
    An empty visit should leave nothing a person sees anywhere, Deleted included. A visit with a name typed then left: kept. A reload without pagehide.
 2. L6: is a person's name in the address bar a privacy problem (shared screenshots, history, referrer to another site)? Does anything leave the site with it?
 3. Each of M3, M7, M8, L2, L3, L9 on the branch at 360 and 390, light and dark: closed or not; M8 also with a time zone not Lagos.
 4. Every flow in scripts/live/flows that touches the maker, signed-in home, ticket step or welcome, on the branch and on base: list FAIL lines
    that are new on the branch; say whether each is the flow's old expectation or a real break.
 5. `npx tsc --noEmit`, `npm run gates` (0 new), `npm run lint` (863 or fewer), `npm run check:css`, `npm run build`; only F1's owned files in the diff.
Write $S/build/verify/f1/VERDICT.md (25 lines or fewer): MERGE or FIX FIRST, findings with file:line and picture paths, NOT run. Stop your stacks
by PID; remove your worktrees. Hand back ONCE in 12 lines.
