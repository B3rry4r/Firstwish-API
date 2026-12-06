TASK G8-GATHER (launch: wishes/group page Acts I to III; Signature card "10 friends add messages") | TIER T1 | API + web | Budget 160 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, row 2 of $S/build/doc-gap/REPORT.md,
the live wishes/group page, build/rulings-phase3.md OW1 (friend adds first name + voice note, up to 3 photos, up to 280 characters) and OW8
(a friend may add one voice note); API gather/gather.service.ts; web components/app/maker/Gather.tsx, components/gather/Friend.tsx.
Worktrees: `git worktree add -b g8 $S/build/wt/g8-api <api head>` and g8-web. Stack g8, ports 6100-6119, TEST_DB_PREFIX=g8. Never send real mail.
 1. The owner sets ONE question for friends ("What do you love most about her?") and a deadline; the friend page shows both; after the
    deadline the link says it closed, in words.
 2. The owner can hide a piece (kept, not shown in the wish) and reorder pieces; the played wish follows the order and skips hidden ones.
 3. Nudge the late: the owner names friends who were sent the link (name + email or phone) and taps Nudge: one reminder each, at most once
    a day; friends who already added are not nudged.
 4. "Tell me when she opens it": a friend may leave an email on the friend page; when the receiver first opens the wish, each gets one mail.
 5. OW1/OW8 contents: confirm voice note, up to 3 photos and 280 characters work end to end (existing), fix whatever does not.
Do not edit notices/catalog.ts lines other than adding your template entries (another builder may add lines too).
Specs: deadline edges, hidden piece never in the public read, reorder persisted, nudge once a day, open mail once, a stranger cannot edit.
Tests: affected specs; registry/contracts for new routes; web sync, tsc, lint, test:client, build; screens at 360/390 light/dark to
$S/build/g8pics. Commit on g8 in both repos; do not push; stop by PID. Hand back ONCE in 12 lines, one claim per line.
