# DROPPED / DUPLICATE / ALREADY FIXED (one line each)
ALREADY FIXED on branch ccr-91b3ed11-fx445c (checked in code):
- audit7 MA-1, MA-2, ACC-01, S-01, SH-1, W20, SE-10 sign-in lockout message: AuthFlow now counts down (clockWords) and api.ts rewrites 429 with the real Retry-After.
- audit7 PS-01 'WELCOME BACK' on every sign-in landing: no such heading in AuthFlow now.
- audit7 PS-03 20 photos promised flat: copy now comes from the price book (site-book.ts).
- audit7 W1 gather Continue disabled with friend voices: Maker counts gathered voices.
- audit7 W4 friend page does not show the question: Friend.tsx shows v.question.
- audit7 W5 friend page dead end: Friend.tsx now links 'make one for someone'.
- audit7 P4 booking link message and qa8 pro-11: bookingBad handling exists in brand page (verify wording in FB-sweep).
COVERED BY WA1 (merged): audit7 PW-1 end screens without Share/Make one, PW-2 menu actions; qa8 PW-end-card items.
COVERED BY SF1 (in check): audit7 SE-1, SE-2, SE-4 (move, positions); qa8 scenes F1 and F2 (contrast Fix), studio-editor 1 and 2 (layering, order), c5/SE-3 duplicate position if offset is part of SF1; audit7 SE QA bug 2 (not reproduced).
DUPLICATES (merged into the bundle finding): audit7 P1 = qa8 public P4; audit7 P5 = qa8 pro-04; audit7 PS-09 = qa8 P1; audit7 PS-11 = qa8 P7; audit7 PS-04 = qa8 P3; audit7 S-05 = qa8 S8; audit7 S-06 = qa8 S2; audit7 S-02 = qa8 S4; audit7 ACC-07 = qa8 A4; audit7 ACC-08, S-09, W18 = qa8 A1; audit7 W10 = qa8 G0-08; audit7 W9 = qa8 G0-16; audit7 W2 = qa8 gather F2; audit7 PW-3, PW-5 = FB11 PLAY-DESK; qa8 emails E7 = payout F9; qa8 social S10 = S3.
NOT REPRODUCED (qa8): studio-canvas c4, scenes F9, played PW6, pro-05, public P5, gather F1; c1 overlay offset (only the pane covering is kept, in FB19); PW3 cover-name-cropped claim; PW5 portrait dead end (runway and ink-and-wash advance).
NO DEFECT (audit7): ACC-10, SH-2, PW-11, PW-12, P11 (works well), S 'working fine' list, PS 'checked OK' list.
NOT A CODE FAULT: sh-15 stand-in AI answer; audit7 ACC-12 / S-12 refresh reuse is security design (owner decision 8).
TOO BIG, NOT NOW: scenes add/delete/duplicate/reorder (qa8 F8, editor 3) - owner decision 7. audit7 PS-07 Pro plans payable on site and P3 Plan primary button - owner decision 6.
UNVERIFIED audit7 items left to a builder to confirm on branch before fixing: W3 (group preview lacks friend words/picture), W11 (in FB17), ACC-03 tags (in FB04), PW-7 (in FB10), ACC-02 slow loads (measure, not a bug yet).
