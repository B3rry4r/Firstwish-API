# CI-SUITE (brief as given on 8 Dec 2026; $S = the session scratch folder)

TASK CI-SUITE | TIER T2 (erase = identity; a separate verifier will check you) | API only | Budget 110 steps.
Read /home/user/Firstwish-API/build/common-rules.md first. Goal: GitHub CI's full suite (`npm test` in .github/workflows/ci.yml) is red
with 11 failures in 3 suites; make it green by fixing causes. Never skip, delete, loosen or quarantine a test; never edit scripts/gates*.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Branch `ci-suite` exists (do NOT use -b):
  git -C /home/user/Firstwish-API worktree add $S/build/wt/cis-api ci-suite ; cp -al /home/user/Firstwish-API/node_modules $S/build/wt/cis-api/ ;
  npx prisma generate if needed. Tests ONLY via `TEST_DB_PREFIX=cis node scripts/test-runner.mjs <specs>` (Postgres: `pg_ctlcluster 16 main start`).
1. src/modules/stored-files/tests/ab23b-media.spec.ts (9 fail in CI: "ffmpeg: undefined"): the CI runner has no ffmpeg. Add a step in
   .github/workflows/ci.yml before Test that installs ffmpeg (sudo apt-get update && sudo apt-get install -y ffmpeg). Nothing else there.
2. REAL PRIVACY BUG, src/modules/accounts/tests/join4-erase.spec.ts J8 (line ~170): after erasing a wish, a message_delivery row still
   holds the person's name and the receiver's address: an "opened" notice, status queued (template likely added by the 7 Dec sender
   emails: sealed / opens / opened). Find where a wish erase (and an owner's account erase) cleans deliveries and make it remove or scrub
   EVERY delivery tied to the wish, queued or sent, for every template, so no row holds the name or address. Add a spec case that queues
   each of the sender templates (sealed, opens, opened) and the receiver notice, erases, and asserts nothing holds the name. Check the
   account-erase path does the same. Do not change what is sent while the wish exists.
3. src/modules/plan-billing/tests/plan-billing.spec.ts "G6 Pro billing › 8. price lock edges": passes alone, fails in CI's full run
   (priceLockedAt undefined for a join at 2027-01-30T09:00Z). Find the cause: shared state from another spec (price book version,
   promotion row, a clock or TZ), or a real dependence on the current date. Reproduce by running it together with the likely neighbours
   (other plan-billing, payments, price-book, seed specs) or with `--runInBand` ordering; fix the cause (the spec owns and restores its
   fixtures, or the code stops depending on hidden state). If it is the code, keep the rule: joins by 31 Jan 2027 Lagos keep the price 12 months.
Checks (gate on the EXIT line of `(cmd; echo "EXIT $?") > log 2>&1`, print tail -n 15): `npm run lint`, `npx tsc --noEmit -p tsconfig.json`,
`bash scripts/gates.sh`, the 3 suites, every other spec under src/modules/accounts, src/modules/notices, src/modules/plan-billing, and if ffmpeg
is installed here, ab23b-media. If time allows, the full suite `npm test` once at the end (about 15 to 20 minutes; run it in the background
and check its log every few minutes).
Never push, pay or send for real, write real email addresses anywhere, or kill processes you did not start. Commit on ci-suite with a
message ending in:
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Then remove your worktree (keep the branch). Hand back ONCE in 10 lines: head, each of the 3 causes as found (file:line), the fix, the test that
proves it, each check with EXIT, what was not run, and every claim a verifier should test (one per line).
