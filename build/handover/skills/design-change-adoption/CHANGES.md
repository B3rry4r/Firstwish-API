# Changes (8 Dec 2026, from the Firstwish build)

- 8 Dec 2026: new section "Re-pin the design when the adoption lands"; law 1, DECISIONS.md, SCREEN-AGENT-BRIEF.md and VERIFIER-BRIEF.md: "not drawn" narrowed to one ledgered element; the verifier checks designed parts are present first.

# Changes (16 Oct 2026, from skills review B, section 4)

- [must] S1 SCREEN-AGENT-BRIEF rule 2 and DECISIONS authority rule 3 rewritten: a part of a screen whose backing is not built is not drawn; the task that builds it adds the element as drawn; built sections with no data stay drawn.
- [must] S2 SKILL intro and DECISIONS R-2: the backend yields by addition on a live system; unadopted surfaces keep working as built.
- [must] S5 brief Evidence: own cache dir and ports; grep the bundle for localhost: before opening a picture.
- [must] S7 new assets/templates/VERIFIER-BRIEF.md; SKILL step 9 gives every screen task a separate lean verifier; qa-audit is the final sweep, not the only check.
- [must] S6 rendering agents capped (law 10, step 9, queues.md); the cap is now the machine budget formula, see the fixer pass.
- [should] S4 COST RULES block in the brief; Gates block replaced (typecheck, lint, touched specs; same FAIL lines as base is a pass); step budget.
- [should] S9 brief trimmed 159 to 101 lines (Why paragraphs to queues.md); agents get a DECISIONS.md extract; task records in a separate file per round; closed Applied rows archived.
- [should] A4 severity decides rounds (queues.md section, VERIFIER-BRIEF, step 9).
- [should] E3 DECISIONS.md "Where rulings live".
- [should] B6 ruling shape gains Words and Covers / does not cover; a phrase that reads two ways is asked, not chosen.
- [should] S3 law 10 and step 9: own detached worktree, own branch, lead merges by PR; fence and queues stay. LESSONS.md IV.4 updated to match. Brief rule 8 carries the full never-run list and the gate/test/baseline rule (S8, rated nice; folded into this rewrite).
- Owner rules (E1, owner 12 Oct): "Rulings still open" shown as a one-page board; brief rule 3 reads "the themes DECISIONS.md lists (a project may be dark only)".
- Hygiene: every em-dash in all files replaced (scripts included, py_compile checked); description gains "by addition only on a live system".
- Not applied (nice): LESSONS.md trim to II.1, II.4, III, V; law 2 PROVISIONAL numbers.

## Fixer pass (16 Oct 2026, from the two checkers)
- Fix (medium): SCREEN-AGENT-BRIEF opening restores the rule that an agent HALTS on a canvas-asserted money, fee, rate, limit, hold period, legal text or branding figure that the system disagrees with (adopt neither side, finish the rest, report it first as `HALT:`); the report line and the verifier brief (new blocker check) carry it too.
- Fix (medium): SKILL step 9 DECISIONS extract is now the authority paragraph, the section "The limit of 'the design wins'" (DECISIONS.md lines 46-70) and the artboard's rulings.
- Fix (low): VERIFIER-BRIEF carries the short COST RULES text instead of "follow the cost rules".
- Consistency: "about 3 agents" in law 10, queues.md and the brief replaced by the step 9 MACHINE BUDGET (min(CPUs + 1, available GB / 2.5) measured at the start, WMT example kept); idle rule is "look again within 4 minutes (the cache lapses at 5)". One Machine budget block (SKILL step 9).
- Fix: references/LESSONS.md no longer names the client company; it says "a client" (same edit in legacy-app-repair's copy, which stays identical).
- Fix: description cut from 1055 to 1013 characters (trigger phrases and both do-not guards kept); it was over the 1024 limit.
- Machine budget, housekeeping (owner, 16 Oct 2026): the one Machine budget block gains the dispatcher's housekeeping rule (after every merge, every few hours, and at once under about 20% or 5 GB free disk or 5 GB available memory: df/free/process list, remove merged or abandoned worktrees and scratch folders, delete large leftovers, stop orphan servers by PID; never touch a running agent's folder or evidence an open task cites; no new heavy agent while under the line) with the WMT example (108 folders cleared, 3.9 GB to 9.5 GB free, 12 agents running).

## 27 Oct 2026: tiered workflow
- SKILL step 9 rewritten (one place): tiers T0/T1/T2 set when the task is cut, bundles of 2 to 5 file-disjoint screens, affected tests only, full suite in CI and never awaited, rounds by severity (max 2, then the lead rules; a fix of 30 lines or fewer accepted on the diff read), batch PRs; "a verifier for every task, however small" and the 150/120 step budgets are gone. Machine budget block kept, unwrapped.
- Law 5, step 7 and Halt conditions: the owner is asked in six cases only; other rulings take the lead's default ("keep as built" for a feature absent by name), recorded "Default (lead), owner may override" and listed, never asked.
- VERIFIER-BRIEF is per T1 or T2 bundle (none for T0): lean vs full with the money attacks, one light/dark pair per screen, re-check of named ids only, 20-line hand-back.
- SCREEN-AGENT-BRIEF cut from 112 to 45 lines (same rules, tier-aware tests and budgets, 10-line report, one picture pair); queues.md "Rounds, verifiers and severity" brought in line. Net 637 -> 543 lines. LESSONS.md untouched (incident record, still identical to legacy-app-repair's copy).
