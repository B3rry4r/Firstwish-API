# Changes (8 Dec 2026, from the Firstwish build)

- 8 Dec 2026: new section "A complaint is not a specification" (six steps before any repair); cutting a dead control is ledgered and never extends to a section or screen.

# Changes (16 Oct 2026, from skills review B, section 3)

- [must] C1-C4 section "When the repo serves paying users": protected registry judged against the base branch, additive-only, money-path rules, deploy order, read-only live check.
- [should] S1 "Cross-repo drift" rewritten: client types generated from the server contract, one repo's DECISIONS.md, ruling carried out additively; the curl against a live API host is removed.
- [should] S2 Phase 3 rank 2 now includes a layout break at a real width on a money or sign-up path; rank 4 is spacing, colour and copy tone only.
- [should] S4 dead-control repair rule: cut it unless its feature is built and only unwired; never a placeholder handler or row.
- [should] S3 LESSONS.md is read by section; POST-MORTEM-wawu.md cut from 176 to 28 lines (the A-L class table only).
- [should] E1 triage-table.md and repair-order.md rendered as one visual page for the owner (SKILL artifacts note; last section of triage.md).
- [must] shared COST RULES + VERIFY: new section "Repairing with agents"; law 11 requires a separate verifier per repair task; severity decides fix rounds, lows go to the sweep list (baseline drain).
- Hygiene: every em-dash in all files replaced; description separator fixed; LESSONS.md IV.4 updated to worktree-plus-PR (identical to design-change-adoption's copy); Phase 2 and the AI-built-repo section tightened to pay for the additions.
- Not applied (nice): adoption.md FAIL-list rule (B4,B5,A4), Phase 0 EXIT-log commands (S6,D5), Expo/React Native release-artifact line (S5), local-backend note for Phase 4 (C9; covered in the drift section).

## Fixer pass (16 Oct 2026, from the two checkers)
- Consistency: "about 3 agents" in COST RULES now points to the MACHINE BUDGET block, whose cap is min(CPUs + 1, available GB / 2.5) measured at the start (WMT example kept); idle rule is "look again within 4 minutes (the cache lapses at 5)". One Machine budget block.
- Fix: references/LESSONS.md no longer names the client company (three places); it says "a client" (same edit in design-change-adoption's copy, which stays identical).
- Machine budget, housekeeping (owner, 16 Oct 2026): the one Machine budget block gains the dispatcher's housekeeping rule (after every merge, every few hours, and at once under about 20% or 5 GB free disk or 5 GB available memory: df/free/process list, remove merged or abandoned worktrees and scratch folders, delete large leftovers, stop orphan servers by PID; never touch a running agent's folder or evidence an open task cites; no new heavy agent while under the line) with the WMT example (108 folders cleared, 3.9 GB to 9.5 GB free, 12 agents running).

## 27 Oct 2026: tiered workflow
- "Repairing with agents" opens with the tiers (one place): T0/T1/T2 for repair work, bundles of 2 to 5 repairs of one area, rounds by severity (max 2, then the lead rules), batch PRs, the six-case owner rule; baseline-drain passes are T1 sweep bundles.
- COST RULES: affected specs only, full suite in CI on every push and never awaited (a no-model watcher), tier step budgets. VERIFY is per T1 or T2 bundle (lean vs full with the money attacks), none for T0; "a verifier for every repair task, however small" is gone (law 11 updated). Machine budget kept, unwrapped.
- Law 10, cross-repo drift, paying-users deploy line: stop-decisions default is keep and list; drift settled by the owner's recorded words or the lead's recorded default; deploy test job runs in CI on every push. Net 388 -> 364 lines.
