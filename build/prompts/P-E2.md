PATCH E2 round 1 (the lead's look at the sheets) | TIER T1 | Budget 40 steps. Close the named findings. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=pe2). S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Read build/prompts/E2.md and look at $S/build/e2-out/code.png (email left, the live site right).
Work: API branch `e2` head 584762c in $S/build/wt/pe2 (`git worktree add $S/build/wt/pe2 e2`, `npm ci`, `npx prisma generate`); web branch `e2` head 448de32
in $S/build/wt/pe2-web if a web file must change.
 1. The headline is thin Arial capitals; the site's headings are Bebas Neue ("WELCOME BACK."). Load Bebas Neue from Google Fonts in the email
    head (clients that allow it show it) with a condensed bold fallback stack (e.g. "Bebas Neue", "Oswald", "Arial Narrow", "Helvetica Neue
    Condensed", Impact, sans-serif; weight and letter-spacing so the fallback reads close), and the body face the site uses with its fallback.
 2. The code email says the code three times (headline from the subject, the box, the paragraph). The headline is a short title of what the
    email is ("Your sign-in code"), never the subject with the code; for other templates a short title, not the subject line, where the
    subject carries data. The catalog's wording stays as written.
 3. Darkened: the lockup sits in a white box on the dark card. Use the dark lockup under @media (prefers-color-scheme: dark) where the client
    supports it, and give the light lockup a ground that does not look like a pasted box where it does not (e.g. the header band itself on the
    paper colour, edge to edge).
Re-make the sheets for code, invite, refund, reveal into $S/build/e2-out/ (same names). Checks: typecheck; the WHOLE `npm run lint`; scripts/gates.sh;
the notices specs. Commit on e2; do not push; remove your worktrees; drop your databases. Hand back ONCE in 5 lines.
