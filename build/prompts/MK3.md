BUILDER MK3 (a draft stuck after many photos at once; the AI check) | TIER T1 | Budget 80 steps.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/mk3-*.log). Read build/common-rules.md, ruling
MK3 in build/rulings-phase3.md, $S/build/ma1/REPORT.md finding 7.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Work: API branch `mk3` from API ccr-91b3ed11-fx445c (head in your spawn line) in
$S/build/wt/mk3; web branch `mk3` from web ccr-91b3ed11-fx445c in $S/build/wt/mk3-web ONLY if the cause is in the web's upload code (components/app/maker/
Photos.tsx upload part, lib upload helpers; not captions or Continue, MK2's). Stack by scripts/live/stack.mjs (name mk3, ports 5480-5499, TEST_DB_PREFIX=mk3).
 1. Reproduce first: pick 8 photos at once on the Photos step; then load the wish (GET /v1/wishes/:id). The audit saw 2 left pending, then a 500
    (FK signed_url_fileId_fkey, signed-urls.service via wish-pictures) and every save 422 "Not your own confirmed file". Find the cause and
    fix it at the root: a wish read never 500s over a missing or pending file; a pending or failed upload never blocks saving the rest; the
    person sees which photo failed and can retry or remove it. Add a spec that fails before and passes after.
 2. Ruling MK3: the Anthropic provider check asks the configured model for one short word (max_tokens about 5) so the staff Providers line
    proves the model writes; on a model error the line says what failed (model not found, key refused) without the key. A spec with a stub.
Checks (API): `npx tsc --noEmit`, `npm run lint`, `npm run gates` (0 new), the affected specs only. Web if touched: tsc, gates, test:client, lint (863 or
fewer), build. Commit on mk3; do not push; stop your stack by PID; remove worktrees. Hand back ONCE in 8 lines: the cause in 2 lines, claims one per line.
