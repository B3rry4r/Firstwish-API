VERDICT F3 (head 382a146): FIX FIRST is not needed for merge safety; MERGE with one MEDIUM follow-up.
- typecheck 0; whole npm run lint 0; scripts/gates.sh 0; diff touches only owned files (ai-writing, staff-reads, wishes + specs).
- Specs: ai-writing, staff-reads, f3-m8 = 7 suites / 55 tests pass (TEST_DB_PREFIX=vf3).
- H2 ok: multi-part line names failing part and lists "Passed: ..."; single-part line unchanged (provider-status.ts:121-126).
- H1 ok: video row added only if no row has that key (settings.service.ts:59-60); read-only, never writes or overwrites a staff setting; non-staff 401/403 still covered by staff-reads.spec.ts:146-147 (passes).
- M8 ok: past 422 plain words (wishes.service.ts:923); now, +30 s, +59 s keep the minute-rule words; +2 min and next day 200; Lagos, Auckland, Los Angeles zones all behave.
- M4 MEDIUM: ai-writing.service.ts:72 REPEAT is not tied to the loved one's name; any repeated capitalised word is collapsed: "Happy, Happy day" -> "Happy day", "Bora Bora" -> "Bora", "No, No, no" -> "No, no", a two-word name "Mary Mary" -> "Mary". Lowercase "Happy, happy day" is safe. Non-Latin punctuation (Arabic comma) and scripts without capitals are untouched.
  Fix: collapse only when the repeated word equals the wish's name (pass it into parseLetter). Spec f3-name-once.spec.ts does not cover these.
NOT run: full suite, check-contracts/drift/routes, live providers.
