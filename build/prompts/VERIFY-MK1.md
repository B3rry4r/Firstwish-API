VERIFIER MK1 (the words step: one box, "Help me write it", the voice note named for what it is) | TIER T1 | Budget 50 steps. You did not build this.
Test, do not trust. You fix nothing. Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to
$S/build/verify/mk1/NOTES.md. Read build/prompts/MK1.md, ruling MK1 in build/rulings-phase3.md, $S/build/ma1/REPORT.md findings 1, 2, 3, 5, 8; pictures
$S/build/ma1/pics (before) and $S/build/mk1/pics (the builder's after).
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Under test: web branch `mk1` head 4111625 (on 4bcb9fb) in your own detached worktree
$S/build/wt/vmk1 (`npm ci`); base worktree at 4bcb9fb; API worktree at API ccr-91b3ed11-fx445c (`npm ci`, `npx prisma generate`). Stacks by
scripts/live/stack.mjs (names vmk1, vmk1b, ports 5580-5619, TEST_DB_PREFIX=vmk1), BUILT, stand-in providers.
 1. The ruling, word for word, on Love letter, Love reasons, Celebration letter, Group note, and Wedding and Team words steps (drive those two;
    the builder did not): box first, "Help me write it" under it, panel words, draft, Use this (Replace / Add after / Cancel when the box has
    words; straight in when empty), Undo restores; voice note below with its label (Love only, as base). Nothing typed lost without a choice.
 2. Saving the helper state: the builder stores the panel's words and draft in the server draft's makerNote.help. Does the API accept it on
    every PATCH (no 400 or 422; watch bodies), within its size limit, with 2000 and 2500 characters and with longer; an old draft with no help
    still loads; the help words never reach the published wish, the player or the recipient.
 3. 360 and 390: every control reachable above the sticky Continue, no overflow, no single-line control wrapping; 1440: the measured edges the
    builder claims (x 140 to 660, full-width Continue) and the Continue change on the OTHER maker steps at 1000+ (name any step it hurts).
    Speak and Close sit under "Write my letter" as small links: say if a person would find Speak (where should it sit).
 4. scripts/live/flows/w5-maker2.mjs still looks for the old words: run it on branch and base and report.
 5. Console errors on the BUILT maker, branch vs base; `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint` (863 or fewer),
    `npm run build`.
Write $S/build/verify/mk1/VERDICT.md (14 lines or fewer): MERGE or FIX FIRST with findings by severity, NOT run. Stop your stacks by PID; remove worktrees.
Hand back ONCE in 8 lines.
