VERIFIER E1 (ruling ME1) | TIER T1 (email look) | Budget 30 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=ve1). Notes to $S/build/verify/e1/NOTES.md.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/prompts/E1.md (the contract); ruling ME1; the builder's pictures in $S/build/e1-out.
Under test: API branch `e1` head ba842bc in your own detached worktree $S/build/wt/ve1 (`npm ci`, `npx prisma generate`).
 1. `npm run emails:preview`: every template in the catalog has an HTML file; open 6 you pick (incl. code and one with a button) at 320 and 600 px,
    light and darkened: wordmark, colours, nothing cut, code large; the wording equals the catalog's text (nothing added that makes a promise).
 2. Attack: fill a name with `<script>alert(1)</script>` and `"><img src=x onerror=1>` and a link value with `javascript:alert(1)`: escaped or
    refused, never live markup or a live link. A staff-edited wording with HTML in it stays text.
 3. The From is `"Firstwish" <address>` with the default and with MAIL_FROM_NAME set; a name with a quote or a newline cannot break the header.
 4. typecheck; the WHOLE `npm run lint`; scripts/gates.sh; the notices and ports specs; only the files E1 names in the diff.
Write $S/build/verify/e1/VERDICT.md (15 lines or fewer): MERGE or FIX FIRST, findings with file:line, NOT run. Remove your worktree; drop your
databases. Hand back ONCE in 8 lines.
