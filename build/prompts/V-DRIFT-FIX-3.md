# V-DRIFT-FIX-3 (separate verifier; part 1 at T2 because it shows money to staff). Written 9 Dec.

TASK V-DRIFT-FIX-3 | verifier, findings only (change no product file, commit nothing, push nothing) | API + web | Budget 110 steps |
Sonnet. Hand back ONCE, 20 lines: verdict MERGE or FIX, findings by severity (blocker, high, medium, low) with a repro each, NOT RUN list.
Prefix vdf3, ports 6920-6922, $S in the spawn line. Read /home/user/Firstwish-API/build/common-rules.md, then the builder's brief
build/prompts/DRIFT-FIX-3.md. Heads to test: the heads of branch `drift-fix-3` in both clones (detached worktrees of your own).
TEST, DO NOT TRUST. The builder's claims are at the end. Attack them; do not re-run the builder's own specs as your proof.
A. /admin/payments (T2). Seed payments in EVERY server state (also abandoned, pending, started, partly-refunded, a refund asked for but
   not sent), more than one page of them, two payers. For All and each State chip: the count equals the number of rows the list returns
   over ALL pages, with no search, with a search, and together with "Refund due". Sum rule: say which states are in no chip and that
   All = the four + those. Invalid `group` values and odd input (quotes, very long, SQL-looking). Every staff role against the list and
   the counts route, compared with the base for the list (nothing that was refused is now open; nothing open is now refused).
   The list now reads one more state word ("refund-waiting", claim C4): find every reader of the list's state in the web and the
   server (pill words, tones, exports, other screens) and show none of them draws an empty or wrong label for it.
B. /app/pro/wishes/[id]. Another business (owner and member): 404 and no shoot id anywhere in the body. A reveal whose shoot was
   removed; a reveal with no reveal_access row; a wish with no reveal: what the page shows in each case (never "of undefined", never a
   dead link). M on this page equals the total the Favourites page shows for the same wish. The Vault row opens that shoot.
C. /admin/team. Which roles may open the Team screen at all, and what each of them sees for "What each role may open" (the new read
   is owner only: if another role can open Team and gets an error or an empty block, that is a finding). The block's lines equal the
   guard: for two roles, try to open one section the block says is shut and one it says is open.
D. /admin/wishes: the duplicate React key: show it red on the base web (two wishes that share an empty number) and gone on the head.
E. Design: compare the three restored parts with the design files (`git show 71113ca:components/admin/c/Payments.tsx`,
   `71113ca:app/app/pro/wishes/[id]/page.tsx`, `71113ca:components/admin/d/Team.tsx`): labels, order, classes, where the part sits on the
   page. Pictures design | head at 390 and 1440, light and dark, into $S/build/vdf3pics. "Refund due" and "Finish this wish" must still
   be there.
F. At 360 and 390: scrollWidth <= innerWidth and 0 console errors on the four routes. Diff read of both branches against the work
   branch: anything outside the claims or the brief's fence; anything that could move money (must be none); no migration.
KNOWN, do not report: the branch used decision ids DEC-361 and DEC-362, which another task already holds; the builder is renumbering
them (a records-only commit will land on the branches while you work: test behaviour on the heads you started with).
Compare with the base (the work branches) before calling a failure this branch's doing; a failure also on the base is reported apart.
Machine: 4 CPUs, 15 GB, shared with other heavy agents: one build at a time, long commands to a log with an EXIT line, look again
within 4 minutes, re-run a timeout alone. Local stack only (scripts/stack.sh from your API worktree; the web origin must be allowed:
start it with STACK_WEB_ORIGINS=http://127.0.0.1:6921), stand-in providers, example.com addresses. API tests only via
`node scripts/test-runner.mjs <spec>` with TEST_DB_PREFIX=vdf3. Stop what you start by PID, `stack.sh down vdf3`, drop your databases,
remove your worktrees. No real person's email address in any file, picture name or report.
