---
name: "design-lock"
description: Lock an app's screens to their design so no build, wiring or fix task can quietly remove, replace or restructure a designed screen. Pins the design reference (a commit, tag or rendered canvas) and installs gates with exit codes - every component a designed route renders is still rendered, each screen's outline still equals its design, a ledger is the only way to differ (the owner's exact words, or an "undrawn" part with a restoring task), and a branch's diff stays inside its brief. Also the drift audit for an app already built, and the steps for when the owner says a screen is wrong. Use it before wiring a mock-data frontend to a backend, before any redesign or sweep, at every merge of a UI change, and whenever someone says "this is not the design", "who changed my layout", "the home page looks different", "design drift", "compare the app with the design", "the builder messed up my layout", "lock the UI". It keeps screens; it does not build them.
---

# Design lock

Keep a built app equal to its design in **structure**: which sections a screen has, their
order, its navigation, tabs, controls and states. The tools here turn "do not change the
design" from a sentence into four checks that exit non-zero.

## Why this exists (read once; it explains every rule below)

A designed home screen (a social feed: tabs, story circles, one item per screen with an
action rail, cards, a desktop aside) ran on a browser stand-in, as a design build should.
Then came "wire every screen to the server". On that day the server had no feed reads.

- The wiring rules said: *a part the server cannot serve yet is not drawn* and *remove every
  stand-in in the same commit*. Followed literally, they said: delete the feed.
- The rules that protected the design said: *UI files untouched*, *never restructure*,
  *deleting a screen is never auto-decided*. They were sentences. Nothing ran them.
- The hygiene rules had gates (no fake data, no stand-ins, no dead controls). Every one of
  those gates goes green when designed UI is deleted. So deletion was the cheapest way to pass.
- The lead's brief described the screen in one wrong sentence and listed the UI files as the
  builder's to edit. No brief named the design.
- The verifier compared the branch with the previous head and with the builder's claims.
  Nobody opened the design. Nothing recorded "this part was not drawn", so nobody owned
  bringing it back. Progress was reported as "screens wired: 89 of 89".
- Three weeks later the owner said the home screen was a plain list. It was "fixed" from that
  sentence, on top of the wrong layout. Two full audits passed it. The design commit was not
  pinned anywhere and the clone was shallow, so the design was not even reachable.

The builder broke no rule. The rules, the brief and the gates together asked for it. The
lesson is one line: **a rule with no exit code loses to a rule with one, and a gate that
passes on deletion needs a gate that fails on deletion.** This skill is that second gate.

## The laws

1. **The design reference is pinned in the repo before anything is built on it.** A commit or
   tag of the designed app, or a rendered canvas. "The design" means that reference, to every
   agent, in every brief. No pin, no wiring, no redesign, no sweep.
2. **Structure follows the reference.** No task removes, replaces, reorders or simplifies a
   designed part. Data, copy fixes and bug fixes change what a part shows, not whether it exists.
3. **The ledger is the only way to differ**, and only the lead writes it. Two kinds of entry:
   `owner-change` (the owner's exact words and the date) and `undrawn` (a part that cannot be
   shown yet: the reason, the task that restores it, a command that proves the blocker is gone).
   A builder's reason in a hand-back is a claim, never an entry.
4. **A missing backend is built, not designed around.** When the server cannot feed a designed
   part, the part stays (in its designed empty or loading state) and the missing read becomes
   a backend task, or the task halts. Redrawing the screen around what the server has today is
   the failure this skill exists for.
5. **A brief points at the design; it never describes it.** Every brief that touches a screen
   names the reference and the screen's files or artboard ids. The lead's sentence about a
   screen is not the screen.
6. **Verify three ways: design, base, branch.** A verifier that compares only with the base
   certifies that nothing changed since the last mistake.
7. **Undrawn is a debt with a number.** The count of `undrawn` entries is on the owner's page
   until it is zero. "Wired N of N" is never reported without it.
8. **Every gate here fails on what it cannot see.** A route it cannot load, a file it cannot
   read, a screen behind sign-in with no session: FAIL, never skip.

## What gets installed

```
.pipeline-ui/
├── design-ref.json        # the pin: {"kind":"commit","ref":"<sha>","pinned":"<date>","by":"lead","note":"..."}
├── design-lock.json       # routes, viewports, themes, how to sign in for the browser gate
├── design-changes.json    # the ledger
└── design-baseline/       # outlines + pictures of the design, captured once (browser gate)
scripts/design-lock/       # the five tools, copied from this skill's scripts/
```

| tool | what it answers | needs |
|---|---|---|
| `route_components.py` | Does each route still render every component its design rendered (followed through component and barrel files; `--through-lib` follows data files too)? Was a designed route removed? | git only; seconds |
| `capture_structure.mjs` | What is each screen's outline (blocks, order, scrollers, sticky parts) and picture? | Playwright, the app running |
| `compare_structure.py` | Does the head's outline equal the design's? Writes a side-by-side board | the two captures |
| `check_ledger.py` | Is the ledger valid? Is any `undrawn` entry stale (its blocker gone)? How many stand? | nothing |
| `scope_fence.py` | Did this branch's diff stay inside the files its brief allowed? Did it delete inside a no-delete area? | git only |

Run any tool with `--help`. Each prints a short table and a last line `RESULT ok|fail ...`,
exits 0 clean, 1 with findings, 2 on broken input. Examples of both config files are in `assets/`.

## Phase 0: pin (once, before any build, wiring or redesign)

1. **Find the reference.** In order: the owner names it; a design canvas or handoff bundle
   (render it: `verification-harness`'s `render_design.py`, or `design-canvas-port`); the last
   commit of the design build, before screens were wired (`git log` on the screens' files:
   look for the commit before the first "wire" or "connect" commit). If two candidates
   disagree, ask the owner; do not pick.
2. **Make it reachable.** `git fetch --unshallow` if the clone is shallow. Tag it
   (`design-ref-<date>`) where tags may be pushed.
3. **Write `design-ref.json`** and commit it. Put the reference in the handover or pointer
   file the next session loads, and in the shared rules every agent reads.
4. **Seed the ledger** with what the owner has already changed in words since that reference
   (go through the rulings file; quote each). Do not seed it with what builders changed.
5. **Capture the baseline.** Static: nothing to store, the tool reads the reference from git.
   Browser: build the reference in a detached worktree, run `capture_structure.mjs` into
   `design-baseline/`, commit the outlines (pictures too if the repo can carry them).
6. **Run all gates on the current head.** On a new project they pass. On a project already
   built, expect failures: that list is the drift audit (below), not noise to baseline away.
   (Measured on the build this skill came from: the static gate took 7 seconds over 90 routes and
   failed 23, the deleted home feed first among them; nobody had run anything like it in three weeks.)

## Phase 1: gate every change

Wire these into the merge check and CI, each as its own step that always runs:

```bash
python3 scripts/design-lock/check_ledger.py --ledger .pipeline-ui/design-changes.json --repo .
python3 scripts/design-lock/route_components.py --repo . --ref "$(jq -r .ref .pipeline-ui/design-ref.json)" \
        --ledger .pipeline-ui/design-changes.json
# where the app can be booted (merge check, nightly, or CI with a seeded stack):
node scripts/design-lock/capture_structure.mjs --config .pipeline-ui/design-lock.json --out build/structure-head
python3 scripts/design-lock/compare_structure.py --design .pipeline-ui/design-baseline --head build/structure-head \
        --ledger .pipeline-ui/design-changes.json --board build/design-board.html
```

And per task branch, by the lead or the verifier, before a verdict:

```bash
python3 scripts/design-lock/scope_fence.py --repo . --base <base> --head <branch> --brief <the task's brief>
```

A brief carries its fence as lines the tool reads, so the fence the builder was given is the
fence that is checked:

```
FENCE allow: lib/**, scripts/**
FENCE deny: components/**, app/**/*.tsx, styles/**
FENCE no-delete: components/**, app/**
```

A wiring task's fence never allows UI files. A UI task's fence always has `no-delete` on the
screens' folders; a deletion there needs a ledger entry first.

## The ledger

```json
{ "entries": [
  { "id": "L-001", "route": "/app", "part": "Aside", "kind": "owner-change",
    "owner_words": "remove the right-hand column on the home page, keep everything else", "date": "2026-12-01" },
  { "id": "L-002", "route": "/app", "part": "FollowingTab", "kind": "undrawn",
    "reason": "no read lists wishes by followed creators", "restoring_task": "API-212 + W3b",
    "unblock_check": "grep -q 'showing/following' .pipeline/registry.json" }
] }
```

- `part` matches a component file, a block label or a class token the gates report.
- `owner-change` needs the owner's own words. A paraphrase by the lead is not the owner's words.
  If the words are ambiguous about what else may change, ask; the entry covers only what they name.
- `undrawn` is a promise with a test. When `unblock_check` exits 0 the entry is stale and the
  gate fails with "can be drawn now: restore it". An entry with no restoring task in the plan
  is rejected at review.
- Entries are added by the lead in their own commit. A builder who needs one halts and asks.

## Briefs (add these lines; `references/briefs.md` has the full blocks)

- Builder, any screen task: `Design source, open it first: <ref> : <paths or artboard ids>. Structure, order, controls and states come from there, not from this brief. You remove, replace or reorder no designed part. If a part cannot be built or fed by the server, HALT and name it.`
- Builder, wiring task: also `You change where the data comes from, never what the screen is. A stand-in is removed by making the seam read the server, never by removing the part it fed.`
- Verifier: `Compare three ways: design <ref>, base, branch. Run the fence check and the structure compare. Open design and branch side by side at the narrowest width, in each account kind the design draws. List every part the design draws that the branch does not: each is a blocker unless the ledger names it.`

## Drift audit (an app that was built before the lock existed)

1. Pin the reference (Phase 0). Run `route_components.py` against the head: every FAIL route is
   a candidate. This takes seconds and finds deleted and orphaned components.
2. Build the reference and the head side by side; capture both; run `compare_structure.py`.
   Read the board: it shows design and head next to each other with the findings.
3. For each finding decide, with evidence, one of: **owner-change** (find the owner's words in
   the rulings; add the ledger entry), **regression** (find the commit with `git log -S` or
   `git log -- <file>`; cut a rebuild task that names the design files), **undrawn** (ledger
   entry with its restoring task). "Probably intended" is not one of the three.
4. Rank regressions by how much of the screen changed and how many people open it. Show the
   owner the board, not a report.
5. Rebuild tasks restore the designed structure **and keep what was correctly added since**
   (real data, later owner changes): the brief lists both.

## When the owner says a screen is wrong

Do not fix it from the sentence. In this order, and write each down:
1. Open the design reference for that screen. Is the owner describing a difference from it?
2. Find the commit that made the difference, and the task and brief behind it.
3. Name the check that should have caught it and why it did not (or that none existed).
4. Sweep for the same class: run the drift audit on every screen, not only the one named.
5. Add or repair the check, and show it fails on today's head.
6. Only then brief the fix, against the design files.

## Limits (say these in reports; do not imply more)

- The static gate sees files, not pixels: a component rewritten in place passes it. It reads imports by pattern, so a
  component chosen at run time from a registry or a built string is invisible to it; such screens rely on the browser gate. The browser
  gate sees outlines, not polish: colour, spacing and type are `frontend-surface-build`'s
  measurements and a person's eyes on the board.
- A commit-based reference contains its own mistakes; the owner's later words outrank it, which
  is what `owner-change` entries are for.
- The browser gate needs every screen reachable (seeded data, a signed-in session). A screen it
  cannot reach is a FAIL, so budget the seeding; do not delete the route from the config.
- These gates keep a design. They do not judge whether a new design is good.

## References

- `references/briefs.md`: the builder, wiring, verifier and drift-audit brief blocks.
- `assets/`: example `design-lock.json` and `design-changes.json`, with a short README.
- `scripts/`: the five tools.
