VERIFIER MK3 (a stuck draft after many photos; the AI check) | TIER T1 | Budget 45 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/VERIFY2-R4C.md lines 2 to 4 (read them). Notes to $S/build/verify/mk3/NOTES.md. Read build/prompts/MK3.md,
ruling MK3 in build/rulings-phase3.md, $S/build/ma1/REPORT.md finding 7.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Under test: API branch `mk3` head 436bf80 (on cb7ce53) in your own detached worktree
$S/build/wt/vmk3 (`npm ci`, `npx prisma generate`); base worktree at cb7ce53. The stack script is the WEB repo's scripts/live/stack.mjs: web worktree
$S/build/wt/vmk3-web at web ccr-91b3ed11-fx445c (`npm ci`), stack name vmk3, ports 5500-5539, TEST_DB_PREFIX=vmk3, pointed at your API worktree, BUILT.
 1. Reproduce on base, then on mk3: pick 8 photos at once on the Photos step (Celebration, photo story); read the wish; save other words. On
    base: the 500 or 422? On mk3: no 500, saves go through, every photo either shows or says it failed with retry or remove. Say why photos
    stayed pending if you see it (web or API), with file:line.
 2. Attacks on "a named file is not checked again" (wishes.service.ts checkFiles/named): can a person move a file already named in one place
    of the draft into another role or slot (photo to voice, cover, a friend's piece) that needs a different purpose and so skip that check?
    Can a file of ANOTHER account ever get into a draft this way (two drafts, copy, a wish from a template)? Can an erased file's name
    come back as a picture? Each as a spec or a curl, with the status.
 3. The Anthropic check: what calls ping and how often (a cron, every staff page load, a health route)? With a stub, count calls per staff
    page load and per hour; it must not ask the model more than the ruling allows. The error words never hold the key.
 4. `npx tsc --noEmit`, `npm run lint`, `npm run gates` (0 new), the new and touched specs plus src/modules/wishes and src/modules/stored-files specs
    on branch and base (FAIL lines compared).
Write $S/build/verify/mk3/VERDICT.md (14 lines or fewer): MERGE or FIX FIRST with findings by severity, NOT run. Stop your stack by PID; remove worktrees.
Hand back ONCE in 8 lines.
