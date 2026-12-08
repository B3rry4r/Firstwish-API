# Changes (8 Dec 2026, from the Firstwish build)

- 8 Dec 2026: new section "The dashboard's design is locked too"; an ORPHAN screen that is hidden goes in the ledger.

# Changes (16 Oct 2026, from the WMT build review)

Ids: S = stale item, M = must, SH = should (review B, section 2); letters in brackets are lesson ids.

- M1 (must) agent-prompts.md "Append to EVERY agent prompt": COST RULES block added beside the anomaly block, with step budget and own worktree/DB/ports/cache/branch [A1-A3, A10, D1-D5].
- M2 (must, S1, S8) agent-prompts.md Build: DONE = contract tests plus regression specs for touched modules; full protected suite once per wave (CI or dispatcher), a red result names the commit to revert. SKILL law 4: judged against the base branch's copy of the registry and lock; run once per wave; Phase 4.5 and Phase 6 wave gate match [A3, C1].
- M3 (must, S2) SKILL law 3 and Build FORBIDDEN: one permitted edit to an existing file (declare a new route, rate limit, money field or env var in the inventory spec, with a reason); never edit a spec to pass; byte-for-byte spec for a changed endpoint [C7, C1, B3].
- M4 (must, S3) agent-prompts.md GroundTruth item 5 and SKILL Phase 1: shape query run against a staging copy, no production credentials, digits masked, shapes and counts only [C9].
- SH1 (should, S6) SKILL law 11, law 15, Phase 6 and Phase 7 gates; agent-prompts.md: new section Verify, one lean verifier per task before merge (see the fixer pass below: it was per wave), builder claims listed, compared with base [B1, B2, B9].
- SH2 (should) SKILL Phase 7 and Phase 8, Wire and Smoke templates: controls the admin role cannot use are not rendered; smoke signs in as each admin role [B7].
- SH3 (should) SKILL Phase 4: widened CHECK/enum tested on live-shaped rows, rollback.sql that refuses to lose data, stamp registry and renamed migrations at merge [C2].
- SH4 (should) SKILL new Phase 9 Ship: server first, read-only live check by the dispatcher alone, then dashboard; merge by PR; watch deploy and health; new admin routes join the protected registry; day-one data seeded with ON CONFLICT DO NOTHING [C4, C5, D6, B3].
- SH5 (should, S8) SKILL Phase 4.5 and Halt conditions: the base branch's existing failures are baselined; waves are judged on no new failure versus base [B4, B5].
- SH6 (should) SKILL Phase 3 halt, rulings.json and schemas.md: each ruling holds the owner's exact words, who, when, covers, and executing pass; open rulings shown as a one-page board [B6, E3, E1].
- SH7 (should, S4) SKILL Autonomous table and law 9, triage: ORPHAN default is hide (not drawn); mock-fixture else-branch is CUT; HONEST-EMPTY only for a built surface with no data yet [E2].
- SH8 (should) SKILL Phase 6 and Build template: admin writes that move money or change a user's state take Idempotency-Key, a confirm step, an audit-log row; provider balance read live [C3, law 13].
- Self-contained (installed alone): law 7 carry-overs written in full; Parallel agents section replaced by "Dispatcher rules and parallel agents" (model, cap, lean briefs, sandbox, release valve) [S5, D1-D3, D6, A9]; Autonomous mode mechanism written in full; halts listed; base Detect, Extract, Build and Wire templates and the scan-map, fragment, dep-graph and status schemas added to references.
- Coordinator note (16 Oct): new "Machine budget" block in agent-prompts.md beside COST RULES; SKILL Dispatcher rules point to it.
- Hygiene: every em-dash removed from SKILL.md and all references; YAML description kept valid; no LESSONS.md pointer existed, none added.
- Not applied (nice): anomaly report "from files you opened, do not go looking" [S7]; admin-conventions.md note that "never called" applies to admin authentication only [C6].

## Fixer pass (16 Oct 2026, from the two checkers)
- Fix (medium): law 15, the Phase 6 gate and agent-prompts.md § Verify now require a separate verifier for EVERY build and wiring task before it merges (owner rule); a wave-level check may stay as an extra, never a substitute. SH1 above corrected.
- Fix (low): Phase 6 opening no longer says "As greenfield, plus brownfield fences"; it names the Build template and lists the fences itself.
- Consistency: heavy-agent cap is min(CPUs + 1, available GB / 2.5) measured at the start (Dispatcher rules and the MACHINE BUDGET block; the COST RULES "about 3 agents" line now points to that block); idle rule is "look again within 4 minutes (the cache lapses at 5)". Still one Machine budget block.
- Machine budget, housekeeping (owner, 16 Oct 2026): the one Machine budget block gains the dispatcher's housekeeping rule (after every merge, every few hours, and at once under about 20% or 5 GB free disk or 5 GB available memory: df/free/process list, remove merged or abandoned worktrees and scratch folders, delete large leftovers, stop orphan servers by PID; never touch a running agent's folder or evidence an open task cites; no new heavy agent while under the line) with the WMT example (108 folders cleared, 3.9 GB to 9.5 GB free, 12 agents running).

## 27 Oct 2026: tiered workflow
- New short section "Tiers and bundles" (T0 lean incl. generated typed client, T1 plain, T2 admin auth and money or user-state writes; bundles of 2 to 5; affected tests only; no CI waiting; max 2 rounds by severity; batch PRs); points to build-orchestration for the fleet.
- Law 15 and law 11, Phase 6 and Phase 7 gates: a separate verifier per T1 or T2 bundle (lean vs full), the lead's diff read for T0; the "verifier for every task, however small" rule is retired. Full protected suite runs in CI on every push, not awaited by agents.
- Phase 3 halt, Autonomous mode, Halt conditions: rulings go to the owner only in six cases; every other ruling takes the table default as "Default (lead), owner may override" and is listed on one board, never asked.
- Dispatcher rules: no-model watcher for CI and deploys, the lead stops hand-editing boards and reading full verifier reports, briefs from templates (25 lines, hand-backs 10 and 20), batch PR merges (Phase 9).
- agent-prompts.md: COST RULES, Build (bundle, 10-line hand-back) and Verify (T1 lean vs T2 full with admin/user cross-rejection) are tier-aware. Net 457 -> 443 lines.
