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
| V-FB12 | LOW | Stacked pricing table: "Become the next ticket" row shows a PREMIERE label with an empty value; price and struck list price sit at opposite ends of the row (space-between); sample "Back to photographers" pill wraps to two lines at 360. |
| V-FB13 | LOW | Contact email field has no maxLength; subject/body maxLength 200/5500 vs limits 150/5000 (text past 5500 cut silently). |
| V-FB06 | LOW | A take-down code is still sent for a wish that is already taken down (pre-existing). Reference-data spec "seed equals web files" hash drift (SOURCE.json) — pending base check from FB06 r1. |
| V-FB10 | LOW | Seed rewrites house wishes' content.letter/note, kind, occasion (and showing kind/occasion) every deploy; a staff edit to a house letter would be lost (no staff screen edits them today). Add a seed comment or an editedAt guard. |
| V-FB16 | LOW | Renamed non-image .jpg gets "The file is not of the type asked." (confirm step) instead of naming the types; "?" fallback tile contrast 3.26:1 light; focus drops to body after keyboard Remove; Add tile still shows at 6 of 6; no e2e 'remove double tap'. |
| V-FB09 | LOW | A /v1/showing cursor on /me/saved gives 200 empty instead of 422. |
| PROCESS | MED | scripts/stack.sh sets no STANDIN_MAIL_OUTBOX (or an empty dir prefix: a v09 outbox landed at /v09.mail.jsonl, example.test only, safety check stops its removal). Fix stack.sh to write the outbox under the stack's own folder. |
| V-FB14 | LOW | A download address made before downloads are turned off still works for its 10 minutes (same as plain photo addresses). |
| TOOLING | LOW | node scripts/emails-preview.mjs crashes on base (siteMoney reads .replace of undefined, email-layout.js:194). |
| PROCESS | FB21 | Notice prefs are read with PATCH {} (no GET). Add GET /v1/me/notice-prefs at the next registry pass and switch the web to it. |
| LOW | FB15 | A delivered reveal's wish page still shows "Finish this wish" beside DELIVERED (wishes/[id]/page.tsx checks wish.state, not delivered()). Hide it when delivered. |
| LOW | FB15 | Table-cards list uses standOf and now includes sent reveals: check the screen reads right. |
| LOW | FB15 | Dark pictures of the reveal bad-email form and Overview were not taken. |
| LOW-MED | FB11 (pre-existing) | A long single-word name is cut: boarding-pass lead h3 (14 letters at 360/390/1440), before-and-after (35 letters at 360/390), pinboard opening (long name at 360/390), tailored by 3px. Fit or wrap every played-wish name. Do before release if time allows. |
| LOW | FB11 | Reel play/pause is 19-20px when a landscape style is watched in portrait; the ::after tap room does not take taps. |
| LOW | FB11 | check-played-layout flags milestone gift-strip text at 844x390 and 1440 (likely off-centre carousel slides); confirm by eye. |
| LOW | FB07 | Server accepts a style submit without the rights tick (web requires it; Approve stays off). Consider requiring it server-side once old specs are updated. |
| LOW | FB07 | Style line over 120 chars is silently cut to 120 instead of a 422 (web field has maxLength). |
| LOW | FB07 | Public /creators/<handle> style tiles say "A FIRSTWISH STYLE" for a creator's style; check if pre-existing, label should name the creator. |
| LOW | FB20 (pre-existing) | Studio home 'In review since <date>' tag is 217px in a 158px card: page scrolls sideways at 360 (403) and 390 (418). SW1. |
| LOW | SW3 | styles/app-studio.css lines 167, 246, 268, 484, 526, 866, 1081: white text on var(--accent) (3.79:1); use --accent-fill. SW1. |
| LOW | FB19 | Own picture corner drag grows about its vertical centre (top moves); anchor the opposite corner on both axes like text. SW1. |
| LOW | FB19 | g-s grip on pictures, photos and shapes is not capped at the frame (drag +500: bottom 933 on a 693 frame). SW1. |
| LOW | FB19 | Pasting text over the cap rejects the whole paste; trim to what fits instead. SW1. |
| LOW | SW5 | Studio Submit sheet stays light in dark mode. SW1. |
| LOW | SW2 | A 3+ line feed greeting puts .ff-fd-nav 16px over .fa-tabs at 360/390. SW2b. |
| LOW | SW2 (pre-existing) | A malformed % escape in a path (/t/%E0%A4%A, /styles/%E0%A4%A) gives a Next 500 instead of the 404 page. SW2b. |
| LOW | SW2 | PW9: house status shows 3 bars while the letter chapter counts 1/2, 2/2. SW2b (status is sw-names). |
| LOW | SW2 | S-11: /app/styles/aso-ebi shows the whole list instead of the style. SW2b. |
| LOW | SW1 | SE-8: a style name is cut ("TAILORED RE...") in the editor title at 390; a phone cannot see the tooltip. Let the title wrap or shrink. SW2b. |
| LOW | SW1 | sh-11: when the draft limit is full, the starter row and its arrows go dead (inside the fs-off hero). Keep the starters browsable. SW2b. |
| LOW | SW1 | Creator page header repeats the name and handle. SW2b. |
| LOW | SW1 | editor 9 (preview shrinks with ADD open) and c6 (undo not kept across reload): left by lead as design/acceptable. |
| LOW | V-SW2b | The photographer title-card gate shows both WATCH and the "Tap to open" pill. Keep one. |
| LOW | V-SW2b | Reaction cap: the API counts UTF-16 units, the web counts characters, so 31+ emoji get a 422. Count the same way on both sides. |
| LOW | V-SW2b | Creator page: "Follow" shows to a signed-in person until the session resolves. |
| DONE | V-SW2b | reference-data "seed equals web files": SOURCE.json hashes refreshed by the lead after the sw2b merge (no seed rows changed). |
| V-CI-SUITE (9 Dec) | INFO | a mail already claimed in the narrow window between the job's row read and the email-port call can still go out after an erase (nothing stays in the DB) | covered by ERASE-LATE step 2 |
| LOW | V-HOME-RESTORE (9 Dec) | Signed-out /app goes to /sign-in and logs one console 401 (the design goes to /sign-up with no error). Not seen by a person. |
| TOOL | V-HOME-RESTORE (9 Dec) | design-lock compare_structure pairs nodes by heading text, so different data gives false MOVED/TRAIT findings (60 on Home). Pair by a stable key (role + order within the parent), keep the heading as a label only. |
| LOW | HOME-RESTORE-R1 (9 Dec) | Dead leftovers of the removed Home layout still kept because tests assert or import them: `.ff-fd-box` and its media rules, `.ff-fd-show/-stage/-wide/-act` (ShowCard.tsx, `feed` is never true), lib/feed-room.ts (test-sw2b). Retire them together with the test lines (test-feed-fb09, test-sw2, test-sw2b). |
| LOW | V-ERASE-LATE (9 Dec), also on base | A caller that holds a wish lock and then sends with toAccountId (send does lockAccount) can deadlock with an account erase of that same person (reports hidden-claim, relisted, the resting job). The erase is retried and completes; the caller gets a raw database error. Fix at the root one day: account before wish in those callers. |
| LOW | V-ERASE-LATE (9 Dec), also on base | A request that loses a Postgres deadlock (40P01 / P2034) answers with a raw 500. Map it once, in the error filter, to a plain "That did not go through. Try again." with a retry-safe status. |
| LOW | V-DRIFT-FIX-1 (9 Dec) | Focus outline on the showcase docks, chips and "Make one like this" is a dark brown (2px rgb(135,81,15)) that is weak on the black dock. Use the design's focus colour for dark surfaces. |
| CHECK | V-DRIFT-FIX-1 (9 Dec) | scripts/check-played-layout.mjs on 4 styles x 12 cells: 27 of 48 clean; the failing cells are text-fit variants (first14 / word35 / normal, e.g. noir and banter heading "You stay"). Not re-run on base. REGRESSION-SWEEP must settle it after STUDIO-TEXT merges (same engine file, lib/engine/fit-words.ts). |
| LOW | V-DRIFT-FIX-2A (9 Dec) | A wish sealed through the API with fewer than 6 photos cannot pass the photos step of the maker's edit mode ("Add 3 more photos to continue"). Makers cannot seal like that; edge only. In edit mode the least is the smaller of the kind's least and what the wish was sealed with. |
| LOW | V-DRIFT-FIX-2A (9 Dec), also on base | "FW-HOUSE-<slug>" (the house wish number) is in the hidden page data of /showing (43 times) and /styles/[slug] (once) because the public GET /v1/showing list carries `no`. Nothing private. Leave `no` off the public list for house wishes, or off the page data. |
| MED -> TASK | V-DRIFT-FIX-2A + V-ERASE-LATE (9 Dec), also on base | Lock order: the receiver's open (markOpened) and every other writer that holds a wish row and then locks an account (through the mail sender) breaks the server's one order (account, then wish). Cut as task LOCK-ORDER (T2); the two LOW rows above about toAccountId senders and the raw 500 on a deadlock victim belong to it. |
| LOW | V-DRIFT-FIX-2A re-check (9 Dec), also on base | The least number of photos for a kind (photoLeastOf, wishes.service.ts:480) is enforced only by the web maker: neither the seal nor the sealed edit refuses a wish with fewer. Enforce it in the shared seal check (assertSealable) once the owner's numbers are confirmed. |
| CHECK | V-DRIFT-FIX-2A re-check (9 Dec) | Not tested: a QR card row after a sealed edit (the verifier could not create the row). The code does not touch it and the link is pinned by the spec; walk it once in the regression sweep. Also owed there: the maker on the merged head for a NEW wish to the pay step, a draft, and a paid draft (the verifier read the code but did not walk the base in a browser). |
| TEST | Page-one readers of shared lists (the HC2 class: pass until another spec adds rows). Follow the cursor or filter to own rows: showing/tests/api-base-4-staff.spec.ts:38; staff-accounts/tests/api-base-4-team.spec.ts:52; screening-results/tests/screening-results.contract.spec.ts:102; moderation/tests/moderation.contract.spec.ts:241-242; staff-reads/tests/staff-reads.spec.ts:448 (jobs list, status=dead, clock-based ids). Safe already (filtered by name or q): concierge api-base-8-staff:205, support.spec:393. | CI-INT6 hand-back, 9 Dec | test-only, T0 bundle |
