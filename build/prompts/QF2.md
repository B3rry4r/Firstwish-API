TASK QF2 (QA-FULL HIGH4) | TIER T2 (auth) | API + web copy | Budget 90 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/sweeps/qa-full-6dec.md HIGH4,
src/common/auth/sign-in-codes.ts, src/modules/auth-codes/limits.ts, src/common/normalise/email.ts. Worktrees $S/build/wt/qf2-api, qf2-web (heads in
the spawn line); stack qf2, ports 6140-6159, TEST_DB_PREFIX=qf2.
Found by the lead: limits count on canonicalEmail, which drops "+tag", so name+a@ and name+b@ share one 5-per-hour budget (test accounts used up
the owner's). That sharing stays (anti-abuse). Lead rulings (DEC-27 changed): codes per email per hour 10; the wait is shown in minutes in words
("Try again in 38 minutes", never seconds); a blocked ask never extends the wait.
 1. Apply the rulings for user and staff codes (staff: 10 per 10 minutes stays 5? make staff 10 per hour as well, plus the 5 tries per code).
 2. Prove with specs: 10 asks pass, the 11th is blocked with the right minutes; a blocked ask does not move the window; +tag addresses share.
 3. Web: every place that shows the limit message (app sign-in, admin sign-in, take-down) shows minutes in words; a disabled "Email me a code"
    button says why (QA LOW7).
Tests: specs, tsc, lint; web tsc, lint, test:client. Commit on qf2 in both repos; do not push; stop by PID; remove worktrees. Hand back ONCE in 8 lines.
