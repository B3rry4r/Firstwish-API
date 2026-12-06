TASK G3-QRCARD (launch: pricing Signature "the QR card"; how step 3 "Print the card"; vendors and planners "Table cards") | TIER T1 | web
(+API only if a read is missing) | Budget 120 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, row 1 of $S/build/doc-gap/REPORT.md, the
live pricing Signature card, /how step 3, vendors and planners pages; API qr-cards.controller.ts and qr-cards.service.ts (wish_card,
table_card) already exist.
Worktrees: `git worktree add -b g3 $S/build/wt/g3-web <web head>` (and g3-api only if needed). Stack g3, ports 6060-6079, TEST_DB_PREFIX=g3.
 1. Sender of a Signature wish (or any ticket the price book says includes the card): "Print the card" on the wish page: a print-ready
    card (A6 and a 10x15 photo size) with the wish's QR code, the receiver's name and the style's look, using the existing API card read.
    Print view with @media print (no app chrome), and a PDF/PNG download. A wish without the card says what includes it.
 2. Vendors and planners: "Table cards" for a wedding/event wish: one card per table or guest from the API table_card read; print sheet
    with crop marks (A4 holding several cards).
 3. The QR opens the wish link (the code the API gives, never built in the web); scan it in a test by decoding the rendered QR.
Tests: tsc, lint, test:client, build; drive in a browser at 360/390 light and dark plus the print view; picture pairs to $S/build/g3pics.
Contracts: types from the synced contracts only. Commit on g3; do not push; stop by PID. Hand back ONCE in 10 lines, one claim per line.
