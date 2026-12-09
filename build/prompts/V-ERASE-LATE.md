# V-ERASE-LATE (verifier brief, 9 Dec 2026). Sonnet. T2 (privacy / erase). Branch erase-late 13d011a (API), base 39f3f0e.

VERIFIER ERASE-LATE | TIER T2 | Budget 90 steps. You built none of it and change no product code, test or gate. Test, do not trust.
Read /home/user/Firstwish-API/build/common-rules.md and build/prompts/fixbatch/VERIFIER.md, then the builder's brief build/prompts/ERASE-LATE.md.
Owner's rule: erased means no name, address, phone or wish words left anywhere, and "I never want to see any bug again".
What changed (7 files, +198/-11): src/common/db/wish-guard.ts (new: wishIsLive(tx, wishId) takes SHARE locks on the owner account, the
business owner's account, then the wish row), notices.service.ts (send guarded; the send job re-checks at claim and before email.send),
notices-admin.service.ts (staff resend refuses 409 wish_erased), gather.service.ts (the nudge's friend row written in a transaction under the
guard), tests/erase-late.spec.ts (5 cases), price-book spec (restores payout.thresholdKobo), ab23b-media spec ("ffmpeg is not installed").
Attack, on your own detached worktree of 13d011a and with `TEST_DB_PREFIX=vel node scripts/test-runner.mjs` only:
1. Red on base: revert the guard files in a scratch copy (or check out 39f3f0e's versions) and show erase-late.spec.ts fails; restore.
2. EVERY writer of a row that holds a person's name, address, phone or wish words for a wish: `git grep -n "messageDelivery\.\(create\|createMany\|upsert\)\|notice\.\(create\|upsert\)\|gatherFriend\|\.create(" -- src` and list each
   writer: guarded by wishIsLive / inside an erase-conflicting lock / not guarded. The builder says these are NOT guarded: reveal mail (keyed by
   a client-wish id), team-date mails, date-reminder, and "a team-date mail to a colleague's email racing an erase is not covered". For each,
   write a temp spec (yours, not committed) that erases then sends, and races them 20 rounds, then scans every table and the stand-in outbox
   for the name / address / phone: any hit is a finding with its severity.
3. "A wish that does not exist is treated as live": does any erase or delete path remove the wish row itself (hard delete, cascade, draft
   discard, client-wish delete)? If so a late send for it writes a row: prove or refute with a spec.
4. Locks: SHARE on account then wish, against eraseNow and the account erase (FOR UPDATE, which order?), and against every other
   transaction that locks account and wish in the opposite order (grep `FOR UPDATE`, `lockAccount`, `forUpdate`): look for a deadlock
   (run 50 concurrent sends for one account with an erase and a payment or plan change in flight; any 40P01 or a hung test is a finding).
   Measure 50 concurrent sends for one account with and without the guard (time): a large slowdown is a finding.
5. The send job: a row claimed before the erase and sent after must be dropped and blanked; a row for another wish of another person in the
   same batch still goes out. The dropped row holds no name or address afterwards.
6. Staff resend 409 `wish_erased`: is the code in the error registry / contracts; does the admin screen show a plain message (read only).
7. Hygiene: after running price-book.contract.spec.ts alone and with others, the settings row payout.thresholdKobo equals the seed (query it).
   ab23b: with ffmpeg off the PATH the spec FAILS with the plain message (never skips).
8. Checks: lint, tsc, bash scripts/gates.sh, contracts check, and every path in build/handover/tools/invariants.txt plus src/modules/notices
   src/modules/gather src/modules/wishes src/modules/accounts src/modules/price-book src/modules/plan-billing src/modules/dates src/modules/reveal* (those that exist).
   Say plainly whether the FULL suite was run and its counts, or NOT RUN and why.
Verdict `merge` or `fix`; findings by severity with file:line and how to reproduce; "also on base: yes/no" for each. Hand back ONCE in 20
lines with nothing running; remove your worktree; drop your vel_* databases; stop what you start by PID; never push; never commit.
CLAIMS (from the builder's hand-back, one per line):
- Every notices.send caller that passes wishId goes through the guard: gather nudge and opened, sealed, opens, opened (mailSender), resting and resting-receiver, decision, hidden-claim, relisted, receiver-notice, receiver-refused, appeal-rejected, anniversary, staff opens resend.
- No other code path inserts a message_delivery or notice row except send and the staff resend.
- The lock order account, then wish, cannot deadlock with eraseNow or the account erase.
- The SHARE locks do not slow concurrent senders.
- A wish that does not exist is treated as live (chosen so tests with made-up wish ids keep working).
- A kept client wish is only blocked if the wish itself is erased or its owner account is erased.
- erase-late.spec.ts: all 5 cases fail on 39f3f0e and pass on 13d011a.
- 55 suites, 477 tests pass on the always-run list plus notices, gather, wishes, accounts, price-book, plan-billing, ab23b-media.
