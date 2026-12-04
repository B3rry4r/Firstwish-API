VERIFIER ST2 (Open starts with 6 credits; old Open creators +3 once) | TIER T2 (credits) | Budget 45 steps. You did not build this. Test, do not trust.
You fix nothing. Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/st2/NOTES.md. Read
build/prompts/ST2.md and ruling OW3 in build/rulings-phase3.md. S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Under test: API branch `st2` head 8ffaa06 (on a802f97) in your own detached worktree $S/build/wt/vst2 (`npm ci`, `npx prisma generate`); base worktree at a802f97.
 1. On a database seeded by BASE with Open creators in each state (never bought and unspent, never bought and spent some, bought a pack, extra
    review, Signed, Creator plan, renewed, erased account, suspended), run the BRANCH seed: who gets +3 and who does not, against the ruling.
    Then run it twice more, and twice at the same moment: still +3 once. A fresh empty database: the marker is written and nobody is touched.
 2. A new creator after the change starts with 6; the credits shown in the app's plan sheet and the site's plan tickets read 6 from the server.
 3. Attacks: can the top-up run before the price book says 6 (order in seed)? Does it write a ledger or history line the creator or staff can
    see (it should be traceable)? Does a creator mid-request (a draft drawing credits while the seed runs) end with the right balance?
 4. `npx tsc --noEmit`, `npm run lint`, `npm run gates` (0 new), contracts, the studio, purchases and seed specs on branch and base (FAIL lines compared).
Write $S/build/verify/st2/VERDICT.md (12 lines or fewer): MERGE or FIX FIRST with findings by severity, NOT run. Remove worktrees and test databases.
Hand back ONCE in 6 lines.
