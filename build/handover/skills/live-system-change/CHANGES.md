# Changes (8 Dec 2026, from the Firstwish build)

- 8 Dec 2026: new section "Before a release: green, whole, once" (CI read to its last step, always-run invariants, shared-file consumers, structure gates, one release train).

# CHANGES (checker round 2)
- SKILL.md frontmatter: description cut from 1566 to 964 characters (what it does, main triggers, do-not lines kept); now a `>-` block so it parses.
- assets/examples/widen_check/03_rollback.sql: copies the whole RefCode table to RefCode_backup before DROP TABLE; refuses if that backup already exists.
- scripts/widen_check_demo.sh: new check 11 (the code table copy has the same row count and row hashes as the table before the drop, and is not empty); old 11 is now 12; 12 checks in total; proven to fail when the copy is empty.
- references/migrations.md and SKILL.md law 5: rollback steps, the "gap" paragraph, section 6 rules and the check count now match the copy-out of columns and tables.
- scripts/migration_stamps.py: stamps are sortable strings, not clock times; bump() is integer arithmetic (+10000 in the hour field, decimal carry), no strptime; new `--bump STAMP`; proven on the shipped template (25 -> 26 -> 27) and a failing and a passing run against it.
- SKILL.md machine budget: cap = min(CPUs + 1, available GB / 2.5), the old "held" range dropped, WMT 9-agent out-of-memory example, disk cleanup item (lead's job, triggers and limits), "cheaper model set on every spawn; the lead writes no task code"; cost rules say idle over 4 minutes (the cache lapses at 5).
- references/money-invariants.md section 4 and spec table, SKILL.md law 9, CHANGE-CHECKLIST.md, scripts/parallel_probe.py: same key with another body is 409 idempotency_key_reused; parallel racers with the same key get 409 idempotency_in_progress, then the stored answer once it lands; the 422 status and the nine-replays text replaced.
- SKILL.md law 8, references/money-invariants.md section 3 and spec table, CHANGE-CHECKLIST.md: late payment is a per-feature decision: price tier (settle ignores the limit, REF-01) or tickets/stock (settle re-counts under the row lock, refunds when sold out).

## 27 Oct 2026: tiered workflow
- SKILL.md: money work is T2 (law 17: always a full verifier, never lean or none; Phase 0 names the T2 budgets, builder ~130 +40, verifier ~90 +20; a T2 bundle shares a brief and verifier but each task keeps its own stamp and rollback). Description gains "money work is the full (T2) tier".
- Law 13 and Phase 4: the deploy's test job runs on every push, the lead reads it once, no agent waits on CI; Machine budget item 4 and cost rules: affected tests only, briefs 25 lines, hand-backs 10 and 20.
- Law 18 and halt list: owner questions follow the six cases; a money figure the sources do not give stays PROVISIONAL (the build is not blocked) and the lead asks; other ambiguity gets "Default (lead), owner may override". Phase 5: at most 2 rounds; a 30-line fix may be accepted on the lead's diff read only for a test gap or copy, money logic is re-checked on its named ids. Phase 6: merge in batches, money first.
- Checklist: per-task full suites ruled out, at most 2 rounds, lead reads the CI run. All money laws, the lock, rollback and live-provider rules unchanged.
