---
name: "design-change-adoption"
description: Adopt a new design canvas into an existing, shipped application, where the design is authoritative for the UI and the backend/app changes to fit it (by addition only on a live system), not the reverse. Use whenever the user wants to redesign a shipped app from a new canvas, Figma export or mockup set, reconcile a new design against an old one across many screens, run a wholesale UI rewrite with a wave of scoped agents, or adopt a design system change at scale. Trigger on phrases like "adopt this new design", "redesign the app to match this canvas", "the backend was built to fit the old screens, now flip that", "wave the screens against the new mockups", "56 new artboards against our 86 screens". Do NOT use this for a from-scratch build with no existing shipped app (see contract-driven-backend / frontend-surface-build) and do NOT let an agent decide on its own authority that the design is wrong, that an undesigned screen should be kept or cut, or that a canvas-drawn fee/rate/legal figure is correct.
---

# Design Change Adoption

Bring an existing, shipped application into line with a new design canvas,
where the canvas is the boss and the running system is the thing that yields.

This is the *inverse* default from almost every other engineering task. The
correct instinct in a shipped codebase is normally "don't break the working
thing," and applying that instinct here is exactly how this goes wrong: a
screen quietly gets reshaped to fit whatever the API currently returns,
instead of the API being told to catch up. That happened once already,
*"the AI stuck screens to how the backend is architected, which was not
meant to be, the backend was meant to change to fit the UI."* Nothing in the
input said which side yields, so the model applied its correct default to the
one case where the opposite was wanted. This skill exists to say it before any
screen work starts, and to keep it from evaporating over the following forty
agents.

**On a live system with paying users the backend yields by addition only:**
new tables, nullable columns, new routes. Nothing a live client calls is
renamed, retyped or widened; a removal is its own task, after two weeks with
no calls. Surfaces not yet adopted (a web app, a dashboard) keep working as
built until the owner says they follow.

## Read first

- `references/LESSONS.md`: especially **§ III, work
  nobody owns** (the four-incident table this skill's queue structure is built
  from) and **§ V, truth in the product** (fabricated figures, claims nothing
  implements, the artboard-depicts-one-moment problem).
- `assets/templates/DECISIONS.md`: fill this in first, before any screen
  work. It is the authority declaration.
- `assets/templates/SHARED-CHANGES.md`: the four queues.
- `assets/templates/SCREEN-AGENT-BRIEF.md`: the shared per-agent rules (about 45
  lines; agents get this plus an extract of DECISIONS.md, never the whole file).
- `assets/templates/VERIFIER-BRIEF.md`: the per-bundle verifier (lean T1, full T2).
- `references/queues.md`: the incident-level detail behind the four queues,
  read this before you tell the coordinator "just track it in a todo list."

## Sibling skills this one depends on

A redesign is the largest possible surface for the failures the other skills
police, so do not reimplement their machinery here:

- **`verification-harness`**: install it in the target repo **before wave 1**
  and run it at every wave boundary. A redesign touching dozens of screens is
  exactly when a model deep in its context starts leaving stubs, forking a
  widget rather than adding a prop, and pasting raw hexes past the token layer.
  Prose in a screen brief will not stop that; an exit code will. Check the
  `files scanned:` count on the first run, globs that miss the screen
  directory produce a clean report over an unexamined codebase.
- **`verification-harness` also owns the design renderer.** It installs
  `scripts/design/render_design.py`, which renders `.dc.html` artboards to real
  PNGs so a built screen can be compared picture against picture. This skill
  does NOT ship its own renderer; an earlier version did, and the two drifted.
  Run `python3 scripts/design/render_design.py --list` first, if it finds zero
  artboards, or exits non-zero, no screen in that wave may be reported as
  matching the design.
- **`qa-audit`**: the final conformance sweep, not the only independent check
  (every T1 and T2 bundle has its own verifier, step 9). It must be run by agents
  that built none of the screens. The wave agents' own "matches the artboard,
  element by element" claims are not evidence; in the project this skill comes
  from there were 188 such claims and the owner still found ten defects in an
  hour.

Neither is optional, and neither belongs to a wave. Both are named passes with
named owners, see law 6.

## Core laws (never violate these)

1. **The authority declaration comes first, and it is written down, not
   assumed.** Before any screen is touched, `DECISIONS.md` states plainly: the
   canvas is authoritative for the UI; a shortfall between what the canvas
   needs and what the backend serves is a written change request, never a
   quietly reshaped screen (and the part of the screen it backs is not drawn
   until that request's task is built: one element, in the ledger with its restoring task, never a section, tab, list or layout, which stay drawn in their designed empty state); an agent that believes the design is wrong halts
   and says so rather than exercising judgement on its own authority.
2. **The canvas is authoritative for design, not for fact.** Structure,
   layout, copy tone, flow, and interaction: the canvas wins. Money amounts,
   fees, rates, legal document sets, statutory text, third-party branding: the
   canvas is a drawing, not a source, and where it disagrees with the running
   system the pipeline **halts and asks**, it adopts neither side silently. A
   canvas that draws a fee roughly a quarter of what the licensed system
   actually charges is not a design decision to honor; it's an unverified
   number on a money path.
3. **The canvas is committed into the repo**, not paraphrased into a separate
   spec document. A hand-transcribed spec silently goes stale the moment the
   canvas is revised, one real project's canvas grew from 66 to 97 screens
   and the spec never noticed. A committed canvas plus a hash-based inventory
   (`assets/scripts/canvas_inventory.py`) cannot go stale, because "unchanged"
   becomes a provable claim instead of an assumed one.
4. **Coverage runs in both directions, and both are the whole risk.** Enumerate
   app→canvas (which shipped screens have no matching artboard) *and*
   canvas→app (which artboards have no built screen). Run
   `assets/scripts/coverage.py` for the first direction and
   `assets/scripts/canvas_diff.py` for a diff against a prior canvas if one
   exists. The second direction is the one that gets skipped, and it is where
   whole unbuilt screens and designed state variants hide, a real coverage
   run found six unbuilt screens and every state variant sitting in the
   direction nobody thought to check.
5. **Absence from the canvas is never evidence of removal.** A feature that
   existed in the app (or a prior canvas) and doesn't appear in the new one by
   name is a ruling, not a deletion. Never let an agent infer keep, restyle, or
   cut: four real features went missing-by-name in one redesign and every one
   needed a ruling (the lead's default is keep as built; the owner's if it is
   one of the six owner cases below); guessed wrong in either direction, it
   either deletes a live feature or strands a screen on a dead design system.
6. **Every ruling names its executing pass at the moment it is made.** This is
   the highest-yield law in the skill. A ruling that says what to do but not
   who does it and when is a wish, see `references/queues.md` for the four
   real incidents where a correct, recorded decision simply never happened
   because no pass owned it. Name one of: a specific screen wave, the
   **removals pass**, the **flow pass** (anything touching the route graph),
   or the serial **shared-change pass**. Waves build; nothing else does unless
   a pass explicitly owns it.
7. **A blocked ruling names the fact that unblocks it**, phrased so it can be
   checked mechanically, "blocked until the signup endpoint accepts a phone
   field," never "blocked on backend." The latter is a dead end: nothing
   re-checks it once the blocker clears, and the fourth "work nobody owns"
   incident was found by a user, not the pipeline, for exactly this reason.
8. **Stale design references in code are actively dangerous, not just
   unhelpful.** A canvas gets renumbered. A code comment citing an old
   artboard id survives the renumbering and now points, with full confidence,
   at an unrelated screen, four screens in one real project were built wrong
   from exactly this. Artboard ids come from the ruling sheet only, **never**
   from a code comment; a screen agent that finds one in its own file treats
   it as wrong until re-verified against the current canvas.
9. **The screen-agent contract is a fence with a release valve, not just a
   fence.** Forbidding a shared-file edit without offering a legal alternative
   produces forks, the fastest, worst outcome, because a forked local copy
   compiles, passes review, and silently becomes a second truth that drifts
   from the first. The valve is the shared-change queue (law 6), drained by a
   serial pass between waves. Adapt `assets/templates/SCREEN-AGENT-BRIEF.md`
   rather than inventing a new contract per project.
10. **Waves are file-disjoint; shared files are frozen during a wave; every
    agent pushes its own branch.** Concurrent agents get scopes that provably
    don't overlap on the files they write. Anything shared (widgets/components,
    data models, theme tokens, router) is off-limits to every screen agent for
    the duration of the wave; requests queue instead (law 9). Each agent works
    in its own detached worktree and pushes its own branch; the lead merges by
    batch PR (a comment with the gate comparison) and watches the deploy to
    success, so a destructive git command from one agent cannot reach another's
    work. Agents that render or export are capped by the machine budget in
    step 9; the rest queue, and heavy suites run in CI.
11. **A prior product decision and the new design can conflict, and the
    written ruling wins, silently resolving it either way is the failure.**
    When a canvas contradicts something the product owner explicitly decided
    before (a retained feature, a compliance requirement, a prior UX call),
    that is not the screen agent's call to make by finding the more recent
    document persuasive. Record the conflict in `DECISIONS.md` as its own
    ruling, get an explicit answer, and only then build, even if the answer
    is "the design wins here too." The record is what matters, not the
    outcome.
12. **Verification is a rendered screen with a server-only value on it, walked
    through the real flow, not a green test suite.** This skill inherits
    LESSONS.md's verification ladder in full: compiles, unit-tests-green, and
    gates-green are each necessary and none of them is "done." Screenshots go
    to a human, automated checks catch crashes and blankness, not wrongness.
    Walk flows end to end rather than reading the route table; "the route
    exists" and "a fresh user actually reaches it in the ruled order" are
    different claims, and only the second is done.

## The mechanics, end to end

1. **Author the authority declaration.** Copy
   `assets/templates/DECISIONS.md`, fill in the canvas location, the
   backend-gaps file location, and the fact-vs-design boundary for this
   specific project (what counts as "money/legal/statutory/branding" here).
   Nothing else starts until this exists.
2. **Commit the canvas** into the repo under a stable path. If it isn't
   already machine-readable (a `.dc.html` export or similar), get it into a
   form `canvas_inventory.py` can parse, or adapt the script's parsing regexes
   to the actual export format, the hashing/diffing logic downstream doesn't
   care about the markup dialect as long as extraction is stable.
3. **Build the inventory**: `python3 assets/scripts/canvas_inventory.py
   <canvas-dir> --out canvas-inventory.json`.
4. **If a prior canvas exists, diff it**: `python3
   assets/scripts/canvas_diff.py old.json new.json --out screen-diff.json`.
   This buckets every screen into unchanged / restyled / changed / added /
   dropped. `dropped` is never auto-deleted and never silently kept, it's a
   ruling row (law 5).
5. **Run coverage in both directions**: `python3 assets/scripts/coverage.py
   --inventory canvas-inventory.json --screens <app screens dir> --out
   coverage.json`. Read the `uncovered` app screens and the
   `artboards_unclaimed` list, both need rulings, not inference.
6. **Turn per-screen evidence into a ruling sheet.** If you're running the
   evidence-gathering step as its own agent pass (recommended once the screen
   count is large, an agent that both gathers evidence and assembles the
   final list can quietly drop a row it's unsure about), use
   `assets/scripts/build_rulings.py` to assemble the sheet mechanically from
   evidence JSON files, so the count balances by construction rather than by
   review.
7. **Rule every `needs-ruling` row**: the owner for the six cases below, the lead's default for the rest, recorded "Default (lead), owner may override" and listed, never asked. Use `assets/templates/DECISIONS.md`'s ruling format: decision, ruler, date, and **executing pass** (law 6). Nothing in the build queue starts until this list is empty.
8. **Run the flow-graph and removal rulings as their own passes first**, ahead
   of or interleaved with screen waves, wherever they gate what a wave needs to
   build against (e.g. a reordered onboarding flow that a screen wave's
   navigation targets depend on).
9. **Dispatch screen bundles, and verify by tier.** Run the fleet per build-orchestration's tiers; the tier is set when the task is cut and is the first line of the brief.
   - **T0 lean** (copy, records, config, test-only, generated files): one run, ~25 steps, affected tests and typecheck, no verifier agent (the lead reads the diff), no rounds.
   - **T1 plain** (screens with no money or identity, removals, sweeps): one builder per bundle of 2 to 5 file-disjoint screens of one area, ~90 steps (+30 per extra task); lean verifier ~35 (+10) with `assets/templates/VERIFIER-BRIEF.md`; one light/dark picture pair per screen beside its artboard.
   - **T2 money and identity** (pay screens, auth, KYC, deletes, third parties): builder ~130 (+40); full verifier ~90 (+20) with the money attacks, every drawn state of a pay screen, a local stack. Never mix T0 upward.
   - **Checks**: agents run only the affected tests, typecheck and lint on changed files, to quiet logs gated on the EXIT line. The full suite runs in CI on every push; agents never wait on or poll it: push, hand back with head shas, and the lead (or a no-model watcher script) reads the run once and sends the agent back only if red.
   - **Rounds**: blocker, high and medium (wrong behaviour, a visible layout break) get a round; low (spacing, copy nit, test gap) goes to the area's sweep list. At most 2, then the lead rules (accept with a sweep row) or re-cuts; a fix of 30 lines or fewer closing named findings may be accepted on the lead's diff read. Verdict `merge` when nothing is medium or worse. **Batches**: merge at 6 checked tasks or 6 hours, money first, one PR at a time.

   Each agent gets `assets/templates/SCREEN-AGENT-BRIEF.md` (adapted with this project's real file paths and gate commands; 25 lines or fewer from the template, no rule text or history), its artboard id **from the ruling sheet, never from a code comment** (law 8), and an extract of `DECISIONS.md`: the authority paragraph, the section "The limit of 'the design wins'" (the canvas is not authoritative for money amounts, fees, rates, legal text, limits or third-party branding: an agent HALTS on such a figure and reports it, adopting neither side), and the rulings for its artboard, not the file. Task records live in a small separate file per round; closed Applied rows move to an archive. Hand-backs: builder 10 lines, verifier 20 (severities, not full reports). The dispatcher sets the cheaper model (sonnet) on every spawn, orchestrates and merges, writes no screen code, and stops hand-editing boards (generate them), polling CI, reading full verifier reports and sending mid-run messages. `qa-audit` stays as the final sweep. Put this machine budget in every brief, with the figures:

   ```
   MACHINE BUDGET
   - Measure first: run `nproc`, `free -g` and `df -h` on the work and temp folders; put the figures in every brief.
   - Heavy agents (servers, suites, builds, exports): at most min(CPUs + 1, available GB / 2.5), rounded down, measured at the start (WMT example: 4 CPUs and 15 GB held 3 to 6; 9 caused out-of-memory kills). Text-only agents do not count.
   - Start a heavy job only when `free -g` shows at least 5 GB available; otherwise look again within 4 minutes.
   - "Memory cgroup out of memory", a jest worker SIGKILL or a silent server death is memory, not code: wait, then rerun.
   - Check free disk before builds and exports; delete large outputs and stale worktrees when done.
   - Housekeeping is the dispatcher's job, not only each agent's: after every merge, at least every few hours, and at once when free disk is under about 20% or 5 GB, or available memory under 5 GB. It is `df -h`, `free -g` and a process list; `git worktree remove` then `git worktree prune`, plus the scratch folders, for merged or abandoned tasks; deleting large leftovers (build outputs, videos, old logs); stopping orphan servers by PID once no running agent owns them.
   - Never delete a folder a running agent uses, or evidence an open task still cites. While disk or memory is under the line, launch no new heavy agent.
   - WMT example: 108 finished-task folders cleared, free disk 3.9 GB to 9.5 GB, 12 agents running.
   ```
10. **Run the serial shared-change pass between waves**, draining
    `assets/templates/SHARED-CHANGES.md`'s open requests, then re-dispatch any
    screen that was blocked on one.
11. **Run the removals pass and the flow pass as dedicated serial steps**, not
    folded into any wave, see `references/queues.md` for why waves can't
    safely do either.
12. **Verify like law 12 says**, not like a gate summary implies. A live
    walkthrough, screenshots a human actually looks at, and, where the
    project has one, the equivalent of a live gate that logs in for real and
    asserts a value only the server could have produced.

## Re-pin the design when the adoption lands

Adoption changes what "the design" is. Before the first screen agent runs, pin the NEW canvas as the design reference
(`design-lock`: `.pipeline-ui/design-ref.json`), keep the old reference only as history, and move every owner ruling that
keeps an old screen or drops a new one into the ledger (`design-changes.json`), in the owner's words. Each screen agent's
brief names its artboards; no brief describes a screen in the lead's words. Each wave's merge check runs the structure
gates against the new reference, so a screen that was "adopted" by drawing something simpler fails. Verifiers compare
three ways: canvas, base, branch; a fix to a shared component is checked on every screen that renders it.

## Halt conditions (stop; ask the owner in six cases only)

The owner is asked only for: a money figure the sources do not give; a legal, licence or brand word; a key, account or live number only the owner holds; a destructive change to real money or data; ledger and provider disagreeing; changing a rule the owner made. Everything else the lead defaults and lists. The halts below are owner cases unless they say otherwise.


- Any canvas assertion about money, rates, legal text/document counts, holds,
  limits, or third-party branding that disagrees with the running system.
- Any app feature (or prior-canvas feature) absent by name from the new
  canvas, before it is ruled keep/restyle/cut (lead's default: keep as built).
- Any ruling with no named executing pass.
- Any blocked item whose unblocking condition is not independently checkable.
- Any screen agent that believes it must edit a shared/fenced file to finish,
  it stops and files the request; it does not work around the fence.
- Any conflict between the new canvas and a prior, explicit product decision,
  record it as its own ruling before building either side of it.
- A destructive git operation an agent believes it needs, there is no case
  where running it is the right call; halt and report instead.

## Structure

```
design-change-adoption/
  SKILL.md
  assets/
    scripts/
      canvas_inventory.py   canvas export -> hashed, diffable screen inventory
      canvas_diff.py        old inventory vs new -> per-screen bucket + ruling flags
      coverage.py           app screens <-> canvas artboards, both directions
      build_rulings.py      per-batch evidence JSON -> one ruling sheet, mechanically
    templates/
      DECISIONS.md            authority declaration + ruling-sheet format
      SCREEN-AGENT-BRIEF.md   the per-agent contract, scope fence + release valve
      VERIFIER-BRIEF.md       the per-bundle verifier, lean T1 or full T2 (claims, severity, verdict)
      SHARED-CHANGES.md       the four queues: shared-change, cross-screen, removals, flow
  references/
    queues.md   the four "work nobody owns" incidents, and why each queue exists
    LESSONS.md  the incident record behind the laws
```
