# V-CI-SUITE (verifier brief; paste the builder's claims at the end when spawning). Sonnet. T2 (privacy / erase).

VERIFIER CI-SUITE | TIER T2 | Budget 90 steps. You built none of it and change no product code, test or gate.
Read /home/user/Firstwish-API/build/common-rules.md and ../prompts/fixbatch/VERIFIER.md. Branch `ci-suite` (API); base ccr-91b3ed11-fx445c.
What was red in GitHub CI's full suite: ab23b-media (no ffmpeg on the runner), plan-billing "8. price lock edges" (passes alone, fails in
the full run), join4-erase J8 (REAL: after a wish is erased a queued "opened" message_delivery still holds the name and address).
1. Erase, attacked on a local stack (`scripts/stack.sh up <id> <port>`): create wishes in every state with every kind of queued delivery
   (opened, reminder, nudge, receiver notice, sender mail, gather), erase the wish, then erase the account; after each, search EVERY table
   and the queue (BullMQ jobs, the email outbox file) for the person's name, address, phone and wish words: zero hits. Two erases at once;
   erase while a job is being sent; a job enqueued just after erase. The erase of one person leaves other people's rows untouched.
2. plan-billing #8: find why it failed only in the full run (shared state, time, order) and check the fix removes the cause, not the
   symptom: run the suite in the order CI uses and in reverse (`--runInBand` and the default), three times.
3. ab23b-media: the fix must not skip the test to get green (a skip is a finding). Either CI installs ffmpeg (workflow change, read it) or
   the spec fails with a clear message when ffmpeg is missing; say which.
4. Run via `TEST_DB_PREFIX=<id> node scripts/test-runner.mjs` only: the three suites, every erase/privacy/join spec, lint, tsc, gates,
   contracts export and equal. Then say plainly whether the FULL suite was run and its counts, or NOT RUN and why.
Verdict `merge` or `fix`; findings by severity with file:line and how to reproduce; "also on base: yes/no". Hand back in 20 lines;
`stack.sh down <id>`; stop what you start by PID; never push.
CLAIMS (from the builder's hand-back, one per line):
