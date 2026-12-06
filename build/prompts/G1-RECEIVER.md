TASK G1-RECEIVER (launch: legal promise on /showing and terms) | TIER T2 | API + web | Budget 150 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, rows 3 and 4 of $S/build/doc-gap/REPORT.md,
the live /showing page steps 02-03, terms "Publishing a wish", build/rulings-phase3.md (OW8 lead default: a take-down hides at once).
Worktrees $S/build/wt/g1-web, g1-api (heads in the spawn line); stack g1, ports 5980-5999, TEST_DB_PREFIX=g1. Never send a real email.
 1. When a wish is published to Now Showing, the receiver (when the sender gave their email or phone) is told: an email with the wish link and
    two plain choices, "Keep it showing" and "Take it down". Writes receiverNotifiedAt. "Take it down" writes receiverRefusedAt and hides the
    wish from every public list at once; the sender is told in words. The link is signed, single-purpose, works without signing in, expires
    with the wish. If no receiver contact exists, the publish sheet says the wish cannot be shown until the receiver can be told (or asks for it).
 2. A "This is me, take it down" button on every public wish page (ShowcaseMenu.tsx) calling the existing take-down route; hides at once;
    staff see it in the moderation queue with the reason.
Attacks to cover in specs: a forged or reused link, someone else's wish, an already-hidden wish, rate limits, a wish that is not public.
Tests: specs; web tsc, lint, test:client, build; drive both in a browser. Commit on g1 in both repos; do not push; stop by PID; remove
worktrees. Hand back ONCE in 10 lines.
