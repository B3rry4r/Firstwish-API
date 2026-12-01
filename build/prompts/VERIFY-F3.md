VERIFIER F3 (walk findings, the server) | TIER T1 | Budget 30 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=vf3). Notes to $S/build/verify/f3/NOTES.md.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/prompts/F3.md (the contract).
Under test: API branch `f3` head 382a146 in your own detached worktree $S/build/wt/vf3 (`npm ci`, `npx prisma generate`).
Claims: H2 the Storage line names the failing part (storage, image sizing, voice and video cleaning) instead of "did not answer"; H1 the staff
Providers read now carries the video maker's line (settings.service.ts adds missing default keys); M4 the AI letter says the name once (prompt and
sayOnce in parseLetter); M8 the seal refuses a past time with plain words.
 1. Run the new specs and the touched modules' specs. Then attack: H1 the added keys never duplicate an existing row and never overwrite a staff
    setting; a staff read by a non-staff caller is still refused. M4: sayOnce does not eat a real repeat in the letter body ("Happy, happy day"
    or a name that is two words) and does not touch other languages' punctuation. M8: a time 30 s ahead, exactly now, and in another time zone.
 2. typecheck; the WHOLE `npm run lint`; scripts/gates.sh; only F3's owned files in `git diff --name-only ace5aac 382a146`.
Write $S/build/verify/f3/VERDICT.md (15 lines or fewer): MERGE or FIX FIRST, findings with file:line, NOT run. Remove your worktree; drop your
databases. Hand back ONCE in 8 lines.
