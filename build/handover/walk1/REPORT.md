# WALK1 report: live site walk, 1 Dec 2026 (accounts: walk1a maker/creator, walk1b business/group maker, staff)
Pictures are in build/walk1/pics/ (names below). Logs in build/walk1/logs/. Times are cold loads from this machine.
COUNTS: screens walked about 95 (public 28, signed-in app 24, creator 5, business 9, staff 22, gather/receiver 4, auth 4);
flows finished 9 (sign-up + 3-step welcome, make wish to the ticket step, AI letter, delete/restore, sign out, contact to support inbox,
creator Studio to staff review, business setup + new shoot, group gather link); flows NOT finished: pay, seal, open, refund, Pass, video.
FINDINGS: 2 blocker, 3 high, 8 medium, 12 low.

## Blocker
B1 Paystack checkout never shows (walk blocked; may be this machine). Maker, ticket step, Pay (Moment N3,000), Card, Pay: the page goes to
   checkout.paystack.com and stays on "Performing security verification" (Cloudflare) for 40 s+; the challenge fetch fails
   (ERR_TUNNEL_CONNECTION_FAILED). Could not confirm test mode, so I did not pay. Whole paid chain unreached. /app/new?id=..&at=ticket. pics/ps3.png
B2 Voices, clips and videos are refused by the server. Friend (guest) opens a gather link /g/<code>, picks a 4 s .m4a, Send my voice:
   503 POST /v1/g/<code>/voice/<id>/confirm, "Voices, clips and videos cannot be taken right now. Nothing was kept." Staff Settings says
   "ffmpeg is not installed on the server". The group wish's core action, voice notes and the keepsake video cannot work. pics/friend_360_gat_m4a.png, admin Settings text.
## High
H1 The video maker is not shown on staff Settings > Providers (only Email, AI, Storage, Payments) so "is it working" cannot be read; and
   Signature and Premiere tickets say "Not available ... the portrait video cannot be made yet" on the ticket step. Keepsake video unreachable. pics/walk1a_390_ticket (see k1_*).
H2 Settings shows Storage (DigitalOcean Spaces) "NOT CONNECTED: the provider did not answer", yet photo uploads (/v1/uploads) succeed and
   read back. Either the check is wrong or photos sit somewhere unsaid. /admin/settings. Needs a look before launch.
H3 Sign-in codes lock a person out for about 23 minutes ("Too many codes asked for. Try again in 1355 seconds") after 4 or 5 requests
   in 35 minutes from one place; every address from this machine was locked too (walk1a and a fresh walk1c). A mistyped-and-retry user is stuck;
   also blocked me finishing the erase test. /sign-in, /sign-up. pics/signup_walk1b_2.png
## Medium
M1 No Google button on /sign-in, /sign-up or /admin/sign-in. /auth/google alone says "That did not work. This page needs the answer Google sends."
M2 Every visit to /app/new makes a saved empty draft: after 4 visits My Wishes had 5 "A wish you started, Birthday . Love, Step 1 of 5".
   Home "Pick up where you stopped" points at an empty one, not the Step 5 of 5 draft. /app, /app/wishes. pics/walk1a_390_v_app_wishes.png
M3 Ending step for Celebration > Birthday shows the title and "What a birthday wish can end on." with no choices at all (Continue still works).
   /app/new?at=ending. pics/walk1a_390_k2_ask-voices.png
M4 AI "Write it for me" output doubled the name: "Aisha, Aisha, you're turning 25" (4 s to write; works). /app/new?at=watch
M5 Receiver wish (house sample /w/house-tinsel, 360): "Back" and "Next" are 29 x 21 px at the top-left, not obvious, and Next did nothing in 14 presses;
   only tapping the screen moved on. Real sealed wish not reachable (B1), so the opening gate, reactions, reply were NOT walked.
M6 Slow: cold home 4.2 to 5.2 s; /app 3.0 to 4.4 s (360); /app/new 3.3 s; every /app/pro page 2.7 to 3.3 s; staff pages 2.8 to 6.1 s (/admin 6.1 s,
   /admin/payments, /admin/wishes 3.5 s). Most other pages 0.7 to 2.2 s.
M7 HEIC is refused ("HEIC pictures are not taken. Send a JPEG or PNG."): iPhone's default photo. A 21 MB file is refused ("Too large: at most 15 MB"); both
   messages stay stacked on the screen after later good uploads. (My HEIC was a stub; a real one was not tried.) /app/new?at=photos. pics/walk1a_390_heic.png
M8 Past time accepted: picking today with 00:00 shows "Sealed until midnight, Tuesday 1 December, Lagos time" (already past) with no warning.
## Low
L1 /lab (Style lab) is public on the live site (dev listing of styles). 360 pic: pics/pub360_lab.png
L2 Ticket step copy: "The price is the server's." and "It ends on 2027-01-31." (raw date, internal wording).
L3 Studio: "Draft it 4 credits" is pressable with 3 credits; the refusal (402) comes after the press. /app/creator/studio
L4 Vault upload with no space: "Did not go. Your business has no Vault space. Try again" (Try again cannot work). /app/pro/vault/<id>
L5 Erase account: 403 "needs a sign-in from the last 10 minutes" with no sign-in-again button; erase NOT completed. pics/walk1b_390_erase2.png
L6 Signed-out /app goes to /sign-up (not /sign-in). Welcome step resets to step 1 on reload (name not kept).
L7 Missing wish/gather/photo links return HTTP 200 with the "no link" page (soft 404): /w/x, /g/x, /r/x; /render/x is 200 too.
L8 Home hero at 360 mid-trailer shows "STARRING" cut by black at the foot (pics/pub360home.png).
L9 /app/you at 390: "Erase my account" sits under the floating plus and tab bar when scrolled to the end (pics/walk1a_390_you_dark.png). Dialog button text wraps to 2 lines.
L10 Staff Payments at 360: search box placeholder cut ("Reference, wish number or the paye").
L11 Group wish gather page asks only for a voice; no photo or words from a friend (brief expected photo and words). /g/<code>
L12 Every signed-out cold load logs 401 POST /v1/auth/refresh (and /v1/admin/auth/refresh on staff pages) in the console.
No overflow past the edge at 360 on any page walked (public, app, creator, business, staff); no broken images; no font failure seen.
Dark mode works on /app (checked /app/you and /app/creator, 390).
Working well: email codes arrive (Resend), sign-up, welcome, draft save and resume, AI letter, delete and 30-day restore, creator profile, Studio editor
and "Submit for review" (8 of 8 checks) reaching staff Style review, contact form reaching staff Support (sender masked), business setup and shoot,
staff Numbers/Prices/Payments (the WAITING Moment payment shows), Team, Audit, Moderation, Showing, Messages, People, Concierge screens.

## Not reached, and why
Paying anything (B1): seal, share link, opening gate, reactions, reply, keepsake video ask/pay/download, Pass, refunds, Pro plan or wish pack,
concierge order, brand logo (needs a plan), Vault share to a client, group seal. Voice notes and video (B2). Receiver of a real wish (sample only).
Second and third people for the group invite (walk1c blocked by H3; the friend was a guest on the gather link). Google sign-in beyond the missing button.
Staff: reply sent was NOT confirmed (left at the "Send this reply?" step); approve/send-back of the Studio style, takedown, refund, erase not pressed.
A retry of the sign-in at 13:21 (after the lockout) produced no code email in 3 min, so the erase test stayed undone.
Real 20 MB JPEG (made by padding) and real HEIC were stand-ins. Erase walk account: refused (L5); walk1a and walk1b still exist.
