WALKTHROUGH WALK1 (qa-audit, a person's walk of the LIVE site) | Findings only: you fix nothing, you change no setting anywhere | Budget 180 steps.
Site: https://firstwish.moxnafrica.com (web on Vercel; its /v1 goes to the server on Railway). Real providers in TEST mode: Paystack test keys (no money
moves), real email by Resend from hello@moxnafrica.com, Google sign-in (testing mode), the real video maker. You did not build this.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Work and pictures in $S/build/walk1/ (logs in $S/build/walk1/logs, quiet, EXIT lines).
Drive a real browser (Playwright, pre-installed; chromium.launch()). Phone first: 360 x 740 and 390 x 844, then 1440 x 900; light and dark where the site has both.
Signing in (the owner allowed this): sign up and in with EMAIL CODES using plus addresses of the owner's Gmail address (given in your spawn
message, never written into any file): <owner>+walk1a@gmail.com, +walk1b, +walk1c ... (one per person you play). Read ONLY the Firstwish code
emails (from hello@moxnafrica.com, newest, also in spam) through the Gmail tools (load them with ToolSearch
"select:mcp__Gmail__search_threads,mcp__Gmail__get_thread"); never open other mail, never send, delete, label or mark anything. Staff surfaces:
the staff owner is the plain owner address (sign in the same way). Never erase or remove that plain account. Never write the owner's address into
a file, a picture name or the report: call the accounts walk1a, walk1b, staff. Google sign-in: try the button once and report what happens (you
have no Google login; do not type a password).
Paying: Paystack's own checkout (it must show it is in test mode; if it does not, STOP paying and report it). Test card 4084 0840 8408 4081,
any future expiry, CVV 408, PIN 0000, OTP 123456.
Walk EVERYTHING a person can do, as each actor, start to finish (read the web's app/ routes and components/ to list them; the server's
build/handover/HANDOVER.md section 1 says what the product is). At least:
 - A guest: the landing and every public page, prices, a public wish link, the sample, sign-up.
 - A maker: make wishes in several house styles and in Studio, with 3+ photos (upload real JPEGs; also try a HEIC and a 20 MB file), a voice note,
   the AI writing help, dates and reminders, seal, pay (test card), share the link, see it opened, reactions, the keepsake video (ask, pay, wait,
   download; the video is made by the real recorder, it may take minutes), a Pass, refunds where offered, delete a wish, erase a walk account.
 - A receiver (a second walk account and signed out): open the link at 360 and 1440, the opening gate, every control of the wish, react, reply.
 - A group wish: invite a friend (a walk account), the friend adds a photo and words, the maker seals.
 - A business: the business side, the Vault (upload, list, share), shoots, concierge order, brand logo.
 - A creator: the creator pages and the Studio style files.
 - Staff: every staff screen; moderation, support, refunds, the Providers read (is the video maker shown working?).
For each screen and control: does it respond (hover, focus, press), does it do what its words say, does it show the right state (loading, empty,
error, done), is anything cut, overlapping, past the screen edge at 360, broken (image, font, layout), slow (over 3 s, say the time), or wrong
(numbers, copy, a promise nothing keeps). Note every console error and failed request (status and path, no tokens).
Output: $S/build/walk1/REPORT.md, 80 lines or fewer: counts (screens walked, flows finished, findings by severity); findings worst first, each with
severity (blocker, high, medium, low), the actor and steps, what happened against what should, the page path, a picture path; then what you could
NOT reach and why. Close every browser you started. Hand back ONCE in 25 lines: counts, the blockers and highs, what was not reached.
