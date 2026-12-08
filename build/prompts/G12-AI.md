TASK G12-AI (launch: home and how Act II "See"; how "What you change") | TIER T1 | API + web | Budget 170 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, rows 21 and 22 of
build/handover/notes/doc-gap/REPORT.md (API repo), build/rulings-phase3.md OW4 and OW7 (real AI calls allowed on checks; count them), the live home and /how pages;
API ai-writing/ai-writing.service.ts (pickPhotos at ~154 works from captions only), src/common/ports/adapters/anthropic.adapter.ts.
Worktrees g12-api, g12-web. Stack g12, ports 6280-6299, TEST_DB_PREFIX=g12. Use the stand-in AI port in tests; at most 5 real AI calls in
total for a final live-shaped check through the adapter (report the count). Credits and limits as the price book says.
 1. "See": the AI looks at the photos themselves (send small resized images through the adapter's vision input), picks the opener, matches
    photos to chapters, and returns a face-aware crop box per photo (the model's box, clamped and validated server-side); the maker and the
    played wish use the crop (object-position / crop box) instead of a centre crop. Works with no captions.
 2. "Change anything by saying so": a box in the maker ("make the letter shorter", "beach photo first", "open at 6 pm") sends the request
    with the wish's current state; the AI returns a structured change list (letter text, photo order, chapter on/off, open time, style) which
    the server validates against what the wish allows, then shows as a preview the sender accepts or undoes. Nothing outside the allowed
    fields can change; prompt-injection text in captions or letters cannot change price, recipient, or anything not in the list.
Specs (stand-in AI): crop box clamped, a bad model answer refused, a change list with a forbidden field refused, credits charged once.
Tests: affected specs; registry/contracts; web sync, tsc, lint, test:client, build; maker at 360/390 light/dark to $S/build/g12pics.
Commit on g12 both repos; do not push; stop by PID. Hand back ONCE in 12 lines.
