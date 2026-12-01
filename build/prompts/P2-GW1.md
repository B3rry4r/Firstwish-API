PATCH GW1 round 2, the last | TIER T2 | Budget 20 steps. Close the named finding. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=p2gw1). S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Work: a new API branch `p2gw1` from the lead's merged head cef292f (`git worktree add -b p2gw1 $S/build/wt/p2gw1 cef292f`, `npm ci`, `npx prisma generate`).
 The merge check's full suite has one red: API-BASE-16 case 1 K1 (the sample wish, E-288, must carry every field an open public wish view
 carries): GW1 added `friends` to the public view and the sample view lacks it. Give the sample view `friends` with a truthful fixed value for
 a sample (none), the same shape as the real view's; update the registry only if the sample's own shape is written there (additive, DEC row).
Checks: typecheck; the WHOLE `npm run lint`; scripts/gates.sh; check-contracts, check-drift, check-routes; the sample-wish and public-wishes specs.
Commit on p2gw1; do not push; remove your worktree; drop your databases. Hand back ONCE in 4 lines.
