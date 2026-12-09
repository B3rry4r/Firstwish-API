# CI-INT6 (9 Dec 2026). GitHub CI went red after the erase-late merge. API only. Find the cause, then fix at the cause.

TASK CI-INT6 | TIER T1 | API | Budget 70 steps | Sonnet. The lead reads your diff; a product-code fix gets a verifier.
Read /home/user/Firstwish-API/build/common-rules.md first. $S, prefix: the lead's spawn line. Branch `ci-int6` exists (from the work
branch head): `git worktree add $S/build/wt/ci6-api ci-int6` (no -b), cp -al node_modules.
FACTS (measured by the lead):
- GitHub CI "Test (full suite)" fails on aeb9981 and on fd9fe41, the same single test both times (and on its retry): test/int6/int6.spec.ts
  "HC2: cancelling a job that has history marks it cancelled, staff can list it, and it is never claimed again", line 35: the job it just
  cancelled is NOT among the items of `GET /v1/admin/jobs?status=cancelled&type=rest-wish` (line 31, the row itself, passes; the list
  answers 200). 280 other suites pass. The last green run was 79fa843, the push before the erase-late merge (8e8d03f). Logs: $S/ci-aeb9981.log, $S/ci-fd9fe41.log
  (grep `PASS \|FAIL ` for the order the specs finished in; erase-late.spec.ts is about the 60th, int6.spec.ts the 252nd).
- The list (src/modules/staff-reads/admin-jobs.service.ts:28-48) is one page of 20, newest id first. Ids are UUIDv7 from the app's
  clock port (src/common/ids/uuidv7.ts), so a spec whose clock is moved ahead makes "newer" ids than a later spec with a real clock.
- The whole run uses ONE database (scripts/test-runner.mjs: `<prefix>_test_run_<pid>`), two jest workers.
- jobs.cancel (src/modules/jobs/jobs.service.ts:136-140) DELETES a waiting job that has no job_run history and marks `cancelled` only one
  that has history. So 20 or more newer cancelled rest_wish rows means 20 or more rest-wish jobs that RAN (or were given history) and were
  then cancelled.
- NOT the cause by itself: src/modules/notices/tests/erase-late.spec.ts run alone makes no rest-wish job at all (the lead sampled the job
  table through the run: only send-message, upload-cleanup, restore-window-end), and that spec plus int6 in band pass (16 of 16).
So the merge changed something that makes OTHER specs leave cancelled rest_wish rows (or the row vanish from the list another way).
Erase-late's product changes: src/common/db/wish-guard.ts and retry-deadlock.ts (new), notices.service.ts (send guard, the job drops a
claimed row of an erased wish), notices-admin.service.ts, gather.service.ts, account-erasure.service.ts (lock order, retry),
wish-lifecycle.service.ts (erase under retry), team-dates.service.ts; tests: files-kit.ts ensureEntitlements (createMany), price-book
spec restore, ab23b wording, notices-p-b11 KK1. See `git diff 79fa843 8e8d03f --stat -- src test`.
DO, in this order:
1. Reproduce cheaply before running everything: a probe that prints, at the moment HC2 fails, the count of cancelled rest_wish jobs
   with id greater than the test's job and the subjectIds / createdAt of a few (write it as a TEMP edit of int6.spec.ts in your
   worktree, never committed), then the full suite once: `(TEST_DB_PREFIX=<prefix> npm test; echo "EXIT $?") > log 2>&1` (about 25
   minutes; 4 other heavy agents share the box: check `free -g` shows 5 GB or more first). The lead's helper $S/build/lead/q.mjs "<sql>"
   runs a query against every database named leadprobe%: copy and adapt it to your prefix to sample the job table during the run.
2. From the rows found, name the spec(s) that made them and WHY they were not made (or were deleted, or were older) before the merge:
   compare the same probe on 79fa843 if you need to (a second detached worktree).
3. Decide and say which it is:
   (A) a PRODUCT change of behaviour (for example rest jobs that used to succeed now fail and are retried, a job that is run twice, a
       wish that now rests or is taken down when it did not): that is a HIGH finding: report file:line and the smallest fix at the
       cause, with a spec case that is red before and green after; do not paper over it in int6.
   (B) only test crowding (more rows of other specs on the list's first page): make HC2 independent of what else is in the shared
       database (follow `nextCursor` until its job is found, bounded to 50 pages, then the same assertion), change nothing else, and
       name every other spec in the repo that reads only the first page of a shared list the same way (list, do not fix).
4. Checks: lint, tsc, gates; the specs you touched 5 times; then the FULL suite once more green (EXIT line and the Tests: line).
Rules: API tests only via scripts/test-runner.mjs or `npm test` (never bare jest); never push; no stash/reset/rebase/amend; commit on
ci-int6 with the two trailer lines (Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session:
https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa); kill only your PIDs; drop your databases; remove your worktrees; Postgres stays up.
Hand back ONCE in 12 lines: head; the cause in two lines with the rows that prove it; A or B; what you changed (file:line); the
full-suite Tests: line and EXIT; the list from 3B; anything not run.
