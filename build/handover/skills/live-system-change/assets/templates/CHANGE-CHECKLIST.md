# CHANGE CHECKLIST (the verifier fills this; the builder does not)

Task: __________   Base ref: __________   Head ref: __________   Verifier: __________
Machine at start: `nproc` ___  `free -g` available ___ GB  `df -h` free ___ GB   (copied from the brief)

Mark each line `[x]` pass, `[!]` defect (give severity and file:line), `[-]` not applicable (say why).
Anything not run is written as NOT RUN with the reason. Never mark a line you did not test.

## 1. Scope
- [ ] The owner's words are quoted in the brief and the change does exactly that (no more, no less)
- [ ] Every number (price, limit, fee, hold time, cap) has an owner or a config source, or is marked PROVISIONAL
- [ ] No route, column or field a live caller uses is renamed, retyped, narrowed or removed
- [ ] New things are tables, nullable columns, new routes only

## 2. The old request
- [ ] Protected-route suite green against the BASE branch's lock (lock files unchanged, or relock approved after the last push)
- [ ] Spec sends the old request and asserts a byte-for-byte identical answer
- [ ] Old code's own tests pass on the migrated database

## 3. Migration
- [ ] `check_additive.py`: BLOCK 0; each REVIEW line explained in the header: ___ review lines
- [ ] `migration_stamps.py`: FAIL 0; stamp ________ sorts after main's last ________
- [ ] Migration applied to a database holding live-shaped rows (pending, paid with tx id, failed, overpaid)
- [ ] Every old row hash identical after; new columns NULL on old rows
- [ ] Widened CHECKs: refuse, for rows without the new case, what they refused before (`violates check constraint`)
- [ ] Seed uses ON CONFLICT DO NOTHING; second run changes nothing
- [ ] rollback.sql: refuses and changes nothing while it would lose data; restores constraints exactly; copies out dropped columns and tables and the copy holds every row; can roll forward again

## 4. Money (references/money-invariants.md)
- [ ] Every path that settles compares to the row's own amount: verify ___ webhook ___ sweep ___
- [ ] Limited counter locked with `FOR UPDATE` in the same transaction as count and insert; no provider call under the lock
- [ ] Parallel spec with real concurrent requests: ___ requests, ___ winners (expected ___)
- [ ] Held places expire (29 min holds, 31 min does not); a late payment follows the brief's choice: settles (price tier) or is refunded when sold out (tickets, stock)
- [ ] Idempotency-Key: same key x10 gives 1 charge (others 409 idempotency_in_progress or the stored answer); same key with a new body 409 idempotency_key_reused
- [ ] Webhook: signature first, reported amount checked against the row, replay x5 settles once
- [ ] Delete and erase paths free exactly what they should under parallel calls
- [ ] Free path (if any): no checkout, duplicate refusal still applies, off and full codes charge the standard price
- [ ] Amounts are integer kobo; no balance built from our own rows; credits never shown as money

## 5. Email and webhooks (if touched)
- [ ] Recipient claimed before send; two workers mail each person once
- [ ] Unsubscribe GET confirms only; POST unsubscribes; one-click headers present
- [ ] Sends stay under the provider's rate limit (cap from config)
- [ ] Reused an existing service/key where one fit; no new key asked for without listing what exists

## 6. Gates and CI
- [ ] Deploy's own test job (full suite, contract specs, inventory specs) green on the pushed head before merge (the lead reads the run)
- [ ] New inventory entries declared with a reason; no test, gate or baseline edited to pass
- [ ] Gate FAIL lines: main ___  branch ___  new lines: none / list
- [ ] Failures also present on main are listed apart as pre-existing
- [ ] The log's last line was `EXIT 0` for each check (not a background job's code)

## 7. Safety
- [ ] No call to a live provider, production host or real payment; stand-ins only
- [ ] No credential, full phone, BVN or NIN in a commit, report or picture name
- [ ] Every server, worktree and database the builder and verifier started is stopped or removed
- [ ] No full suite was run per task on the shared machine; no heavy job started below 5 GB available

## 8. Verdict
Verdict: `merge` (nothing medium or worse)  /  `fix`
Defects (blocker, high, medium need a fix round, at most 2; low goes to the sweep list):
1. [severity] file:line, how to reproduce
2.

Not run, and why: __________
Deploy notes for the lead: stamp ________, new env names ________, live-check paths ________
