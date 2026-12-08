---
name: "legacy-app-repair"
description: Triage and repair an app that already exists and is already broken, typically an AI-assisted build declared done, shipped, and found full of stubs, dead controls, mock data on live paths, and unwired UI. Use when the user has multiple existing repos and needs to know which one to spend a day on and what to do, wants a brownfield codebase assessed for how broken it is, says an app "was supposedly finished" or "looks done but isn't", asks for a repair plan instead of a rewrite, or wants existing violations baselined without a big-bang cleanup. Trigger on "this app is a mess", "which repo should I fix first", "audit these repos, where do I spend today", "it was AI-built and shipped broken", "legacy repair", "triage this codebase". Do NOT use for a greenfield build (use contract-driven-backend / frontend-surface-build) or a pre-ship QA pass on a build not already known to be in trouble (qa-audit gives findings only). Do NOT reimplement the gate harness; depend on verification-harness for that.
---

# Legacy App Repair

Triage and repair for a codebase that already shipped and is already broken,
the state a pipeline left behind after declaring victory too early. The
person who needs this typically has a family of repos (mobile + API +
dashboard + web per product) on one machine, several in this state, and one
day to spend. This skill answers two questions in order: **which repo**, then
**what, in what order, in that day**.

Every rule here traces to an incident in `references/LESSONS.md` or the class
table in `references/POST-MORTEM-wawu.md`. Do not read either whole: open the
LESSONS section a finding points to (V.1 and V.2 for fake figures, II.5 and
II.6 for the seam). The short version: a
pipeline reported 75 screens, 0 unrenderable, 188 matching screenshots, and
nine green gates, while a third of the product had never been rendered at
all, a release APK had never once reached the network, and a hardcoded chart
was shipping to production under a live-looking label. Every law below closes
one specific way that happened.

## Core laws

1. **Do not start by reading code.** Reading code produces an impression;
   impressions are exactly what let 31 open items and a hardcoded chart ship
   as "done" in the project that produced this skill. Start by installing the
   gate harness and running it, the first number you trust is a finding
   count, not a feeling about the codebase.
2. **Assert capability, never the absence of errors.** A repair is not "the
   screen renders" or "no crash", it is "a user can place an order and is
   asked for a passcode." The live gate that asserted "no error view is
   present" passed while a sign-up field was dead and a release build
   couldn't reach the network at all (LESSONS.md § II.2).
3. **A figure with no writer is a fake; a claim nothing implements is worse
   than a wrong number.** Before repairing a screen that displays a value or
   a promise (a balance, a score, a "24-hour security hold," a limit), name
   what writes it. Nothing does → omit it, keep the surrounding element,
   file the gap. Never substitute a plausible value to make a repair look
   complete (LESSONS.md § V.1, § V.2).
4. **Adopt without a big-bang cleanup.** A legacy repo's existing debt gets
   baselined with an owner and a reason so the gate goes green *today*. Fix-
   everything-first never lands, and until it lands nothing is protected from
   getting worse, every day spent trying to reach zero pre-existing findings
   is a day new ones can still land uncaught. The ratchet turns one way: new
   findings fail from day one; the baseline drains on a schedule, deliberately.
5. **Repair order follows user-visible harm, not ease.** A read path quietly
   serving fixture data outranks a dead button, which outranks an unreachable
   state, which outranks a cosmetic divergence from the design. The app that
   *looks* fine and is lying is worse than the app that visibly does nothing.
6. **Only a real backend proves the seam, and a release build is its own
   environment.** Every layer below the live gate can be green while the app
   cannot reach its backend at all. `android.permission.INTERNET` declared
   only in Flutter's debug/profile manifests denied every release APK ever
   built every socket, past 29 tests, 188 screenshots, nine gates, and a
   passing live gate, because every one of them ran in debug or on web
   (LESSONS.md § II.4, § II.5).
7. **A confident comment is a claim to verify, not a reason to accept.** An
   AI-built repo's failure signature is a clean typecheck and a hollow
   interior, comments that sound like engineering judgment and are simply
   false. The `deferrals` gate greps deferral phrasings (`out of scope`,
   `TODO`, `for now`), but a comment that isn't a deferral can still be
   false. A shipped circle defended as "reshaping risks the FittedBox-cover
   math" was untrue and survived because it sounded technical enough that
   nobody checked (LESSONS.md § V.5).
8. **Composition, not just units, is what breaks.** Every file can be
   individually correct and the feature still not work: sign-up wrote a local
   passcode, sign-in on a new device didn't, and four unrelated-looking bugs
   (PIN prompts, resume lock, cold-start lock, biometric enrolment) traced to
   the one missing write. Name the state a feature depends on; enumerate
   every path that fails to establish it (LESSONS.md § VI).
9. **Cross-repo drift is a ruling, never a silent reshape.** When the mobile
   app, the API, and the dashboard disagree about the same resource's shape,
   the fix is a recorded decision about which side is right, carried out by
   addition, never by quietly editing whichever side is easiest that day.
10. **Repair has a floor.** Sometimes the honest finding is that a surface
    should be deleted or rebuilt, not repaired. That is a decision,
    reported with the evidence behind it, never acted on under this skill's own
    authority (the default is keep, listed for the owner).
11. **No agent audits or repairs its own claim of "done."** The pipeline that
    produced 188 self-certified "matches the artboard" screenshots is the
    reason `qa-audit` exists as a separate, independent pass. Every T1 and T2
    repair bundle gets its own verifier (see "Repairing with agents"; T0 gets the
    lead's diff read); a full design-conformance audit is run as `qa-audit`, by
    someone who didn't just fix the screen.

## Pipeline artifacts (`.legacy-repair/` at the repo root, or one per repo
under a family root if triaging several)

```
.legacy-repair/
├── <repo>/opening-damage.json   # Phase 0, raw gate findings, unbaselined, dated
├── triage/<repo>.json           # Phase 1, the six scoring inputs, raw command output
├── triage-table.md              # Phase 1, ranked comparison across the family
├── repair-order.md              # Phase 3, findings ranked by user-visible harm, owning file, class
├── seam-proof.md                # Phase 4, live gate result / NOT RUN + reason; release-artifact diff
└── stop-decisions.md            # decisions to delete/rebuild rather than repair, reported not acted on
```

For the owner, render `triage-table.md` and `repair-order.md` as one visual
page, never paragraphs: a bar per repo, a board by harm class, and "N
baselined, M drained, N-M left" as a bar. Short labels.

## Phase 0: Make the truth measurable

Do not read the codebase first. Invoke the **`verification-harness`** skill
against the target repo, it installs `scripts/gates/run.py` and picks the
Flutter or Node config variant for you. Then, **before accepting anything**,
capture the raw number:

```bash
python3 scripts/gates/run.py --json > .legacy-repair/<repo>/opening-damage.json
python3 scripts/gates/run.py   # human-readable; note the FAIL/WARN counts in the summary line
```

That FAIL count, un-baselined, nothing excused yet, is the repo's opening
damage number. In the project this skill is built from it was 31 items a
pipeline had already reported *done* over, plus a hardcoded mock chart in
production (found by the `fake_data` and `pipeline_open_items` gates,
respectively). Also run the test suite once, as-is, and record red/flaky
status, a red or flaky suite is itself a finding, not noise to work around
(POST-MORTEM-wawu.md § J):

```bash
flutter test 2>&1 | tail -30          # Flutter
# or: npm test 2>&1 | tail -30        # Node
```

Do **not** run `--accept` yet. That belongs to Phase 2, deliberately after
you've seen the raw number, accepting first would let the true damage figure
disappear before anyone saw it.

## Phase 1: Triage the family, cheaply

One repo, deeply, is a day. Four repos, deeply, is a week nobody has. Score
each repo on the same six cheap, mechanical inputs and rank the family before
picking where the day goes. The exact commands, per stack, are in
`references/triage.md`, run Phase 0 for every repo first (it's the same five
minutes per repo), then compute:

1. Gate findings per KLOC.
2. Fraction of interactive controls with an empty/null handler
   (`dead_controls` findings ÷ total control call-sites).
3. Fraction of read paths reaching a fixture (`fake_data` findings ÷ total
   data-access call-sites).
4. Count of routes with no test and no render coverage.
5. Whether a release build has ever been verified on a device (or ever run
   the live-gate workflow successfully at all).
6. Time since the last commit that changed behaviour, filtered from commits
   that only touched config/docs/lockfiles.

`references/triage.md` also gives the exact command that folds all six into
one ranked markdown table (`triage-table.md`), worst-scoring repo first, so
the choice of where to spend the day is a number, not a hunch.

## Phase 2: Adopt without a big-bang cleanup

Full method in `references/adoption.md`; the shape:

```bash
python3 scripts/gates/run.py --accept
```

This snapshots every current finding into `baseline.json`, each entry marked
`UNSET`. Work through the entries, real owner, real reason (15+ characters,
not a placeholder; `check_baseline.py` enforces this in CI), or delete the
entry and fix the finding right there if it's cheap. Wire
`assets/ci/gates.yml` from `verification-harness` into
`.github/workflows/` immediately, before any repair work starts: from that
commit forward, **no new finding can land**, regardless of how much old debt
the baseline still carries. That is the entire point of baselining before
repairing, it protects the app from getting worse while you're still making
it better.

Drain the baseline on a schedule (a handful of entries per pass, each pass a T1
sweep bundle; "when there's time" is how it never happens): fix the code, re-run the gate, delete the
baseline entry, and commit both together so the diff documents its progress.

Every drained item and every ruling **names its executing pass when it is
made** (a ruling with no named owner is a wish, LESSONS.md § III.1). A
"blocked" entry names the machine-checkable fact that clears it: "blocked
until `POST /communities` exists", never "blocked on backend" (§ III.2).

## When the repo serves paying users

Do not repair a read or write path in place. Lock the live routes first: a
protected registry of every route a live client (app, web, dashboard) calls,
and a regression suite that replays them, judged against the base branch's
copy of the registry so a branch cannot loosen the tripwire it is judged by.
Then change by addition only:

- New tables, nullable columns, new routes. Nothing a live client calls is
  renamed, retyped or widened; for a changed endpoint, a spec proves the old
  request still gets a byte-for-byte identical answer. A removal is its own
  task, after two weeks with no calls.
- Money and limited-capacity paths: settle against the row's own amount, never
  the request's; take the last unit under a limit in a transaction that locks
  the counter row; a held unit expires; every write takes an idempotency key;
  the spec fires real parallel requests and a replayed call.
- Deploy the server first, then a read-only live check by you alone (a public
  GET or a page render, never a write or a payment), then the clients. The
  deploy's own test job runs in CI on the branch on every push, before merge.

(WAWU: 129 web routes frozen this way; the contract tests had passed two
simultaneous deletes that freed extra places, and a verifier found it.)

## Phase 3: Repair order, driven by user-visible harm

Rank `repair-order.md` worst-first by what a user hits, not by what's easy to
fix:

1. **A read path serving fixture data on a live screen**: the app is lying
   and looks fine. Highest priority; a user cannot tell this is broken by
   looking.
2. **A dead control**, or a **layout break at a real width on a money or
   sign-up path** (overflow, clipped button): the user notices at once and
   concludes the app is broken. A payment page 13 px wider than every phone
   was the one user-facing bug that went live. The repair for a dead control:
   cut it, unless its feature is built and only unwired, then wire it. Never
   add a placeholder handler ("coming soon" is still a do-nothing button) or
   a placeholder row for a screen not built. Cutting applies to that one
   control and is ledgered with the task that restores it (design-lock); a
   designed section, tab or screen is never cut to make a finding go away.
3. **An unreachable state**: a real branch (empty, error, a second KYC
   status, a pending vs. failed transaction) that no code path can currently
   enter.
4. **A cosmetic divergence from the design** (spacing, colour, copy tone):
   lowest priority; the app still works.

Before ranking a `fake_data` finding, apply LESSONS.md § V.1 and § V.2: is
there a writer anywhere on a real event path? If not, the fix is never "make
up a plausible number", it's delete the element or the claim, and file the
gap for the owner. A number with no writer and a promise nothing implements
(a hold, a limit, a settlement window the backend doesn't enforce) sit at the
*same* top tier as a fixture-serving read path, a wrong number is an error, a
promise nothing implements is a promise to a customer that nobody discovers
is empty until it's relied on.

Use the WAWU failure classes in `POST-MORTEM-wawu.md` to name what you're
looking at as you triage findings, "sold but not built" (class A), "written
by one role, read by another" (class B), "no exit from a state" (class C):
naming the class tells you what to check next (is there a writer? does the
state have both an entry and an exit?), not just what to fix.

## Phase 4: Prove the seam and the artifact

Repair is not done at "the gate is green." Two checks that nothing else in
this skill can substitute for:

- **The live gate.** Follow `verification-harness`'s `references/per-stack.md`
  for the concrete driver (Flutter: `flutter drive` against `web-server`,
  never `-d chrome`; Node: Playwright against a production build, never
  `next dev`). It must log in through the real UI and assert a value the mock
  adapter is structurally incapable of producing. If it cannot be run in this
  environment, record `seam-proof.md` as **NOT RUN, [reason]**, never
  silently omitted, an omitted row reads as a pass.
- **The release artifact.** Debug and profile proving something does not mean
  release does. At minimum, diff whatever declares runtime capabilities across
  build variants:

  ```bash
  for f in android/app/src/*/AndroidManifest.xml; do
    echo "== $f =="; grep -c 'android.permission.INTERNET' "$f"
  done
  ```

  Any variant missing a capability the others have is a defect on its own,
  independent of anything the live gate covers, this exact check is how a
  denied-every-socket release APK shipped twice past 29 tests and 188
  screenshots, because all of them ran in debug or on web. If a signed
  release artifact can be produced and installed here, install it and repeat
  one real-login smoke path against it specifically. If it can't, say so as a
  first-class result, not a gap that quietly reads as a pass.

## Cross-repo drift within a family

When mobile, API and dashboard serve the same resource, they drift. Detect it
at the seam: generate each client's types from the server's contract (the
server builds its contract file, each client's api script generates types
from it), so a mismatch fails the compile instead of waiting for a hand diff.
No contract yet: make one first from the repo's own backend booted locally
with stand-ins. Agents never call a production host.

A mismatch is never settled by quietly reshaping whichever side is easiest
that day. It is a recorded ruling: the owner's own words, who, when, what it
covers and what it does not (a phrase that reads two ways is asked, not
chosen), or the lead's default recorded "Default (lead), owner may override". Rulings live in one repo's `DECISIONS.md`; every other repo's
`CLAUDE.md` names it and says a ruling outranks a code comment, a README line
and any older note. The ruling is carried out as an additive change (see
"When the repo serves paying users"), never a rename of what a live client
calls.

## A complaint is not a specification

When the owner or a user says something is wrong, do not repair from the sentence. In this order, each written down:
(1) find the source of truth for that screen or rule (design reference, ruling, contract) and say whether the complaint is
a difference from it; (2) find the commit that made the difference (`git log -S`, `git log -- <file>`; deepen a shallow
clone first) and the task behind it; (3) name the check that should have caught it and why it did not; (4) sweep for the
same class across the app; (5) add or repair the check and show it red on today's head; (6) only then brief the repair,
against the source of truth. If the app has no pinned design reference, pin one first (`design-lock`): a repair with no
reference restores whatever the repairer imagines. A repair to a shared component is checked on every screen that renders
it. (Observed: "the home feed is a plain list" was repaired from that sentence on top of a layout that had replaced the
designed one three weeks before.)

## When to stop repairing

Some surfaces are cheaper to delete or rebuild than repair, a screen with no
writer anywhere behind it and no realistic path to one soon, a flow whose
composition is broken in more places than a day can fix, a fork so deep that
"add a prop" would touch every call site. Recognizing this is not a failure
of the repair pass; treating it as decidable by the repair pass unilaterally
is. Write the finding, what's broken, why repair doesn't fit in the
remaining time, what rebuild or deletion would cost instead, into
`stop-decisions.md` and hand it to the owner as a decision. Do not delete or
rebuild the surface on this skill's own authority; report and wait.

## Two things a repair agent reliably gets wrong

- **Reporting Phase 0/2 (gates green) as "fixed."** A green gate on a
  baselined repo means *no new damage*, not *the old damage is gone*, the
  baseline can still hold hundreds of entries. State the drain count
  explicitly every time: "N baselined, M drained this pass, N-M remaining."
- **Trusting the render/screenshot layer as proof the backend is real.**
  Every layer below the live gate runs against a mock by construction, and
  mock data looks real by eye. That is why a hardcoded chart shipped once.
  Phase 4 is the only phase that can see that class of defect.

## Repairing with agents

Run the fleet per build-orchestration's tiers; the tier is set when the task is cut and is the brief's first line.
- **T0 lean** (copy, records, baseline entries, config, test-only, generated files): one run, ~25 steps, affected tests and typecheck, no verifier agent (the lead reads the diff), no rounds.
- **T1 plain** (dead controls, fixture-serving reads, unwired UI and endpoints with no money or identity, removals, baseline-drain sweeps): one builder per bundle of 2 to 5 repairs of one area, ~90 steps (+30 per extra task); lean verifier ~35 (+10); pictures only for screens, one light/dark pair.
- **T2 money and identity** (money paths, auth, KYC, deletes, migrations on money tables, third parties, any change to a route paying users call): builder ~130 (+40); full verifier ~90 (+20) with the money attacks, every drawn state of a pay screen, a local stack. Never mix T0 upward.
- **Rounds**: blocker, high and medium get a round; low goes to the sweep list (the baseline drain). At most 2, then the lead rules (accept with a sweep row) or re-cuts; a fix of 30 lines or fewer closing named findings may be accepted on the lead's diff read. **Batches**: merge at 6 checked tasks or 6 hours, money first, one PR at a time.
- **The owner is asked in six cases only**: a money figure the sources do not give; a legal, licence or brand word; a key, account or live number only the owner holds; a destructive change to real money or data; ledger and provider disagreeing; changing a rule the owner made. Every other default is recorded "Default (lead), owner may override" and listed, never asked. The lead stops hand-editing boards, polling CI and reading full verifier reports.

Put these in every brief (25 lines or fewer from a template, no rule text or history; hand-backs: builder 10 lines, verifier 20).

COST RULES
- Model: set the cheaper model (sonnet) on every spawn; never leave it to inherit; never resume an agent on a dearer model. The dispatcher orchestrates and merges and writes no repair code.
- Output: every test, build and server command goes to a log; print only `tail -n 15`, ending in `EXIT n`; read failures with `grep -m 20`. Gate on that EXIT line, never on a background job's code.
- Idle: never sit idle on a local job; look again within 4 minutes (the cache lapses at 5 and the whole context is rewritten); wait with `timeout 230` loops.
- Tests: only the affected specs (files touched), plus typecheck and lint on changed files. The full suite runs in CI on every push; never wait on or poll it: push, hand back with head shas; the lead (or a no-model watcher script) reads the run once and sends the agent back only if red.
- Budget: the brief names the tier and step budget; at it, finish, push, hand back what remains.
- Machine: heavy agents are capped by the MACHINE BUDGET below. Each agent has its own worktree, DB prefix, ports and cache dir, and stops what it started by PID. Never stash, reset --hard, checkout -- ., clean, rebase, amend, force-push or pkill.

MACHINE BUDGET (the dispatcher writes the figures into every brief)
- Measure first: run `nproc`, `free -g` and `df -h` on the work and temp folders, and put the figures in every brief.
- Heavy agents (servers, suites, builds, exports): at most min(CPUs + 1, available GB / 2.5), rounded down, measured at the start (WMT example: 4 CPUs and 15 GB held 3 to 6; 9 caused out-of-memory kills). Text-only agents do not count.
- Start a heavy job only when `free -g` shows at least 5 GB available; otherwise look again within 4 minutes. "Memory cgroup out of memory", a jest worker SIGKILL or a silent server death is memory, not code: wait, then rerun.
- Check free disk before builds and exports; delete large outputs and stale worktrees when done. Run full suites in CI, not on the shared machine, wherever the repo allows.
- Housekeeping is the dispatcher's job, not only each agent's: after every merge, at least every few hours, and at once when free disk is under about 20% or 5 GB, or available memory under 5 GB. It is `df -h`, `free -g` and a process list; `git worktree remove` then `git worktree prune`, plus the scratch folders, for merged or abandoned tasks; deleting large leftovers (build outputs, videos, old logs); stopping orphan servers by PID once no running agent owns them.
- Never delete a folder a running agent uses, or evidence an open task still cites. While disk or memory is under the line, launch no new heavy agent.
- WMT example: 108 finished-task folders cleared, free disk 3.9 GB to 9.5 GB, 12 agents running.

VERIFY (a separate agent per T1 or T2 bundle; none for T0)
You verify {{bundle}} (tier {{tier}}). You built none of it and change no product code. Builder's claims, read as one list (test them, do not trust them): {{claims}}. Compare with {{base_ref}}: a failure also there is pre-existing; report it apart. Attack, do not re-run the builder's suite. T1 lean (~35 steps, +10 per extra task): the claims, the affected specs, every built state, one light/dark pair per screen. T2 full (~90, +20): also the money attacks (twice, double tap, wrong PIN, short balance, replay, reversal) on a local stack. Never wait on CI; the lead reads that run. Verdict `merge` or `fix`: blocker, high and medium get a round, low goes to the sweep list (the baseline drain); a re-check covers named finding ids only (~15 steps). Hand back in 20 lines or fewer: severities, not a report.

## References

- `references/triage.md`: the six scoring commands in full, per stack, and
  the script that folds them into one ranked `triage-table.md`.
- `references/adoption.md`: baselining an existing repo's findings without a
  big-bang cleanup: the exact accept/drain cycle, what a legal baseline entry
  looks like, and why "fix everything first" fails in practice, not just in
  principle.
- `references/LESSONS.md`: the incident record behind every law above; read by
  section.
- `references/POST-MORTEM-wawu.md`: the failure-class table (A-L) referenced in
  Phase 3.
- `../verification-harness/`: the gate harness, render harness, and live
  gate this skill installs and drives; read its `references/per-stack.md`
  before writing Phase 4's driver test.
- `../qa-audit/`: the independent, no-self-certification audit pass; reach
  for it inside Phase 3/4 when a full design-conformance sweep is warranted,
  run by someone who didn't just repair the screen.
