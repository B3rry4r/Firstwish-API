# design-lock: first version (8 Dec 2026, from the Firstwish build)

Written after a wiring task replaced a designed home screen and every check passed (the story is at the top of SKILL.md).
- SKILL.md: the laws, what gets installed, Phase 0 (pin), Phase 1 (gate every change), the ledger, brief lines, the drift audit, the steps when the owner says a screen is wrong, limits.
- scripts/route_components.py (static gate), check_ledger.py, capture_structure.mjs, compare_structure.py (browser gate and board), scope_fence.py (a branch stays inside its brief's files).
- references/briefs.md: builder, wiring, verifier and drift-audit blocks. assets/: example config and ledger.
Tested: the static gate on a real repo (design commit against head: 23 of 90 routes fail, the deleted feed among them, 7 s) and on a fixture repo (deleted, moved, renamed, removed and new routes); capture and compare on two fixture sites (fails on the reshaped one, passes design against itself, the ledger downgrades a finding); the ledger check (good, stale, invalid); the fence check on the real offending commit (28 of 31 files outside a data-layer fence).
Not tested: capture against a real signed-in app; non-Next stacks through `routes[].entry`. No evals of the skill text have been run.
