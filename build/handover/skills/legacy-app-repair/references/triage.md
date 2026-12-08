# Triage: scoring a family of repos, cheaply

Run Phase 0 (install `verification-harness`, run the gates once unbaselined)
for every repo in the family first, it's the same ~5 minutes per repo and
every score below reads from its output. Then run the six commands per repo.
Adjust the file globs to the stack; two variants (Flutter, Node/TS) are given
inline, the pattern generalises.

Set once per repo:

```bash
REPO=/workspace/projects/<repo-name>
OUT=/workspace/.claude/skills/legacy-app-repair/.legacy-repair   # or wherever you're collecting family output
mkdir -p "$OUT/triage"
cd "$REPO"
```

## 1. Gate findings per KLOC

```bash
python3 scripts/gates/run.py --json > /tmp/gates.json
FINDINGS=$(jq '(.failures | length) + (.warnings | length)' /tmp/gates.json)

# Flutter:
LOC=$(git ls-files '*.dart' | grep -v -E '\.(g|freezed|mocks)\.dart$' | xargs cat | wc -l)
# Node/TS:
# LOC=$(git ls-files '*.ts' '*.tsx' '*.js' '*.jsx' | grep -v -E '(^|/)(dist|build|\.next)/' | xargs cat | wc -l)

KLOC=$(echo "scale=3; $LOC / 1000" | bc)
FINDINGS_PER_KLOC=$(echo "scale=3; $FINDINGS / $KLOC" | bc)
echo "gate_findings=$FINDINGS  kloc=$KLOC  findings_per_kloc=$FINDINGS_PER_KLOC"
```

## 2. Fraction of interactive controls with an empty/null handler

`dead_controls` findings are the numerator. The denominator is every
call-site that *could* have had a handler, grep the control-binding
keywords the framework uses.

```bash
DEAD=$(jq '[(.failures + .warnings)[] | select(.gate=="dead_controls")] | length' /tmp/gates.json)

# Flutter:
TOTAL=$(rg -c 'onPressed:|onTap:|onChanged:|onSubmitted:|onLongPress:' --type dart lib \
  | awk -F: '{s+=$2} END{print s+0}')
# Node/TS (React/Next):
# TOTAL=$(rg -c 'onClick=|onSubmit=|onChange=|onPress=' --type ts --type tsx src \
#   | awk -F: '{s+=$2} END{print s+0}')

echo "dead_controls=$DEAD  total_controls=$TOTAL  dead_fraction=$(echo "scale=3; $DEAD / ($TOTAL+0.001)" | bc)"
```

## 3. Fraction of read paths reaching a fixture

`fake_data` findings are the numerator. The denominator is every data-access
call-site in the app layer (not the data layer itself, a repository file
legitimately mentions its own fixture in tests; this counts *callers*).

```bash
FAKE=$(jq '[(.failures + .warnings)[] | select(.gate=="fake_data")] | length' /tmp/gates.json)

# Flutter:
READS=$(rg -c 'Repository\(\)\.|repository\.|ref\.watch\(|ref\.read\(' --type dart lib/screens lib/widgets 2>/dev/null \
  | awk -F: '{s+=$2} END{print s+0}')
# Node/TS:
# READS=$(rg -c 'useQuery\(|useSWR\(|fetch\(|axios\.' --type ts --type tsx src/app src/components 2>/dev/null \
#   | awk -F: '{s+=$2} END{print s+0}')

echo "fake_data=$FAKE  total_reads=$READS  fixture_fraction=$(echo "scale=3; $FAKE / ($READS+0.001)" | bc)"
```

## 4. Routes with no test and no render coverage

Compare the router's own route list against what the test/render harness
actually names. A route present in the first set and absent from the second
has never been rendered by anything in the repo.

```bash
# Flutter (GoRouter):
rg -o "path:\s*'[^']+'" lib/router --no-filename | sed -E "s/.*'(.*)'.*/\1/" | sort -u > /tmp/routes.txt
rg -o "'[a-zA-Z0-9_/-]+'" test/route_walk_test.dart test/shots*.dart 2>/dev/null \
  | sed -E "s/.*'(.*)'.*/\1/" | sort -u > /tmp/tested.txt

# Node/Next (App Router):
# find src/app -name 'page.tsx' | sed -E 's#src/app(.*)/page\.tsx#\1#' | sort -u > /tmp/routes.txt
# rg -o "'/[a-zA-Z0-9_/-]*'" e2e --no-filename 2>/dev/null | sed -E "s/'(.*)'/\1/" | sort -u > /tmp/tested.txt

UNTESTED=$(comm -23 /tmp/routes.txt /tmp/tested.txt | wc -l)
TOTAL_ROUTES=$(wc -l < /tmp/routes.txt)
echo "routes=$TOTAL_ROUTES  untested_routes=$UNTESTED"
```

This is a floor, not a ceiling, it cannot see modal sheets, dialogs, or
tab-only surfaces (see `verification-harness/references/per-stack.md`'s blind
spot note). A repo that scores well here can still be hiding an entire
unrendered flow behind a `showModalBottomSheet`. Note that explicitly in
`triage/<repo>.json` rather than letting a good route-coverage number imply
more than it proves.

## 5. Release build ever verified on a device

```bash
# Has the live-gate workflow ever run and passed?
gh run list --repo "<org>/<repo>" --workflow=live-gate.yml --limit 20 \
  --json conclusion,createdAt 2>/dev/null | jq '[.[] | select(.conclusion=="success")] | length'
# 0, or the command errors (workflow doesn't exist) => NEVER VERIFIED.

# Independent of CI history, check the artifact itself for the exact class of
# bug that slipped past 29 tests and 188 screenshots in this project's own
# history: a capability declared only in non-release manifests:
for f in android/app/src/*/AndroidManifest.xml; do
  echo "$f: $(grep -c 'android.permission.INTERNET' "$f")"
done
```

Any `0` next to a `release`, `main`, or `prod` flavour in that last loop is a
standalone finding, independent of the CI-history check, record both.

## 6. Time since a commit that changed behaviour, not config

```bash
git log --oneline -20 \
  -- . \
  ':!*.md' ':!*.json' ':!*.yml' ':!*.yaml' ':!*.lock' ':!pubspec.lock' ':!package-lock.json' \
  | head -1
git log -1 --format='%ar' \
  -- . ':!*.md' ':!*.json' ':!*.yml' ':!*.yaml' ':!*.lock' ':!pubspec.lock' ':!package-lock.json'
```

This is an approximation (a behaviour change can still touch a `.json` asset,
a config change can touch a `.dart`/`.ts` file), read the top few commits'
diffs if the answer matters, don't trust the filter blindly for a borderline
case.

## Folding it into one ranked table

Write each repo's six numbers to `triage/<repo>.json`:

```json
{
  "repo": "OweMe-Mobile",
  "findings_per_kloc": 4.2,
  "dead_fraction": 0.31,
  "fixture_fraction": 0.18,
  "untested_routes": 9,
  "release_verified": false,
  "last_behaviour_commit": "2026-05-11"
}
```

Then rank, worst first, with a plain composite (equal-weighted normalised
rank sum is enough for a same-day decision; don't over-engineer the scoring):

```bash
python3 - "$OUT"/triage/*.json <<'PY'
import json, sys
rows = [json.load(open(p)) for p in sys.argv[1:]]
keys = ["findings_per_kloc", "dead_fraction", "fixture_fraction", "untested_routes"]
for k in keys:
    vals = sorted(r[k] for r in rows)
    for r in rows:
        r[f"_rank_{k}"] = vals.index(r[k])
for r in rows:
    r["_score"] = sum(r[f"_rank_{k}"] for k in keys) - (0 if r["release_verified"] else 2)
rows.sort(key=lambda r: -r["_score"])
print("| repo | findings/KLOC | dead% | fixture% | untested routes | release verified | last behaviour commit |")
print("|---|---|---|---|---|---|---|")
for r in rows:
    print(f"| {r['repo']} | {r['findings_per_kloc']:.2f} | {r['dead_fraction']*100:.0f}% | "
          f"{r['fixture_fraction']*100:.0f}% | {r['untested_routes']} | "
          f"{'yes' if r['release_verified'] else 'NEVER'} | {r['last_behaviour_commit']} |")
PY
```

Pipe that into `.legacy-repair/triage-table.md`. The top row is where the day
goes, not because it's the worst-looking repo by eye, but because six cheap,
comparable numbers say so.

## For the owner: one visual page

The owner does not read tables. Render the same rows as one page: a bar per
repo for each of the six numbers (worst first), then, in `repair-order.md`, a
board with one column per harm class (fake data, dead control or broken layout
on a money path, unreachable state, cosmetic), and "N baselined, M drained, N-M
left" as a single bar. Short labels, no paragraphs. If the owner has a brand
design system, use it; otherwise plain tokens, dark first with a light theme.
