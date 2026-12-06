TASK G5-EMAILS (launch: OW8 receipt after every payment; pricing Pass "Reminders for everyone"; lifecycle mails) | TIER T2 money | API (+web
where a screen reads them) | Budget 170 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, rows 6, 7, 8 and 31 of
$S/build/doc-gap/REPORT.md, build/rulings-phase3.md OW8, and the existing notices module (notices/catalog.ts, templates, jobs) and the
branded email layout (code-email.ts holds code-mail wording; keep the owner's branded design exactly: no plain layouts).
Worktrees: `git worktree add -b g5 $S/build/wt/g5-api <api head>`, same for web if needed (heads in the spawn line). Stack g5, ports
6020-6039, TEST_DB_PREFIX=g5. Never send a real email.
 1. Receipt email after EVERY settled payment (every product: tickets, extras, Pass, Pro plan, credits, Concierge, Vault): item, amount in
    naira from the stored payment, VAT line, reference, date, payer name; sent once per payment (idempotent on settle replays/webhooks);
    never for failed/abandoned. Transactional: no promo hero, no link row, no List-Unsubscribe.
 2. Pass reminders: for each date in People and dates of a Pass holder, a notice + email 7 days and 1 day before ("start the wish"; if a
    wish for that date is already started, say so and link it). Scheduled by a job; no duplicates; stops when the Pass ends.
    app/app/dates/page.tsx already reads /me/notices with dateRowId: make sure it shows them.
 3. Anniversary: a resting wish's anniversary sends the sender a wake message with the wake link (existing wake flow).
 4. Pass ends soon (7 days) / ended; Pro plan renews soon / lapsed: one email each, once.
 5. Before a wish is erased: the existing 3-day notice also offers the video file of the wish to both people (link to the existing video
    download if the wish has one; else the offer to make it) and the 90-day closure download where the terms say so.
Register each template in notices/catalog.ts (another builder also edits that file: add lines only). Staff email editor lists new kinds.
Specs: each mail fires once, at the right time (fake clock), never twice on replay, never to an erased account, amounts match the payment row.
Tests: affected specs; registry/contracts if routes change; web checks if web changed. Commit on g5 (both repos if web changed); do not push;
stop by PID. Hand back ONCE in 12 lines with head shas and one testable claim per line.
