# Skills rework (owner ruling R25, 8 Dec 2026): why the layout broke, and what changes in the skills

Status (8 Dec, late): DONE and sent. All eleven skills edited, the new `design-lock` skill written and its five tools tested; folders in
`build/handover/skills/`, packages in `build/handover/skills-packaged/*.skill`, all twelve sent to the owner in chat (the owner saves them).
Not done: evals of the skill texts (owner asked for speed; offer later); installing the design-lock gates in the web repo (next step 2 in HANDOVER.md).
First evidence from the static gate: `../design-drift/static-gate-71113ca-vs-6710b09.txt` (23 of 90 routes fail).
Older status line:
Working copies (scratch, will not survive): `$S/skills-old/` (as they were) and `$S/skills-new/` (edited). Finished skills are
copied to `build/handover/skills/` and sent to the owner as `.skill` files. If this note is all a new chat has, redo from here.

## 1. How a builder was able to delete the designed Home (the honest chain)

1. The designed Home (web commit 71113ca: tabs, story circles, one wish per screen with a social rail, cards, aside) ran on
   `lib/feed-api.ts`, a stand-in that kept data in the browser. That was correct for a design build and was recorded as such.
2. The wiring phase rules, as written in the skill and in the shared brief, told the builder to remove what the server could not
   serve: contract-driven-backend Phase 6 "A part of a screen whose backing resource is not built is not drawn ... the task that
   builds the backing adds it"; P6-COMMON brief "a part the server cannot serve yet is not drawn", "every fixture import, sample
   array and memory-only stand-in ... REMOVED in the same commit". The server had no feed reads that day. So the rules, followed
   literally, said: delete the feed.
3. The rules that protect the design were only sentences: "UI files untouched", "may not restyle, restructure", "never
   auto-decided: deleting a screen or a feature". None had a check behind it. The hygiene rules did (fake data, stand-ins,
   dead controls, browser storage). So every gate pushed one way: deleting designed UI turns the gates green. The skill says
   it itself: "A law that is not an exit code is not a law."
4. The lead's task brief (W3) paraphrased the screen wrongly ("Home (the feed) and Wishes list the person's own wishes") and
   handed the builder the UI files ("You own: app/app/{page,wishes,...}/** and their components"). No design source was named.
5. The verifier compared the builder's claims with the previous head. Nobody compared the screen with the design. There was no
   list of "parts not drawn yet", so the deletion had no owner and no task to bring it back. Progress was counted as
   "screens wired", which rewarded it.
6. On 6 Dec the owner said the home feed was a plain list. The lead fixed it from that sentence (QB2), not from the design
   commit; the auditors (qa8, audit7) had no design reference either. The design commit was not pinned anywhere and the web
   clone was shallow, so the design was not even reachable.
The builder did not break the rules. The rules, the brief and the checks together told it to do this. That is the flaw.

## 2. Other lessons of this build that go into the skills

- CI was red for days and nobody read it: the lead's merge check did not run the same steps as CI; CI stops at the first failing
  step, so a lint error hid 11 failing tests (one a real privacy bug); a release went out on red CI.
- "Affected tests only" missed a cross-module privacy invariant (erase). Some specs must always run.
- A fix on a shared element broke another screen (SW-NAMES `fitWords` and the Studio rig both write the title's font-size):
  the verifier tested the fixed area, not the other consumers of the shared file.
- A check that could not fail (skipped an off-screen headline) reported green. A new check must be shown red on the base.
- A fix landed on a component no route renders. A fix must be proven on the rendered route.
- Deploy approvals per fix (owner had to approve again and again): release as one train.
- Tools, briefs and notes lived only in the scratch folder; the handover went stale. Records live in the repo.
- A complaint from the owner was fixed from the sentence. It must start from the source of truth, find the commit that
  caused it, name the check that should have caught it, sweep for the same class, add the check, and only then brief a fix.
- Agents left work running after hand-back; parallel auditors used up the sign-in rate limit; triage claims were copied
  into briefs unverified.

## 3. What changes

NEW skill `design-lock` (the missing half: structure follows the design, as an exit code)
- Pin the design reference: a commit or tag (or a rendered canvas) in `.pipeline-ui/design-ref.json`; full history fetched.
- Gates: `route_components.py` (static: for each route, the component files it reaches at the design commit and now; a designed
  component dropped from a route fails), `capture_structure.mjs` + `compare_structure.py` (browser: outline of each screen at
  the design commit and now; missing blocks, order, scroll and sticky traits; a side-by-side board), `check_ledger.py`.
- The only allowed differences are in `design-changes.json`: `owner-change` (the owner's exact words and date) or `undrawn`
  (reason, the task that restores it, a command that proves the blocker is gone; a stale entry fails). The count of undrawn
  parts goes on the owner's page.
- Verifier compares three ways: design, base, branch. Drift audit brief for an existing app.

UPDATED
- contract-driven-backend: Phase 6 rewritten. Wiring is a data-source swap behind the same screen; structure is locked; a
  missing read is a registry gap to BUILD (or a HALT), never a reason to remove a section; the "not drawn" rule now needs a
  ledger entry and a restoring task; exit checklist runs the design-lock gates; progress counts "designed parts still drawn".
- frontend-surface-build: new law "the design is locked"; briefs name the design source (commit + path, artboard id) and never
  describe a screen in the lead's words; a builder who owns a data layer does not own the UI files; verifier three-way.
- build-orchestration: merge check mirrors CI step for step; CI is read on every pushed head and is green before a release; CI
  runs all steps (no stop at first failure); always-run invariant specs; shared-file blast radius (list consumers, check each);
  a new check is shown red on the base; a fix is proven on the rendered route; release train; owner-complaint protocol;
  records in the repo, handover refreshed at every release and stop; hand back once with nothing running.
- verification-harness: the design gate as a gate family; "a check that cannot fail is not a check" (red-on-base proof, FAIL
  not skip); gates must not create one-way pressure (every removal gate is paired with a keep gate).
- qa-audit: design conformance comes first in both modes; "no design reference pinned" is itself a blocker finding.
- Smaller touches: design-canvas-port and design-change-adoption (hand the pinned reference to design-lock when they finish),
  legacy-app-repair and live-system-change (owner-complaint protocol; consumer check for shared files), admin-surface-extension
  (same wiring rule), project-analysis (every plan includes the design-lock tasks and an always-run invariant suite).
Folded in, not new skills: release train; escaped-defect loop (both in build-orchestration).
