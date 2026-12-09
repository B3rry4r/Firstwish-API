# ERASE-LATE (from V-CI-SUITE's findings, 9 Dec 2026). T2, small. Sonnet. Branch erase-late (API), from the merged ci-suite head.

TASK ERASE-LATE | TIER T2 (privacy) | API only | Budget 70 steps. A separate verifier re-checks.
Read /home/user/Firstwish-API/build/common-rules.md first. $S, port and db prefix: the lead's spawn line.
Owner's rule: "I never want to see any bug again"; erased means no name, address, phone or wish words left anywhere.
V-CI-SUITE proved (temp spec, also true on base): a message sent for a wish JUST AFTER it is erased creates a message_delivery that holds the
receiver's name under that wish id (`LATE SEND STATUS failed left: message_delivery:1`). src/modules/gather/gather.service.ts ~L340-366 reads
the wish outside the transaction; src/modules/notices/notices.service.ts ~L109 (send) never checks that the wish (or its owner) is erased.
The erase scrub (scrubWishDeliveries) runs inside the erase transaction, so a later insert escapes it.
1. Fix at the ONE choke point every delivery passes through (notices send / the function that inserts message_delivery): inside the same
   transaction as the insert, re-read the wish (and the account) with a lock that an erase conflicts with; if the wish or the account is
   erased, insert nothing and return a "dropped: erased" result the callers already tolerate. Grep EVERY call site that creates a delivery
   or a notice row (gather nudge and opened, sealed, opens, opened, receiver-notice, resting, decision, hidden-claim, relisted,
   receiver-refused, appeal-rejected, anniversary, staff and admin resend, reveal mails) and show each goes through the guard, or guard it.
2. The send job: just before the email port is called, re-check the same thing for a row already claimed; an erased wish or account is
   dropped, not sent (today only the account case is dropped).
3. Spec (must FAIL on the base 39f3f0e, show the red run): for a wish erase and for an account erase, a send issued after the erase commits,
   and one racing it (Promise.all of erase and send, 20 rounds), leave zero rows in any table holding the name, address or phone, and the
   stand-in outbox gets no new line. Other people's and other wishes' deliveries are untouched.
4. Test hygiene from the same report: src/modules/price-book/tests/price-book.contract.spec.ts leaves the settings row payout.thresholdKobo
   at 700000 CONFIRMED (seeded 500000 PROVISIONAL): put it back in afterAll. The ab23b-media spec prints `ffmpeg: undefined` when ffmpeg is
   missing (spec ~L34-35): make it fail with a plain message ("ffmpeg is not installed"); never skip.
FENCE allow: src/modules/notices/**, src/modules/gather/**, src/modules/wishes/**, src/modules/accounts/**, src/modules/price-book/tests/**, src/modules/**/tests/**, test/**, src/common/**
FENCE no-delete: src/**
Setup: branch erase-late exists (no -b): `git -C /home/user/Firstwish-API worktree add $S/build/wt/el-api erase-late`; cp -al node_modules in.
Checks (quiet logs, EXIT lines): npm run lint, tsc, bash scripts/gates.sh, contracts check, and via `TEST_DB_PREFIX=el node scripts/test-runner.mjs`:
every path in build/handover/tools/invariants.txt plus src/modules/notices src/modules/gather src/modules/wishes src/modules/accounts
src/modules/price-book src/modules/plan-billing. No migration unless unavoidable (say why). Never edit scripts/gates*. Never push.
Commit on erase-late ending with: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Remove your worktree, stop what you start by PID. Hand back ONCE in 12 lines with nothing running: head, the choke point (file:line), every
call site and how it is covered, the red-on-base proof, checks with EXIT, anything not run, claims for the verifier one per line.
