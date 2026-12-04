BUILDER ST1 (the owner: "is the AI set up to make our own wish style?"; live: 5 x "The AI helper could not answer") | TIER T2 (credits) | Budget 130 steps.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/st1-*.log). Read build/common-rules.md, ruling SA1
in build/rulings-phase3.md (build (a), (b), (d), (e); (c) is the web's, ST3), $S/build/cs1/REPORT.md findings 1, 2, 3, 5.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Files: src/modules/studio/studio-ai.service.ts, ai-call.ts, studio-doc.ts (read; add
exports only), studio-styles.service.ts (the draft limit check only), the AI port and its adapters (src/common/ports: the Anthropic adapter and the
stand-in) and a migration for the request row's reason. Not the seed or creator-state (ST2's).
Work: API branch `st1` from API ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/st1 (`npm ci`, `npx prisma generate`). Never call the real
Anthropic API: tests use a stub that answers like a capable model (and like the five failing kinds in CS1 finding 2).
 1. (a) One function builds the instruction from the code's own lists (find where scene sets, their scene ids, theme keys and their allowed
    values, layout values and ops are defined, in the API or the seed export of the web's data; import, never copy by hand): what a style is,
    every scene set with a one-line description, what each part may hold, examples of a good answer. Draft and change both use it.
 2. (b) The model answers through a forced tool with a JSON schema built from the same lists (Anthropic tools + tool_choice; the stand-in honours
    it). The server checks it as today; on a refusal it asks once more with the problems listed; only then the credits come back. An unknown
    scene set is a refusal, never "accepted then nothing made".
 3. (d) The draft limit and the credits are checked before any credit is drawn: a creator at the limit loses nothing.
 4. (e) Every failure is logged (the request id, the kind, the reason: provider error, timeout, refused with which problems) and kept on the
    ai_request row (a migration adding a nullable reason column), never the creator's words or the key.
 5. Specs: each CS1 answer kind (A to E) gives the right result; a retry that succeeds; a retry that fails refunds once; at the limit no credit
    moves; two requests at once at the credit edge; the instruction holds every scene set slug the engine knows (a spec that fails if one is added
    and not described). Also count the prompt's size in tokens (about 4 characters a token) and keep it under 12k.
Checks: `npx tsc --noEmit`, `npm run lint`, `npm run gates` (0 new), `node scripts/check-contracts.mjs`, the studio and ports specs. Commit on st1; do not
push; remove your worktree. Hand back ONCE in 10 lines: claims one per line, each testable; the instruction's size.
