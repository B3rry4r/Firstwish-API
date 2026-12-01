# VERIFY F2 verdict: FIX FIRST (web f2 ff27b21 on 2d418b0, API ccr-91b3ed11-fx445c)
Pictures: /tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/verify/f2/pics (br-* branch, base-* base; sums in NOTES.md).
1. [must fix] L7 probe counts against the link's rate limit. lib/link-gone.ts:8 sends HEAD /v1/w|g/<slug>; the API runs the same limiter for HEAD
   (gather.service.ts:145 and public-wishes.service.ts:137 take a "read" count before any head check). Measured: 70 HEADs to /v1/g/<slug> gave
   59x200 + 11x429, then a GET answered 429; same on /v1/w/<slug>. 59 web page loads then 1 GET hit the 60/min cap. Each page load costs one count
   from the web server's address, shared by all visitors. Brief check 3 ("does not count") fails. Server is read only: the fix is web side (no probe) or an API ask.
2. [must fix or rule] M5 the-aisle Back/Next are 15x15 at 360 (after "Watch it in portrait") and 28x28 at 1440 (components/styles/swipe/the-aisle/the-aisle.css:131),
   identical to base. Brief says the-aisle 44 px or more; claim "13 other styles 44 px or more" is false for it. Pics: br3-the-aisle-360.png, br3-the-aisle-1440.png.
3. [note] status shows no Back/Next buttons at 360 or 1440 (arrows display:none, tap strips 43 and 53 px wide, full height); same as base.
PASS: M5 tinsel Back/Next 48x48 bottom corners, 6 of 6 presses moved on, 360 and 1440 (base 31x21 and 29x21 at top-left); mosaic Back 44x44, Next ("Walk the wall") 150x44,
6 of 6 moved; showroom 44, scrapbook 44, mixtape 46, lookbook 44, before-and-after 46, contact-sheet 44, gallery 48: each press moves on, controls list equal to base
(only the changed sizes differ), no overflow, no page errors. R4 on tinsel and mosaic (5 cases, every ending): clean, no controls drawn.
PASS: L4 shows "Did not go. Your business has no Vault space." plus link "Get Vault space" to /app/pro/vault at 360 and 390 (br-l4-360.png, br-l4-after-360.png).
PASS: L5 after a 30 minute old sign-in: "Sign in again" replaces Erase, goes to /sign-in?next=/app/you?erase=1, returns to /app/you with the erase sheet open (br-l5-*.png).
PASS: L10 hint "Reference, wish number, email" fits at 360 (br-l10-360.png). L7 /w/x /g/x /r/x /render/x answer 404 (base 200); real wish and gather links 200 and open
(a real /r/ link not run: no reveal link made). 404 page title reads "Firstwish" where base says "A wish · Firstwish" (minor).
PASS: tsc 0, gates 0 fail 0 warn, lint 772 warnings (863 cap), check:css, build; diff is 16 files, all owned. NOT run: L8, L12 (not claimed), test:client, /r/ real link.
