# Deploy order

Contents: 1 The order, 2 Before merge, 3 Merge, 4 Server deploy, 5 The read-only live check, 6 Web deploy,
7 If something is wrong, 8 Inventory specs, 9 After.

The lead does steps 3 to 9. A builder or verifier agent never deploys and never touches a live host.

## 1. The order

1. Merge to main. The server's CI deploy runs the migration, then starts the new build.
2. Watch the deploy to "success" and the health endpoint to 200.
3. Read-only live check (section 5).
4. Only then deploy the web (or the app build that calls the new fields).

Why server first: the server change is additive, so the OLD web works against it. A NEW web against an
OLD server breaks (it asks for a field or route that is not there). Server first is the only order where
every moment is safe for someone paying.

## 2. Before merge

All of this runs on the branch push, not after merge. Three deploys in the WMT build were stopped by
the full suite because it only ran after merge: a contract spec on a kobo field, a regex that overflowed
the stack, and an undeclared rate-limit entry. Live stayed on the old build each time, and each one
needed a hotfix that blocked other merges.

- The deploy's own test job (the full suite, the contract specs, the inventory specs) green on the branch.
- The protected-route suite green against the BASE branch's lock (law 2 in SKILL.md).
  The lock, its checker and its workflow are read from the base, so a branch cannot loosen what it is
  held to. A change to any of them needs the owner's relock approval, applied after the latest push.
- Gates: the same FAIL lines as main, not zero. Main already carried 16 FAIL lines; a new line is a
  defect, an inherited one is not. Compare the sorted FAIL lines of both and paste the comparison.
- `check_additive.py` has no BLOCK; `migration_stamps.py` has no FAIL; the migration test of
  `references/migrations.md` section 5 ran.
- A verifier (not the builder) returned `merge`. See `assets/templates/CHANGE-CHECKLIST.md`.
- Gate every push and every merge on the check log's own last line (`EXIT 0`), never on a background
  job's exit code. A background notification said "exit 0" for a run that had failed.

## 3. Merge

- Through a pull request, with a merge commit (not squash, not rebase: the branch's migration folder and
  history stay readable).
- The PR comment states the gate comparison: "gates: 16 FAIL lines, same as main; protected suite green
  against main's lock; migration stamp <stamp> sorts after main's <stamp>".
- Wait with a script, not with turns: `scripts/wait_for.sh -c 'gh run view <id> --json conclusion -q .conclusion' -m '^success$' -f '^(failure|cancelled)$'`.
  It costs no tokens while it waits.

## 4. Server deploy

- Set any new environment value BEFORE the merge (a missing value fails the boot, and the old build is
  kept, which is safe but blocks the queue). Never print a value; check only that the name exists.
- Watch: deploy status "success", then health 200:
  `wait_for.sh -c 'curl -s -o /dev/null -w "%{http_code}" <health-url>' -m '^200$' -t 600`.
- A failed deploy leaves live on the old build. Read the log's last 30 lines, fix on a hotfix branch, do
  not merge anything else until it is green.

## 5. The read-only live check

Purpose: prove the new server is up and the old behaviour is intact, using requests that cannot hurt.

- Public GETs only: the health route, a public page's data route, the new public read route (it should
  answer, not 404), one old route the web calls, compared with its answer on main.
- A page render of the live site, to see it loads.
- NEVER a payment, a registration, a login, a webhook, a verify route or any write. A real check of a
  money path is a stand-in test before merge; live is never the test bed.
- `scripts/live_check.sh -e 200 <base-url> <path> <path>...` is GET-only and refuses paths that look like
  money or state. The lead alone runs it, on a production host.
- Record the lines it printed in the deploy note. If any answer differs from before, stop (section 7).

## 6. Web deploy

Deploy the web only after section 5 passes. Then render the changed page once and look at it. Also look at
the page at a phone width: the only user-facing bug that went live in the WMT build was a payment page
merged without a verifier "for speed". It ran 13 px past the screen on every phone for about 2 days.
Small UI work still gets a verifier.

## 7. If something is wrong

- Step 4 fails: live is still on the old build. Hotfix; nothing else merges.
- Step 5 fails after the server is live: do NOT deploy the web. Redeploy the previous server build.
  The additive migration stays; the old build runs on it. Run `rollback.sql` only if the schema itself
  must go, and only when no new-only rows exist (it refuses otherwise).
- Step 6 fails: redeploy the previous web build. The server stays.
- A wrong amount was charged: stop the feature at its switch (the code's `active` flag, a config), not
  with a deploy, and tell the owner with the row count. Do not edit paid rows.
- Never a force-push, a reset, or a manual edit of live data to "make it match".

## 8. Inventory specs

Some specs list everything of a kind and fail when something new is undeclared: rate limits per
controller, routes, kobo fields, data-export sections. They exist to make a human look at each new item.

- A real new item (a new public route with a throttle) is declared in the inventory with a reason.
  The REF-01 public code check raised the count from 4 to 5 and said why in a comment.
- Editing the test to pass for any other reason is forbidden. If the spec is wrong, say so to the lead.
- Run the inventory specs on the branch, before merge (section 2).

## 9. After

- Watch the health endpoint and the first real use of the feature (a read of the counters, not a test
  payment) for the first hour.
- Record the deploy: date, merge commit, migration stamp, live-check lines, the gate comparison.
- Remove the stamp's line from the registry when deployed. Remove worktrees and stop every server.
