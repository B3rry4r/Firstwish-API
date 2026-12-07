# SWEEP list (LOW, no or little user impact; one pass by one agent after bundles, no per-item brief; each still needs a one-line spec if code changes)
Console/noise: /v1/auth/refresh 401 logged on every signed-out load (qa8 sh-08, A9; audit7 MA-4, PS-16) - skip the call when no session cookie.
Studio: qa8 F5 colour code fields snap back silently; F6 empty style name sends 422; F7 red on red 'SEALED UNTIL MIDNIGHT' tile; F10/sh-10 small text targets; F11 'Looking' flash; c5 duplicate lands on top (covered by SF1 positions if it offsets, else here); c6 undo after reload; editor 6,7,8,9; audit7 SE-6, SE-7, SE-8, SE-9 tour covers strip; sh-11 starter strip no arrows; sh-13 profile lands on Nothing published.
Studio home copy: sh-12 'Signed is on'; sh-14 Draft it with empty text silent; sh-09 bio runs on with counts; sh-07 'Paid on monthly'; sh-15 stand-in AI (not a code fault).
Played wish: qa8 PW3 9px Scroll down; PW7 dead-end not-found/erased pages (add Home link); PW8 Keep it longer pay with bad email (422); PW9; audit7 PW-6 gate first screen, PW-8 ArrowRight, PW-9 counters, PW-10 owambe slow (re-test alone, measure), G0-09 voice pill over text.
Account: A10-A15 (email checks, reload on code screen, Appearance system mode, sign-out flash, Leave without paying stays pending); audit7 ACC-06 Saved feedback, ACC-09 calendar over fields, ACC-11 /w/mine redirect loses id.
Social: S9 prev/next under tab bar at 360, S10 (done in FB10), S11 copy case; audit7 S-07, S-10, S-11, S-12.
Pro: pro-11 booking link message (verify fixed), pro-13 Table cards dead end, pro-14 28px targets; audit7 P7 approve-dates explanation, P8 concierge entry, P9 Set up disabled hint, P10 Escape loses typed name, P12, P13, P14 404 aliases, P15 (in FB03).
Public: P9 footnote capital T, P10 scramble CTA, P11/E13 copper button contrast 3.79, P12, P13 og/robots/sitemap/favicon, P14 footer targets, P15 hero contrast, P16 clock caption; audit7 PS-10 /teams etc 404, PS-12, PS-13 active chip off-screen, PS-14, PS-06 Pass on /terms (legal, owner), SH-3 repeated decorative text for screen readers, SH-4 /studio 404, SH-5 pricing silent on creator plans.
Admin: A6 ban buttons both show, raw 'ban.create'; A7 stray comma, double paging.
Emails: E9 take-down code footer (in FB06), E10 date-reminder says no kind, E11 gather-nudge on open wish, E12 emails-preview crash at resting, S7 receiver-notice wording says 'being shown'.
Maker: G0-10 no name limits, G0-12 SAVED on blank, G0-13 no photo reorder, G0-14 40% off said twice, G0-15 AI buttons under Continue, G0-17; audit7 W6 300 chars, W7 no share on gather, W12, W13, W14, W16, W17, W19 invitation not an occasion, MA-3 welcome back heading, MA-5 chips are anchors, PS-14.
Gather/friend: F3 'The first 0 were added', F4 native email bubble, F5 phone nudge, F6 reaction free text, F7, F8 script-tag console error, F9 double 404, F10 expired receiver link no contact.
Payout: F10 earnings row layout, F11 Looking flash, F12 handle shown twice in review header.
- (V-FB01, LOW, same on base) API payments: a subjectId for a style the payer does not own is accepted (only widens the return path; nothing fulfils on it). Add an ownership check: refuse 422 unless the style belongs to the payer.
- (V-FB01, LOW, same on base) API: a Creator plan bought again while active extends a month and adds 10 credits; the web never offers it then. Decide in sweep: refuse a second buy while active, or keep as a renewal.
- (V-FB01, LOW) web: a late charge.success after a failed line leaves the open sheet showing the failed line until closed; re-read on the next payment poll.
- (V-FB03r2, pre-existing, same on base; priority) API: wish attach does not lock stored_file rows, so sweepUnattached vs a wish attach at 7 days could race and delete a photo just attached. Use the releaseOne/lock pattern from fb03 on the wish attach path.
- (V-FB04r2, LOW) web toasts: stacked toasts 71 px tall spaced 62 px overlap 9 px at 360; space by measured height.
- (V-FB04r2, LOW) API dates: a removed date's id can be claimed by another account's POST with that id; refuse ids that ever belonged to another account (or keep a tombstone for the undo window).
- (V-FB04r2, LOW) web lib/zone.ts maps Etc/GMT+1 etc. to UTC though the server accepts them; pass through zones the server accepts.
- (V-FB04r2, LOW, pre-existing) names: refuse bidi override characters (U+202A-202E, U+2066-2069) in person and business names.
- (V-FB05r2, LOW, not FB05) admin payment sheet shows Wish 'None' for an extra that has a wish.
