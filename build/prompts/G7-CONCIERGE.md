TASK G7-CONCIERGE (launch: pricing "Concierge" section and contact page) | TIER T2 money | API + web | Budget 170 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, row 14 of $S/build/doc-gap/REPORT.md,
the live pricing Concierge section and contact page, build/rulings-phase3.md OW8 lead defaults (at most 3 open unpaid Concierge requests per account).
Worktrees: `git worktree add -b g7 $S/build/wt/g7-api <api head>` in /home/user/Firstwish-API, same for web (heads in the spawn line).
Stack g7, ports 6000-6019, TEST_DB_PREFIX=g7. Never send a real email or a real payment; Paystack sandbox/stand-ins only.
The API already has POST concierge-orders, files, cancel and the maker/staff routes (concierge.controller.ts); the staff side exists in web.
Build the CUSTOMER side, end to end:
 1. "Order Concierge" from the pricing Concierge section, the contact page and the app (signed in): choose single wish (₦15,000, ready in
    3 hours as priced) or a sheet of names (one wish per name; upload CSV/XLSX or paste; preview rows; bad rows refused with the reason).
 2. Add photos and a voice note with the order (existing order-photo/order-voice uploads and limits); words for the maker.
 3. Pay with the existing payment rails (price from the price book, never typed in the web; Pass holders get 20% off as priced).
    One VAT invoice per order (reuse the invoice/receipt path if one exists; otherwise a plain invoice view with VAT shown).
 4. Order page: status (waiting for payment, paid, being made, ready, delivered), the wishes when ready, and a report of what was opened
    (per name: sent, opened, reacted) from data the API already records.
 5. Limit: at most 3 open unpaid orders per account; the 4th says so in words.
If a new notice/email is needed, add it in the concierge module and register it with one line in notices/catalog.ts (another builder
also edits that file: keep your change to added lines only).
Money attacks in specs: price tampering, paying another's order, double pay, cancel after pay, a names sheet of 0 / 1 / 500 rows, a 4th unpaid.
Tests: affected specs; routes in .pipeline/registry.json via tools/pipeline/routes.json + reconcile/freeze if you add routes (DEC entries),
contracts re-exported; web `API_DIR=<your api worktree> npm run contracts:sync`, tsc, lint, test:client, build; drive it in a browser at 360
and 390, light and dark (one picture pair per screen to $S/build/g7pics). Commit on g7 in both repos; do not push; stop by PID.
Hand back ONCE in 12 lines with head shas and one testable claim per line.
