PATCH F1 round 1 | TIER T1 | Budget 70 steps. Close the named findings. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/pf1-*.log).
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/prompts/F1.md (the contract) and build/handover/verdicts/f1-VERDICT.md.
Work: web branch `f1` head 5e498a5 in your own worktree $S/build/wt/pf1 (`git worktree add $S/build/wt/pf1 f1`, `npm ci`); API worktree $S/build/wt/pf1-api
at API ccr-91b3ed11-fx445c (`npm ci`, `npx prisma generate`); stack by scripts/live/stack.mjs (name pf1, ports 5440-5459, TEST_DB_PREFIX=pf1), BUILT.
 M2 (not closed): an empty visit must leave NOTHING on the server, Deleted included. Do not create-then-delete: the draft is created on the
    person's first real input (a name, words, a photo, a choice), and an untouched /app/new creates nothing. Remove dropIfEmpty's DELETE
    (lib/draft.ts). A draft that holds only photos is content. Opening /app/new?id=..&at=.. of an existing draft never removes it.
    Prove: 5 untouched visits and 3 reloads: the account's wishes on the server (live and deleted) count 0; a photo-only draft kept; Home points
    at the newest draft with content.
 L6 (ruling): remove ?name= from the welcome link (the name stays off the address bar); a reload may show the name empty, that is accepted.
    Add a site-wide `Referrer-Policy: strict-origin-when-cross-origin` header in next.config.ts beside the /render one.
 M7: after a second bad file, removing it clears its refusal words (show it).
 Flows: update w6-maker3's expected date text to the written date; p-w5, w5-maker2 and w5b must pass unchanged after the M2 fix (if one still
    opens a draft it never typed into, say why and update only its expectation).
Checks: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint` (863 or fewer), `npm run check:css`, `npm run build`; the
maker flows (w4, w5*, p-w5, w6*) green. Commit on f1; do not push; stop your stack by PID; remove your worktrees. Hand back ONCE in 8 lines.
