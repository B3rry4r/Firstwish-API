# LOCK-ORDER (from V-ERASE-LATE re-check item 3 and V-DRIFT-FIX-2A finding 4; lead's ruling of 9 Dec 2026). API only. Also on base.

TASK LOCK-ORDER | TIER T2 (shared choke points: every wish transition and every mail) | API | Budget 170 steps | Sonnet.
A separate verifier runs the reversed-order attack on every pair you touch. Read /home/user/Firstwish-API/build/common-rules.md first.
$S, ports, prefix: the lead's spawn line. Branch `lock-order` exists (from API ccr with erase-late merged): `git worktree add
$S/build/wt/lo-api lock-order` (no -b), cp -al node_modules.
THE RULE (owner-level ruling, JOURNAL 9 Dec, ERASE-LATE): the server has ONE lock order: ACCOUNT rows first (in id order when there are
two), THEN WISH rows (in id order), then everything else. Any transaction that will hold both takes them in that order. Today these break it:
 a. NoticesService.send (src/modules/notices/notices.service.ts ~124-132): wishIsLive (wish FOR SHARE) at :124, then accountIsLive(owner)
    at :126 and lockAccount(toAccountId) at :132. Inside one send the order is already wish-then-account.
 b. The receiver's open: WishLifecycleService.lock (wish-lifecycle.service.ts:176, wish FOR UPDATE) then markOpened (:312-321) calls
    mailSender "opened", which sends with toAccountId. Same shape at :346.
 c. The resting job: notices.service.ts:362 locks the wish, then sends with toAccountId.
 d. NOT YET CLASSIFIED, you must read each and say "takes an account lock afterwards: yes (where) / no": gather.service.ts:277 and :500,
    payments.service.ts:161, qr-cards.service.ts:62, render-jobs.service.ts:239, wish-keeps.service.ts:65, showing.service.ts:267 and
    :577 (the verifier found :267 clean: toEmail only), and any other raw `FROM wish ... FOR UPDATE|FOR SHARE` (`grep -rn` it yourself).
What goes wrong (measured): the open or resting transaction racing an account erase of the wish's owner: the caller lost a deadlock 3 of
40 rounds (15 of 40 on the older base, with 1 erase that FAILED and left a name behind); an owner's sealed-wish save racing the
receiver's open: 40P01, a raw 500, and once the receiver's open itself threw. Red tests to start from (copy into your spec, make them
pass): build/handover/notes/erase-late/r2-rev.spec.ts.txt and case 4 of build/handover/notes/drift-fix-2a/vdf2a-attack.spec.ts.txt.
DO:
1. One helper in src/common/db (beside account-lock.ts and wish-guard.ts), e.g. `lockAccountsThenWish(tx, wishId, extraAccountIds?)`:
   reads the wish's accountId (and its business owner's account when the mail goes there) WITHOUT a lock, locks those accounts in id
   order (lockAccount, allowErased where the caller must go on to drop or skip), then locks the wish, then re-reads the wish and checks the
   owner did not change (if it did: release by retrying the helper once, never go on with the wrong account). Use it in b and c and in
   every "yes" of d. Do not widen any transaction and do not move a mail outside its transaction (a transition and its delivery row stay
   atomic).
2. In send (a): take the account locks (owner share, to-account update, in id order) BEFORE wishIsLive. A caller that already holds them
   pays nothing (a second lock on a row the transaction holds is free).
3. THE TRIPWIRE (this is what keeps it fixed): the two lock helpers record, per transaction, that a wish row is locked (a WeakMap keyed
   by the tx client is enough; every raw wish lock in d must go through one small `lockWish(tx, id|ids, mode)` function so it is
   recorded). lockAccount and accountIsLive, when called on a transaction that already holds a wish lock and does not already hold that
   account: in tests (NODE_ENV=test) THROW "lock order: account after wish (<caller>)"; in production log one warning line with the
   caller and carry on. Then run the suites in Checks: every flow the tests reach is proven to keep the order; fix each throw at its
   caller, never by silencing the tripwire. List every caller it caught.
4. No raw 500 for a lost deadlock: the global error filter maps Postgres 40P01 / 40001 and Prisma P2034 (and the P2010 "Raw query
   failed" wrapper carrying those codes) to a plain refusal with a retry hint (pick the status and words the registry already uses for
   "try again"; add a registry error and DEC entry if none fits; contracts export). Job-driven transitions (open job, resting job)
   run under retryDeadlock (src/common/db/retry-deadlock.ts), 3 tries, so a job never fails for a deadlock it could repeat.
5. Spec `src/common/db/tests/lock-order.spec.ts` (or beside the lifecycle): the two red tests above, 40 rounds each: caller deadlocks 0,
   erase ok 40 of 40, nothing left of an erased person; the sealed-save-versus-open race is covered by a same-shape case that needs no
   2A code (an owner's refused PATCH on a sealed wish takes the same locks: race it against the open, 40 rounds, 0 errors, exactly one
   open); the tripwire throws on a deliberate wrong-order transaction; a lost deadlock forced with two raw transactions answers the plain
   refusal, never 500.
DO NOT: change what any mail says or who gets it; change the account erase's order (account, then wishes: correct); add a migration;
touch web. More than about 300 changed product lines: HALT and report.
FENCE allow: src/common/db/**, src/common/**/filters/**, src/modules/notices/**, src/modules/wishes/**, src/modules/gather/**,
src/modules/payments/**, src/modules/qr-cards/**, src/modules/render-jobs/**, src/modules/wish-keeps/**, src/modules/showing/**,
src/contracts/**, src/registry/**, .pipeline/**, contracts/**, tests beside each. FENCE deny: prisma/migrations/**, scripts/gates/**.
Checks (quiet logs, `tail -n 15`, EXIT lines): lint, tsc, gates, contracts; `TEST_DB_PREFIX=<prefix> node scripts/test-runner.mjs` on
every path in build/handover/tools/invariants.txt plus src/common src/modules/notices src/modules/wishes src/modules/accounts
src/modules/gather src/modules/payments src/modules/purchases src/modules/qr-cards src/modules/render-jobs src/modules/wish-keeps
src/modules/showing src/modules/team-dates src/modules/public-wishes; then notices beside wishes 4 times under load. Never bare jest.
Commit on lock-order (no push), ending with: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> /
Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Stop what you start by PID, drop your databases, remove the worktree (keep the branch). Hand back ONCE in 14 lines: head; the table of
every wish lock (file:line, account afterwards yes/no, what you did); the callers the tripwire caught; the numbers of the 40-round races
before and after; the deadlock answer (status, code, words); checks with EXIT; claims for the verifier one per line.
