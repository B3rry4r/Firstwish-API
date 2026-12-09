# V-LOCK-ORDER (verifier brief, 9 Dec 2026). Sonnet. T2: shared choke points (every wish transition, every mail, the error filter).

VERIFIER LOCK-ORDER | TIER T2 | API | Budget 110 steps. You built none of it and change no product code, test or gate. Test, do not trust.
Read /home/user/Firstwish-API/build/common-rules.md and build/prompts/fixbatch/VERIFIER.md, then the builder's brief
build/prompts/LOCK-ORDER.md and the journal entries of 9 Dec about ERASE-LATE's lock order (JOURNAL.md, grep "lock order").
Branch lock-order, head in the spawn line; base = aeb9981 (the work branch with erase-late). "also on base: yes/no" on every finding.
THE RULE under test: ONE lock order for the server: ACCOUNT rows first (id order), THEN WISH rows (id order), then the rest.
What was built: src/common/db/lock-order.ts (lockWish, lockAccountsThenWish, lockForMail), lock-tracker.ts (the tripwire: throws in
tests on an account lock asked after a wish lock, warns once in production), send takes its account locks before wishIsLive, the open and
the resting job lock accounts first and run under retryOnDeadlock, the receiver's open (public-wishes recordRead) too, every raw wish
lock goes through lockWish, and the error filter answers a lost deadlock with 503 busy_try_again + Retry-After: 1.
A. THE TRIPWIRE'S BLIND SPOTS (the builder names two; find the rest). An UPDATE of a wish row locks it just as FOR UPDATE does.
 1. Independent detector, yours, in a scratch copy only (never committed): log every statement of every transaction (a Prisma query
    event or a thin wrapper in your worktree) and flag any transaction that first writes or locks a row of "wish" (UPDATE wish, DELETE,
    SELECT ... FROM wish ... FOR UPDATE/SHARE, tx.wish.update/updateMany/delete) and LATER locks a row of "account" (FOR UPDATE/SHARE,
    UPDATE account). Run it under the big spec set in D. List every flagged transaction by caller (file:line), with "tripwire also caught
    it: yes/no". Zero flagged is the pass; each one flagged is a finding (HIGH if a person-facing request, MED if a job).
 2. stored-files.service.ts ~575 (FOR UPDATE on wishes, outside the builder's fence): which order does that remove path really take?
    Race it against the account erase and against the receiver's open, 40 rounds each.
 3. Can the tripwire be switched off or fooled? An env flag, a second Prisma client, a nested or interactive transaction whose client
    is a different object from the one the lock was recorded on, `$transaction([...])` batch form, a lock taken through `this.prisma`
    (root client) inside a transaction callback. For each: does a wrong order go unseen? In production mode (NODE_ENV=production) the
    same wrong order must NOT throw, must log one line, and the line must carry no name, address or wish content.
B. THE RACES, 40 rounds each, the base beside the head (your own temp specs; start from build/handover/notes/erase-late/r2-rev.spec.ts.txt
   and notes/drift-fix-2a/vdf2a-attack.spec.ts.txt case 4): caller errors, erase ok, opens, mails, and anything left of an erased person.
 1. The open, and the resting job, each against the account erase of the wish's owner; and for a BUSINESS wish against the erase of the
    business owner and of the member who made it (lockForMail: which accounts does it take, in which order; an erased owner must not stop
    the open: the wish opens and the mail is dropped, as on the base).
 2. An owner's save on a sealed wish against two receivers opening at once: exactly one open, one mail, 0 errors of any kind.
 3. Gather: a friend's contribution against the account erase and against the open. Payments: a settlement against the erase (no money
    row lost, flags as before). Wish keeps, QR cards, render-jobs.ask, showing approve: each against the erase.
 4. WITH DRIFT-FIX-2A ON TOP: in a throwaway detached worktree merge API branch drift-fix-2a (eb98c8b) into the lock-order head (a
    local merge commit on a detached HEAD is allowed here; never on a branch) and run the 2A verifier's edit-versus-open race
    (notes/drift-fix-2a/vdf2a-recheck.spec.ts.txt, vdf2a-attack.spec.ts.txt case 4): it deadlocked 15 of 20 before; now 0 of 40, and a
    valid edit that loses the race gets a plain 409, never a 500 or 503.
 5. Load: 200 wishes of one business opening in the same second (run the open job): all 200 open, one mail each; time on the base and on
    the head (the owner's account row is now locked by every open: report both times; more than 3 times slower is a MED finding).
C. THE ANSWER AND THE RETRIES.
 1. 503 busy_try_again: forced with two raw transactions on a real route: status, code, words, Retry-After. It must not swallow other
    errors: a P2010 with another SQLSTATE, a unique violation, a validation error keep their old answers (try five). "Nothing was
    changed" must be TRUE: find any handler that runs two transactions in a row or has a side effect before the one that can deadlock
    (a provider call, a file write, a mail): name it at file:line and say what is left half-done when the second loses a deadlock.
 2. retryOnDeadlock on the open job, the resting job and recordRead: force 1 and 2 deadlocks: exactly one open row, one transition, one
    delivery row, the counters right; force 3: the job fails cleanly and is retried by the job runner later, nothing half-written. The
    retried function must do nothing outside its transaction that repeats (read each).
 3. WishOwnerChanged (a retryable 40001): when can a wish's owner change between the unlocked read and the lock (erase? transfer?); force
    it once and see the retry take the right accounts.
 4. showing.ownedWish and render-jobs.ask now read ownership unlocked, lock, re-read: a stranger's request never locks the wish; an
    owner whose wish is erased or handed on between the read and the lock gets the old refusal, not a 500.
D. Checks: lint, tsc, gates, contracts; every path in build/handover/tools/invariants.txt plus src/common src/modules/notices
   src/modules/wishes src/modules/accounts src/modules/gather src/modules/payments src/modules/purchases src/modules/qr-cards
   src/modules/render-jobs src/modules/wish-keeps src/modules/showing src/modules/team-dates src/modules/public-wishes
   src/modules/stored-files; then THE FULL SUITE ONCE (`npm test`, about 25 minutes; the lead learned today that the spec list is not the
   suite). Known red on this base, not yours: test/int6/int6.spec.ts HC2 (being fixed in another task). Any other failure: by test
   name, alone and loaded, base and head.
Verdict `merge` or `fix`; findings by severity with file:line and repro; each claim held or not; NOT RUN list. Temp specs and the
detector to $S/build/vlo/. Hand back ONCE in 24 lines with nothing running; remove your worktrees; drop your databases; stop what you
start by PID; never push; never commit on any branch.
CLAIMS (paste the builder's claims here, one per line):
