# Brief blocks for design-lock

Paste the block that fits into the task's brief (build-orchestration's templates have a slot for it). Fill every `{{...}}`.
The FENCE lines are read by `scope_fence.py --brief`, so the fence the builder was given is the fence that is checked.

## Any task that touches a screen (builder)

```
Design source, open it before you write: {{design ref}} : {{file paths or artboard ids, per screen}}
  (see it: git show {{ref}}:<path>, or the design build at {{url or worktree}}).
Structure, order, navigation, controls and states come from there, not from this brief's wording.
You remove, replace or reorder no designed part. If one cannot be built, or the server cannot feed it, HALT and name the part
and what is missing. Do not hide it, shrink it or draw something simpler. Only the lead writes the ledger.
FENCE allow: {{globs}}
FENCE no-delete: {{the screens' folders}}
Hand-back must list: every designed part of each screen you touched and where it now renders (file:line).
```

## A wiring task (data source swap)

```
You change where this screen's data comes from, never what the screen is.
A stand-in or fixture is removed by making the seam read the server; never by removing the part it fed.
The registry has no read for a designed part? HALT with the part and the read it needs. That is a backend task, not your call.
FENCE allow: {{data-layer globs, e.g. lib/**}}
FENCE deny: {{UI globs, e.g. components/**, app/**/*.tsx, styles/**}}
```

## Verifier (any T1 or T2 screen task)

```
Compare THREE ways: design {{ref}} ({{paths}}), base {{base}}, branch {{branch}}.
1. scope_fence.py --base {{base}} --head {{branch}} --brief {{brief}}: any file outside the fence is a blocker.
2. route_components.py --ref {{ref}} --head {{branch}}: a dropped designed component is a blocker unless ledgered.
3. Build the design reference and the branch; capture_structure + compare_structure on the routes touched; read the board.
4. With your own eyes: design and branch side by side at the narrowest width, light and dark, in each account kind the design
   draws, every tab and state. List each part the design draws that the branch does not.
A builder's reason for a missing part is a claim; the ledger is the only excuse. "Same as base" does not excuse a difference
from the design: report it as its own finding.
```

## Drift audit (read-only, an app built before the lock)

```
You audit, you change no product code. Design reference {{ref}}; head {{head}}.
1. route_components.py --ref {{ref}} --head {{head}}: list every FAIL route with its dropped components.
2. Build both in detached worktrees ({{ports}}); seed the head so every screen has data; sign in as each account kind.
3. capture_structure on both, compare_structure with the ledger; save the board and pictures to {{folder}}.
4. For each finding: the commit that made it (git log -S / git log -- file), and one of: owner-change (quote the ruling),
   regression, undrawn. No "probably intended".
Report: one row per screen: route, what the design has, what the head has, commit, class, size (how much of the screen),
picture pair. Rank by size and by how many people open the screen. Structure only; do not report colour or spacing.
```
