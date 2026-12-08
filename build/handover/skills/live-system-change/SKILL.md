---
name: "live-system-change"
description: 'Change a LIVE system that real people pay through without breaking them: additive-only changes, a protected-route lock with old-request specs, migrations tested on live-shaped rows with a rollback that refuses to lose data, money invariants (row''s own amount, row-locked last place, expiring holds, Idempotency-Key), deploy order, webhooks and email, no agent touching live providers; money work is the full (T2) tier. Use when adding or changing a feature, price, limit, route, table or constraint on a shipped system taking money, or on "people are already paying", "don''t break the live app", "widen a constraint", "write the rollback", "is this safe to deploy", "limited places". Do NOT use for a greenfield build (contract-driven-backend), admin surfaces (admin-surface-extension), a broken app (legacy-app-repair), gates and CI (verification-harness), UI-only work (design-change-adoption, frontend-surface-build, design-canvas-port), audits (qa-audit), the agent fleet (build-orchestration).'
---

# Live System Change

Change a system that is already shipped and taking money, so that nobody paying right now notices.

The default of a greenfield build is "make it right". Here it is the opposite: the running system is the
boss and your change is the guest. Every law below came from one 15-day build in which a web app stayed
live on its old payment provider (129 frozen endpoints) while a new wallet and new features were built
beside it, and from a referral-code change made while people paid 200000 kobo (₦2,000) a time. Each law
carries its measured reason; the reasons are why you may not skip it.

## Read first

| File | Read it when |
|---|---|
| `references/money-invariants.md` | any code that creates, settles, counts, refunds or frees a paid thing |
| `references/migrations.md` | any schema change; has the worked CHECK widening and its rollback |
| `references/deploy-order.md` | before merge, and when you deploy |
| `references/email-and-webhooks.md` | email, unsubscribe, webhooks, or "I need a new key" |
| `references/worked-example-ref-01.md` | you want to see all of it applied once, with figures |
| `assets/templates/CHANGE-CHECKLIST.md` | you are the verifier; this is your report form |

## Sibling skills (do not reimplement them)

- **verification-harness** installs the gates and CI; this skill says which checks must run before merge
  (law 13) and what they compare against (law 2).
- **build-orchestration** runs the fleet: tiers, bundles, lean briefs, the cheap model, step budgets, rounds.
  This skill is what a brief for a money task (T2) must contain.
- **qa-audit** audits a finished build with independent eyes. Its T2 task check is the verifier
  here (law 17). **contract-driven-backend** builds a backend from nothing; use it when nothing is live.
- **admin-surface-extension** adds admin routes to a live backend (laws 1, 2 and 12 apply).
  **legacy-app-repair** triages a broken app. **design-change-adoption**, **frontend-surface-build** and
  **design-canvas-port** change the UI; they call this skill if it needs a backend change on a paying system.

## Core laws (never violate these)

1. **Additive only.** New tables, new nullable columns, new routes. Nothing a live caller uses is renamed,
   retyped, narrowed or removed. A removal is its own task, after two weeks with no calls. Reason: the web
   stayed on the old provider while the money rail was rebuilt beside it, and the referral change touched
   26 files (3,266 lines added, 26 removed) with the old request still answered the same.
2. **Lock the old behaviour before you touch it.** Run the protected-route suite against the BASE branch's
   lock, never the branch's own copy. For every changed endpoint, a spec sends the old request and asserts
   a byte-for-byte identical answer. Changing the lock needs the owner's approval. Reason: 129 endpoints
   were frozen on 22 Aug; until the lock also covered the dashboard's routes, they had to be treated as
   live too. A lock that omits a caller protects nothing for that caller.
3. **Every migration has a stamp, and the stamp is registered.** Claim it in the registry first; it must
   sort after main's last. The merge agent renames a branch's migration if main moved. Reason: three
   branches were restamped once or twice each before deploy. Live applies in name order, and that order is
   the one you tested.
4. **Widen a constraint, never narrow it, and test it on live-shaped rows.** The new rule is
   `old OR new-case`, gated on a new column. Build rows main really wrote (pending, paid with a
   transaction id, failed, overpaid). Every old row is unchanged, and the database still refuses, for a row
   without the new case, exactly what it refused before. Reason: an empty database cannot show a
   constraint that rejects a live row.
5. **A rollback.sql ships with the migration and refuses to lose data.** It is one transaction. It
   changes nothing while rows exist that the old rules cannot hold, and it copies out any data in a column
   or table it drops (to a backup table or a CSV) before the drop, with a check that the copy holds every
   row. Test it twice: refuse, then succeed, then roll forward. Reason: a rollback that
   silently drops attribution or money rows is a second outage.
6. **Money is compared against the row's own amount.** The price is written on the row when it is created.
   Verify, webhook and sweep all settle against that, never against config or a code's current price.
   Reason: 120000 paid on a 200000 row must be refused, and 120000 on a 120000 row accepted, on every path.
7. **The last place is taken under a row lock.** `SELECT ... FOR UPDATE` on the counter row, then count and
   insert in the same transaction. Reason: two deletes at the same moment freed extra places (a blocker a
   verifier found before launch); a limit of 4,000 holds only if the 4,000th request is serialised.
8. **A held place expires, and what a late payment does is decided per feature.** Count paid rows plus unpaid
   rows started in the last 30 minutes, computed in the query. Then choose, in the brief, what settle does when
   the limit is full. (a) A price tier (REF-01: the first 4,000 get the cheaper price): settle never looks at
   the limit; the late payer keeps the quoted price, so nothing is oversold, only a place is cheaper. (b) Tickets,
   stock or seats (real capacity): settle takes the same row lock and re-counts; if the place is gone the payment is
   refunded, never seated, so nothing is oversold. Reason: a hold with no end locks places forever; a person who
   paid at minute 45 must not lose a price tier, and must not take a ticket that was sold to someone else.
9. **Every money write takes an Idempotency-Key.** A replay returns the first answer and charges nothing. The
   same key with another body answers 409 `idempotency_key_reused`; a racer with the same key while the first is
   still running answers 409 `idempotency_in_progress`, and gets the stored answer once it lands. Reason: a failed read after a charge caused a double charge in a build (found by a verifier, medium).
10. **Concurrency is proven with real parallel requests on a real database.** Twenty racers for one place,
    ten parallel requests with one key, five identical webhooks. Reading the code is not a spec. Reason: contract tests
    stayed green through two blockers; independent verifiers caught them. `scripts/parallel_probe.py`.
11. **Day-one owner data is seeded by the migration** with `ON CONFLICT DO NOTHING`, so it exists the moment
    the deploy lands. Reason: the first code (₦1,200 for the first 4,000) had to work on deploy, with no
    admin session needed.
12. **Deploy order: server first, a read-only live check, then the web.** The check is a public GET or a
    page render, never a payment. The lead alone runs it. Reason: an additive server works with the old
    web; a new web on an old server breaks.
13. **The deploy's own test job runs on every push, before merge.** The lead reads the run once; no agent waits
    on it. Inventory specs (rate limits, routes, kobo fields, data-export sections) are satisfied by declaring a
    real new entry with a reason, never by editing the test. Reason: three deploys were stopped by the full suite after merge (a kobo field, a regex stack
    overflow, an undeclared rate limit). Live stayed on the old build, and each needed a hotfix that
    blocked other merges.
14. **Reuse what the system already has before you ask for a key.** List integration names and sibling
    services first. Reason: the identity service already sent email with its own key, so the new feature
    relays through it; a second key is a second setup, sender reputation and thing to leak.
15. **Email and webhooks are correct under replay.** Claim each recipient before sending. An unsubscribe
    GET only confirms; POST unsubscribes; send one-click headers. Verify a webhook signature, then compare
    the charge it reports with the row. Reason: link scanners follow GETs, and a provider webhook that
    ignored the charge it reported was found in review.
16. **Agents never touch live providers or production hosts.** Stand-ins on loopback only. Say plainly in
    the hand-back what was not run against the real thing. Reason: a test payment on a live provider is a
    real payment.
17. **The builder never verifies, and the verifier attacks the money path.** Money work is always T2: a full
    verifier, never a lean one or none. The brief lists the builder's claims and says "test, do not trust".
    Compare with main: a failure also there is pre-existing. Reason: verifiers caught 2 blockers, 1 high and several mediums before
    launch (a lean verifier costs $1 to $5; a median one $13). The one user-facing bug that shipped came from a payment page
    merged without a verifier "for speed": 13 px past the screen on every phone for about 2 days.
18. **Numbers come from the owner or config.** Quote the owner's words in the brief. A money figure the
    sources do not give is the owner's: the builder uses a PROVISIONAL value with an owner (a daily cap of 5,000)
    so the build is not blocked, and the lead asks. A phrase that reads two ways is asked only if either reading
    changes an owner rule; otherwise the lead picks a default and records "Default (lead), owner may override".
    Never claim what you cannot see. Reason: the lead's few mistakes were scope readings and a plan figure it
    could not see, never code.

## The mechanics, end to end

### Phase 0. Write the change brief (the lead, one page)
The ask in the owner's own words. What must NOT change (the old request, the old price, the old claim).
What is new. Every number with its source or PROVISIONAL. The stamp, claimed in the registry. The routes
and columns touched. Tier T2 with its budgets (builder about 130, +40 per extra task; verifier about 90, +20) and
the exact spec cases. A T2 bundle shares one brief and one verifier, but each task keeps its own stamp and rollback.

### Phase 1. Lock the old
Run the protected suite on the base and save its output. List the endpoints the change touches. For each,
write the old-request spec first and see it pass on main. Add the dashboard's routes to the lock if they
are not in it (treat them as live until they are).

### Phase 2. Migration
Claim the stamp. Write migration.sql with the header of `references/migrations.md` section 3. Run
`python3 scripts/check_additive.py <migration.sql>` (no BLOCK; explain every REVIEW) and
`python3 scripts/migration_stamps.py --base origin/main --head HEAD --registry <file> --branch <name>`.
Write rollback.sql. Prove both on live-shaped rows; `scripts/widen_check_demo.sh` is the model.

### Phase 3. Build the money path
Follow `references/money-invariants.md` in order: the row's own amount, the lock, the hold, the key, the
webhook. A new price rule changes only rows made after it. A fallback (code off or full) is not an error:
the person registers at the standard price, unattributed, and the answer says why.

### Phase 4. Specs
One spec file per risk, each with the cases of money-invariants section 9. Parallel specs use real
concurrent requests against a stand-in on loopback with a real database. Run only the affected specs plus
typecheck and lint; the full suite runs in CI and you do not wait for it.

### Phase 5. Verify (a different agent)
The verifier gets the brief, the builder's claims, and `assets/templates/CHANGE-CHECKLIST.md`. It attacks:
the migration on live-shaped rows; someone who should pay getting a cheaper or free place; every settle
path; nothing changing for a person using no feature; edited tests only gaining keys; admin figures from
paid rows only. Verdict `merge` when nothing is medium or worse. Blocker, high and medium get a fix round (at
most 2, then the lead rules or re-cuts); low goes to the sweep list. A fix of 30 lines or fewer closing named
findings may be accepted on the lead's diff read if it is a test gap or copy; money logic is re-checked.

### Phase 6. Merge gate (the lead)
The push has run the deploy's test job, protected suite, gates, baseline and contract build. Gates are compared
by FAIL lines against main (16 on main means the same 16 on the branch). Merge in a batch, money first, one PR
at a time on the previous head, with a merge commit and a comment stating the comparison. Gate on `EXIT 0`.

### Phase 7. Deploy
`references/deploy-order.md`: server, wait for success and health 200 (`scripts/wait_for.sh`), read-only
live check (`scripts/live_check.sh`), then the web, then look at the page once at phone width.

### Phase 8. After
Record the deploy (date, merge commit, stamp, live-check lines, gate comparison); remove the registry line. Watch the first hour of real use through reads, never a test payment. Remove worktrees; stop servers by PID.

## Agent brief lines (paste into every builder and verifier brief for a money task)

Verify block:
```
You verify {{task}}. You built none of it and change no product code.
Builder's claims (test them, do not trust them): {{claims}}.
Compare with {{base_ref}}: a failure also there is pre-existing; report it apart.
Attack, do not re-run the builder's suite: parallel requests on every limited counter, double submit,
replayed webhook, old-shape input, wrong role, delete and erase paths. Fill assets/templates/CHANGE-CHECKLIST.md.
Verdict merge or fix. T2 full verifier, budget about 90 steps (+20 per extra task). Hand back in 20 lines.
Never call a live provider or host.
```

Machine budget (every agent that runs tests, servers or builds):
```
1. Measure nproc, free -g and df -h at the start; put the figures in every brief.
2. Heavy-job cap = min(CPUs + 1, available GB / 2.5), rounded down (WMT: 9 heavy agents on 4 CPUs and 15 GB caused
   out-of-memory kills); drop one after any kill. Start a heavy job only with 5 GB or more available, else look
   again within 4 minutes.
3. An out-of-memory kill (a jest worker "SIGKILL", a server dead with no error) is memory, not code: wait, rerun.
4. Affected tests only, never the full suite per task; CI runs it and no agent waits on CI.
5. Disk cleanup is the lead's: after every batch, every few hours, and at once under about 20% or 5 GB free disk or
   5 GB available memory: df -h, free -g, a process list; remove worktrees and scratch folders of merged or
   abandoned tasks (git worktree remove, then prune), large outputs, videos, old logs; stop orphan servers by PID;
   log it. Never delete what a running agent or an open task's evidence uses; no new heavy agent under the line.
   An agent deletes only its own worktree and outputs.
6. Cheaper model set on every spawn (an unset model inherits the lead's). The lead writes no task code.
```

Cost rules (every agent): brief 25 lines or fewer, hand-back 10 (builder) or 20 (verifier); every long command goes
to a log and prints only `tail -n 15` ending in `EXIT n`; never idle over 4 minutes (the cache lapses at 5;
`timeout 230` loop); at the step budget finish, push, hand back what remains with the head shas, and do not wait on
CI; own worktree, ports and database prefix; stop what you start by PID, never `pkill`.

## Before a release: green, whole, once

- The released head's CI run is green to its last step, and somebody read it. A workflow that stops at its first red step
  hides the rest; "red for another reason" is a task, not a pass. (Observed: a release went out while lint was red; behind
  the lint error, a privacy test was failing.)
- The always-run invariant specs (erase and privacy, money totals, access by role) ran on the release head, whatever the
  diff touched.
- A change to a shared file was checked on every surface that uses it, not only where the finding was.
- The structure gates (`design-lock`) passed: no designed screen was removed or reshaped by a fix.
- One release, not one per fix: one push, one deploy per host, one live check, one status update. Wait for a deploy with
  a no-model script against a public address or build id.

## Halt conditions (stop and tell the lead; do not decide alone)

- The protected lock would change, or the old request's answer differs by one byte.
- `check_additive.py` reports a BLOCK, or a migration cannot be tested on live-shaped rows.
- A rollback would lose data and has no copy-out.
- A settle path compares to config, a constant, or anything but the row's own amount.
- A limited counter has no lock, or no real parallel spec.
- A step needs a live provider key, a production host, or a real payment.
- A fee, price, limit or cap has no owner or config source and is not marked PROVISIONAL.
- A gate shows a FAIL line that main does not have.
- The deploy's test job fails (live stays on the old build: hotfix, merge nothing else).
- The read-only live check differs from before after the server deploy: do not deploy the web.
- The owner's phrase has two readings and either changes an owner rule.

## Structure

```
live-system-change/
├── SKILL.md                         this file
├── references/                      money-invariants.md, migrations.md, deploy-order.md,
│                                    email-and-webhooks.md, worked-example-ref-01.md (figures only)
├── assets/
│   ├── templates/CHANGE-CHECKLIST.md    the verifier's pre-merge form
│   ├── templates/MIGRATION-STAMPS.tsv   the in-flight stamp registry
│   └── examples/widen_check/            old schema, live rows, widening, seed, rollback (SQL)
└── scripts/                         each prints a short result; -h for use
    ├── check_additive.py            flags BLOCK/REVIEW/NOTE statements in a migration
    ├── migration_stamps.py          stamp order, duplicates, registry, rollback present; --bump STAMP
    ├── parallel_probe.py            N simultaneous requests at a loopback stand-in, counts the answers
    ├── widen_check_demo.sh          12 checks of the worked example on a throw-away database
    ├── live_check.sh                GET-only live check; refuses money-looking paths (lead only)
    └── wait_for.sh                  wait for CI or a deploy in a shell loop; one line out
```
