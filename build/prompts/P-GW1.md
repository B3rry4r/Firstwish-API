PATCH GW1 round 1 | TIER T2 | Budget 35 steps. Close the named findings. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=pgw1). NEVER commit the web's tsconfig.json.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/handover/verdicts/gw1-VERDICT.md.
Work: API branch `gw1` head 45b125c in $S/build/wt/pgw1 (`git worktree add $S/build/wt/pgw1 gw1`, `npm ci`, `npx prisma generate`); web branch `gw1`
head 01c0a86 in $S/build/wt/pgw1-web (`git worktree add $S/build/wt/pgw1-web gw1` from the web repo, `npm ci`).
 MED gather.service.ts ~300 addGift: the 12-sets-of-words cap counts then inserts with no lock, so parallel asks from many addresses can pass 12.
    Make it hold under parallel requests the way the photo limit already does (the same lock or a guarded insert). A spec: 20 parallel adds from
    20 addresses leave exactly 12.
 LOW the receiver's closing panel clips a long unbroken first name at 360: it wraps or shortens with an ellipsis, whole on hover or focus.
Checks: API typecheck; the WHOLE `npm run lint`; scripts/gates.sh; the gather specs. Web: `npx tsc --noEmit`, `npm run lint` (863 or fewer), `npm run
build`. Commit on both gw1 branches as needed; do not push; remove your worktrees; drop your databases. Hand back ONCE in 5 lines.
