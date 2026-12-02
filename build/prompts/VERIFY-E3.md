VERIFIER E2 and E3 (rulings ME1, ME2; the owner's "more professional" emails) | TIER T1 | Budget 35 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=ve3). Notes to $S/build/verify/e3/NOTES.md.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/prompts/E2.md, E3.md, P-E3.md, P2-E3.md; the sheets in $S/build/e3-out/.
Under test: API branch `e2` head 3f6771a (base ccr-91b3ed11-fx445c) and web branch `e2` head d7dbdf0 (base ccr-91b3ed11-fx445c), in your own detached
worktrees $S/build/wt/ve3 and $S/build/wt/ve3-web.
 1. `npm run emails:preview`: all 14 templates have html, text and a preheader; open 6 (code, invite, receipt, refund, reveal, one you pick) at
    320 and 600 px: the real lockup, nothing cut or empty, ₦ money everywhere (subject, text, html), no line repeating the title.
 2. Attack: a name, a business name, a reference and a link filled with `<script>`, `"><img onerror>`, `javascript:` and a quote: escaped or
    refused in html, text and the subject; the From name cannot break the header; no remote image other than PUBLIC_SITE_URL/email/*.
 3. Every image the emails use exists in the web's public/email/ with the size given; every footer link (Home, How it works, Privacy, Terms,
    /contact) is a real route of the web; the hero images are the site's own imagery, never a person's uploaded photo.
 4. The web's stray commit 27a9381 ("x"): what it changes. Only email files and their scripts in either diff.
 5. API: typecheck; the WHOLE `npm run lint`; scripts/gates.sh; the notices, payments and refunds specs. Web: `npx tsc --noEmit`, `npm run gates`,
    `npm run lint` (863 or fewer), `npm run build`.
Write $S/build/verify/e3/VERDICT.md (15 lines or fewer): MERGE or FIX FIRST, findings with file:line, NOT run. Remove your worktrees; drop your
databases. Hand back ONCE in 8 lines.
