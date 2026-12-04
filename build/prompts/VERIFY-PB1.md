VERIFY PB1 | TIER T2 (a price) | Budget 80 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/PB1.md, OW5 in build/rulings-phase3.md.
API branch pb1 e66e832 (base 534fb11), web branch pb1 4f3ccd7 (base 1ad0f63). Worktrees $S/build/wt/vpb1-api, vpb1-web; stack
scripts/live/stack.mjs (name vpb1, ports 5520-5539, TEST_DB_PREFIX=vpb1). No production write, no real payment. Logs $S/build/logs/vpb1-*.log.
Money attacks:
 1. scripts/seed.mjs passPriceOw5(): on a DB shaped like production (v1 with Pass 2000000, sold Pass lines, an open checkout at 20,000), run the
    seed twice: exactly one new version; sold lines, receipts and an open checkout keep the price they were made at (or the checkout is
    re-priced honestly: say which, and whether a buyer can pay 20,000 after the change); a staff-set Pass price is never overwritten; the
    marker cannot be bypassed by a crash midway (one transaction?). Every other line copied unchanged (kobo by kobo).
 2. After it, every surface that shows the Pass (pricing card and text, checkout, me-pass, staff prices, receipts for new buys) says 21,000;
    the charge sent to the payment stand-in is 2100000 kobo (+VAT rule as the book says).
 3. pb1-promo-math.spec.ts: the rule is right (rounding to the naira), it fails on a wrong line, and the two named exceptions (pro.starter,
    pro.pack) are the only ones. Web: no typed "% off" or photo count left (grep), /make, /how, /contact, kind pages and all four ticket cards
    match the book's photos at 390; footer and Proof say Port Harcourt.
 4. Base comparison: affected API specs and web test:client on head and base; any new FAIL line is a finding.
Output $S/build/verify/pb1/VERDICT.md: MERGE or FIX with severity and file:line, pictures. Stop your stack by PID; remove worktrees. Hand back
ONCE in 10 lines.
