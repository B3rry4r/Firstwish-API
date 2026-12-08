# maker-a: make a wish (love/celebration) - BLOCKED at sign-in, wizard NOT audited
Test account could not sign in: the code limit was already exhausted when I started (shared IP, other auditors) and stayed so for 20+ min (API Retry-After 2069s = 35 min).

ID | severity | where | steps | expected | actual | picture
MA-1 | HIGH | /sign-in "Email me a code" | Request codes repeatedly until limited | Message tells the real wait | Screen says "Too many codes asked for. Try again in 1 minute." but API (POST /v1/auth/codes) returns 429 Retry-After 2069 (35 min), message "Try again in 35 minutes". A person retrying every minute (as the screen says) likely keeps the lock going and is stuck | pics/make-signin.png
MA-2 | MED | /sign-in after limit | Hit the limit | Way to sign in another way / countdown | Dead end: no countdown, no hint to use Google, no support link; button stays live | pics/make-signin.png
MA-3 | LOW | /make (signed out) "Start your wish" | Open /make, tap Start your wish | Copy tells you sign-in comes first | Goes straight to /sign-in?next=/app/new; the "Welcome back" heading is wrong for a new person (a small "New here? Create an account" link is below the fold) | pics/make-start.png
MA-4 | LOW | any signed-out page load | Open /make | No failing requests | GET /v1/auth/refresh returns 401 on every anonymous load (console noise) | -
MA-5 | LOW | /make kind cards | Read Love card | Count matches | Card lists 7 occasions but in-card chips show 4 + "All 7"; Celebration lists 7 chips, "All 13" - consistent, but the chip links are anchors (#birthday) not start-a-wish links, so tapping "Birthday" does not start a birthday wish (hidden key action) | pics/make-anon.png
NOT TESTED (blocked): questions, Skip/Back, photos, voice note, letter, AI help, styles/preview, open date, passcode, drafts, resume, edit after preview.
