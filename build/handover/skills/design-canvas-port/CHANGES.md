# Changes (8 Dec 2026, from the Firstwish build)

- 8 Dec 2026: new section "Hand the canvas to design-lock when the port is done"; "not drawn" narrowed to one ledgered element, never a section or screen.

# Changes (review A, 16 Oct 2026). SKILL.md 193 -> 222 lines.

- DC-1 (must): Phase 4 "every state is a required deliverable" replaced by "Draw what is built": built sections keep every state and the designed empty state; a canvas element whose task is not built is not shown and is reported blocked with its task id. Reporting is "built or blocked" ("partial" removed).
- DC-2 (must): Phase 5 last paragraph is now a rule: a separate agent verifies every built surface, however small; the builder never does; the builder's hand-back lists claims one per line; verifier returns `merge`/`fix`; blocker, high, medium get a fix round, low goes to a sweep list. Reporting says done = screenshots compared and a separate agent returned `merge`.
- DC-3 (should): Phase 4: a figure the canvas draws (fee, price, limit, legal text) is read from config or the owner; a hardcoded one is marked PROVISIONAL with an owner and listed in the hand-back.
- DC-4 (should): Phase 5: Expo / React Native target is photographed from the web export at 390 px with the agent's own bundler cache; grep the bundle for `localhost:` first; native-only behaviour is NOT RUN.
- DC-5 (should): Phase 1 and Phase 5 cost: `--list` to a file and print only the count, render only the ids the task names, one composite PNG per screen opened once. Short "Cost and machine" block added (log + tail, look again within 4 minutes, touched specs only, own worktree/ports/cache, kill by PID, never pkill) for skills that start agents.
- DC-6 (should): Phase 2: the surface inventory is a short visual board; quote the owner's words for each scope line; ask when a phrase can read two ways.
- Fix: all 20 em-dashes removed; some original paragraphs tightened to pay for the additions (net +15%).
- Skipped (nice): DC-7, DC-8.
- Machine budget block added by the checker (16 Oct 2026 owner rule): measure the machine, heavy-agent cap, 5 GB start rule, memory-kill symptoms, disk, CI for full suites.

## Fixer pass (16 Oct 2026, from the two checkers)
- Fix (low): Phase 1 defines `$S` (the agent's own scratch folder, named in its brief) before first use.
- Consistency: Machine budget heavy-agent cap is min(CPUs + 1, available GB / 2.5) measured at the start (WMT example kept); idle rule is "look again within 4 minutes (the cache lapses at 5)". One Machine budget block.
- Machine budget, housekeeping (owner, 16 Oct 2026): the one Machine budget block gains the dispatcher's housekeeping rule (after every merge, every few hours, and at once under about 20% or 5 GB free disk or 5 GB available memory: df/free/process list, remove merged or abandoned worktrees and scratch folders, delete large leftovers, stop orphan servers by PID; never touch a running agent's folder or evidence an open task cites; no new heavy agent while under the line) with the WMT example (108 folders cleared, 3.9 GB to 9.5 GB free, 12 agents running).

## 27 Oct 2026: tiered workflow
- "Cost and machine" is now "Tiers, cost and machine" (one place): T0/T1/T2 with step budgets, bundles of 2 to 5 screens of one area, affected tests only, full suite in CI and never awaited, rounds by severity (max 2, then the lead rules), batch PRs, briefs from templates, six-case owner rule; machine budget and housekeeping kept, unwrapped.
- Phase 4 "never batch" becomes one screen at a time inside a bundle of one area; Phase 5: a separate verifier per T1 or T2 bundle (none for T0), one light/dark picture pair per screen (a second breakpoint only where the canvas draws one), the old "verifier for every surface, however small" is gone.
- Reporting: done means pictures compared and a separate `merge`, or the lead's diff read for T0. Net 248 -> 236 lines.
