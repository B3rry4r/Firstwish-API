PATCH E3 round 1 (the lead's look at the sheets) | TIER T1 | Budget 35 steps. Close the named findings. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=pe3). S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Look at $S/build/e3-out/receipt.png and reveal.png. Work: API branch `e2` head dc46f4e in $S/build/wt/pe3 (`git worktree add $S/build/wt/pe3 e2`, `npm ci`,
`npx prisma generate`).
 1. Money reads "NGN 12,500": the site writes "₦12,500". Use the site's own money formatter's form in the details block and every hero line.
 2. The line under the title repeats the title ("YOUR PHOTOS ARE READY" / "Your photos are ready to see."): each template's line adds
    something the title does not say, in the brand's voice, or is left out.
 3. The details block repeats facts the catalog's wording already said just above (amount, what it paid for, the reference on the receipt):
    keep the block and leave the wording as written (staff-edited), but do not show a details row whose value already appears in the body.
Re-make the sheets for code, invite, receipt, refund, reveal into $S/build/e3-out/ (same names); open each. Checks: typecheck; the WHOLE `npm run lint`;
scripts/gates.sh; the notices specs. Commit on e2; do not push; remove your worktree; drop your databases. Hand back ONCE in 4 lines.
