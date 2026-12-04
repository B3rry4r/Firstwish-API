VERIFIER ST3 + RE-CHECK ST1 (the Studio start and the AI end to end, on the stand-in) | TIER T2 (credits) | Budget 70 steps. You built none of this.
Test, do not trust. You fix nothing. Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/st3/
NOTES.md. Read build/prompts/ST3.md, P-ST1.md, rulings SA1 and SA2, $S/build/verify/st1/VERDICT.md, $S/build/cs1/REPORT.md; pictures $S/build/st3/.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Under test: web branch `st3` head bd3c01a (on 5e301c5) in $S/build/wt/vst3 (`npm ci`)
and API branch `st-int` (ST1 a868e9b + ST3's stand-in answers) in $S/build/wt/vst3-api (`npm ci`, `npx prisma generate`, `node scripts/export-seed-data.mjs`
with WEB_REPO pointing at your web worktree); base: web 5e301c5, API a802f97. Stacks by the web's scripts/live/stack.mjs (names vst3, vst3b, ports 5660-5699,
TEST_DB_PREFIX=vst3), BUILT, stand-in providers. Never call the real Anthropic API.
 1. Re-check ST1's named findings: added items and ops accepted only when the engine plays them; reason and log hold codes and paths only,
    keys masked; the schema has no repeated scene copies (print its size); theme scale and track bounded. Does the stand-in's draft answer
    pass the new strict checks (a stand-in refused would hide every draft)?
 2. As a new Open creator (6 credits): describe and draft -> the new style opens with the AI's base, theme, scenes, made and tags applied and
    plays in Preview; credits 6 -> 2; one AI change on one scene -> applied, the other scenes untouched, credits 1. A "blank" draft answer
    (make the stand-in give one) -> a blank style with the parts applied, never "credits used, nothing made".
 3. At the draft limit: the notice up front, Open my draft, Delete (asks once) then start again works; no credit moves; the 402 race with two
    tabs shows the same words; nothing clipped at 390.
 4. The describe box: guidance, examples, cost and credits left; Enter makes a new line; Ctrl+Enter sends; at 390 and 1440, light and dark.
 5. Console errors on the BUILT studio pages, branch vs base; `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint` (863
    or fewer), `npm run build` on the web; tsc, lint, gates, contracts and the studio specs on the API (reference-data's SOURCE hash may fail until
    the seed export is redone at merge: say if that is the only one).
Write $S/build/verify/st3/VERDICT.md (16 lines or fewer): MERGE or FIX FIRST with findings by severity, NOT run. Stop your stacks by PID; remove worktrees.
Hand back ONCE in 8 lines.
