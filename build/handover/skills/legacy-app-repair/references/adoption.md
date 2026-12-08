# Adoption: baselining an existing repo without a big-bang cleanup

## Why "fix everything first" fails

It sounds more honest, "don't call it green until it actually is." In
practice it never lands. The repo that produced this skill had 31 items a
pipeline had already reported *done* over, across four waves, each wave
believing it had picked up where the last left off. Nobody ever got to zero.
Meanwhile every day spent trying was a day with **no enforcement at all**,
new stubs, new fixtures, new dead controls could still land, because the gate
that would have caught them wasn't wired into CI yet pending some future
"clean" baseline that was always one more wave away.

Baselining first inverts that: the ratchet is live from the first commit,
whether the baseline has 3 entries or 300. The debt doesn't shrink any
faster, but it stops growing immediately, which is the only property that
actually matters for a repo you're about to leave and come back to.

## The exact cycle

Invoke `verification-harness` to install the harness if it isn't already
(Phase 0 of the parent skill does this). Then, in the target repo:

```bash
# 1. See the raw, unbaselined number FIRST: this is the opening damage
#    figure and it must be recorded before step 2 makes it disappear from
#    the default run's output.
python3 scripts/gates/run.py --json > .legacy-repair/opening-damage.json
python3 scripts/gates/run.py

# 2. Snapshot every current finding as an accepted baseline entry.
python3 scripts/gates/run.py --accept

# 3. Confirm the gate is now clean against the baseline.
python3 scripts/gates/run.py    # should exit 0

# 4. Wire enforcement in immediately: before any repair work, not after.
mkdir -p .github/workflows
cp /workspace/.claude/skills/verification-harness/assets/ci/gates.yml .github/workflows/gates.yml   # adjust the skills root if yours differs
git add scripts/gates .github/workflows/gates.yml
git commit -m "Adopt gate harness; baseline N existing findings"
```

Every entry `--accept` writes looks like this and is illegal to commit as-is:

```json
"a1b2c3d4e5f6...": {
  "gate": "fake_data",
  "where": "lib/screens/portfolio/chart.dart:41",
  "message": "production code references DemoChartData",
  "evidence": "final data = DemoChartData.forTicker(symbol);",
  "owner": "UNSET -- put a name here",
  "reason": "UNSET -- say why this is acceptable, or delete this entry and fix it"
}
```

`check_baseline.py` fails CI on any entry whose `owner` is a placeholder
(`UNSET`, `TODO`, `TBD`, `N/A`, `?`, `-`, or under 2 characters) or whose
`reason` is a placeholder or under 15 characters. There are exactly two legal
resolutions per entry:

1. **Fill in a real owner and a real reason**: "excel, ticket ONYX-142:
   real ticker feed lands in a separate pass, tracked" is legal; "will fix
   later" is not (it's under 15 characters *and* it's the exact deferral
   phrasing the `deferrals` gate exists to catch elsewhere, don't let it back
   in through the baseline's own reason field).
2. **Delete the entry and fix the finding right there**, if it's cheap enough
   that baselining it would just be procrastination with paperwork.

## Ownership rules for what you baseline or defer (LESSONS.md § III)

- **Every accepted entry, and every repair ruling made while draining the
  baseline, names its executing pass at the moment it's recorded.** A
  baseline entry or a ruling with no named owner is a wish, not a plan, this
  is the same failure that let a router change sit half-landed for four
  waves because no pass owned it.
- **A "blocked" reason names the fact that clears it, phrased so a machine
  could check it.** `"reason": "blocked on backend"` is not acceptable,
  nobody, including a future you, can tell when it stops being true.
  `"reason": "blocked until POST /communities exists"` is, grep the API for
  that route and the blocker either holds or it doesn't.
- **Adding a fix owes removing what it replaces, same commit.** If draining a
  `fake_data` entry means wiring a real repository call, delete the fixture
  import in the same commit that adds the wire, a lingering unused import is
  how "replace polling with push" ships with the polling still running
  alongside it.

## Draining the baseline

Pick a fixed number per pass (small and consistent beats "whenever there's
time", "whenever there's time" is how a baseline calcifies into a second,
permanent set of rules nobody enforces). For each entry drained:

```bash
# find who actually wrote the offending line, for context (not necessarily
# who owns fixing it now)
git blame -L <line>,<line> -- <path>

# fix the code, then confirm the specific finding is gone
python3 scripts/gates/run.py --gate <gate-name>

# remove the now-stale entry from baseline.json by hand, then confirm the
# full run is still clean
python3 scripts/gates/run.py
```

Commit the code fix and the baseline shrink together. A diff that touches
`baseline.json` without touching the code it references (or vice versa) is a
signal something was baselined without being fixed, or fixed without the
baseline being told, either way, the repair pass and the ledger have drifted
apart, and that drift is exactly what a per-line owner/reason pair exists to
make visible.

## What NOT to do

- Do not run `--accept` more than once expecting it to re-snapshot, it only
  fills in entries that don't already exist; a finding that changed shape
  slightly gets a new key and shows up as "new" (correctly, that's the
  ratchet working, not a bug to work around).
- Do not hand-edit `gates.config.json` to exclude a path instead of
  baselining the findings in it. Excluding a path silences everything in it
  forever, including future new violations; baselining accepts today's
  findings by name and still catches tomorrow's.
- Do not baseline a finding from `pipeline_open_items` (an open `stubs.json`
  entry, an unresolved `ui-align-tasks.json` row, a non-empty
  `conflicts.json`) without reading what it actually says first, these were
  already called HALT CONDITIONS in prose once, and baselining one without
  reading it is the exact failure this whole layer exists to stop.
