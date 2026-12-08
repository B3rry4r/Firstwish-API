# AUDIT7 maker-b: wedding / group / gather link (390x844 light; 360, 1440, dark and teams/other kinds NOT reached: step budget)
Test account. Wedding flow walked to ticket sheet (STOPPED at pay). Group flow walked to "when does it open" (not to ticket). Pics in pics/wish-*.png

ID | sev | where | steps | expected | actual | picture
W1 | HIGH | /app/new?id=..&at=ask-voices-gather (group gather step), Continue | Group > Send-off, add 3 photos, pick question, copy link, as friend add name+picture+words, send; reload owner | Friend contributions count; Continue works, or a reason is given | Continue stays disabled (greyed) with no message until the owner types their own answer in "Add someone". Friend words+picture do not unlock it. Nothing says why | wish-grp-gather-owner3.png
W2 | MED | same step, friend list | after friend sends a picture | Owner sees the friend's picture | Owner sees only text "A picture" with Remove; no thumbnail. Name shown as "Friend" though friend typed "Friend Test" | wish-grp-gather-owner2.png
W3 | MED | preview ("watch" step) of group wish | friend added words+picture; owner added typed answer; open preview | Friend words and picture play in the wish | Preview chapter shows only owner-typed "NGOZI" line; friend words ("I will miss your laugh...") and friend picture not found in page text (verify visually) | wish-grp-last.png
W4 | MED | friend page /g/<token> | open signed-out | Friend sees the question the owner chose ("What will you miss most?") | Page only says "Say something to Ada". Question not shown | wish-grp-friend1.png
W5 | MED | friend page after Send | submit | Next step: add more / make your own wish | Dead end "THANK YOU... You can close this page." No link to Firstwish, no make-one-too | wish-grp-friend3.png
W6 | LOW | friend page textarea | paste 300 chars | stops at 280 | accepts 300 (counter beyond 280); not checked what server does | -
W7 | LOW | gather step | look for share | Share / WhatsApp button | Only "Copy the link" (+ Turn it off, no confirm shown). Link is live on an unpaid, unsealed draft | wish-grp-gather-owner.png
W8 | MED | wedding "Choose the scene" (opening) and style step | pick scene/style | Previews show this wish (Tola & Kunle, wedding) | Scene previews show "It's your day / Happy birthday, Babe / Aisha"; style previews "Aisha & Tunde". Birthday sample copy on a wedding | wish-wed-scene2.png, wish-wed-scene3.png
W9 | MED | wedding "HOW IT ENDS > Choose the scene" | Continue after opening scene | Scene choices | Page says "Each one plays here" and "Choose the scene" but shows only a text box (A LINE UNDER IT). Nothing to choose. Group has 3 ending scenes | wish-wed-ending.png
W10 | MED | wedding date step | pick 3 Dec (past) | Past wedding date blocked or warned for Save the date | Past days selectable, no warning; save-the-date card and "counts down to the wedding day" use the past date | wish-wed-date.png, wish-wed-step13.png
W11 | MED | wedding ticket sheet | Invitation style (Premium) | Clear price | Moment and Keepsake greyed "Not available", yet Keepsake still says "Then a premium style, N2,400, paid after the ticket" (contradiction; style card said "adds N2,400 on a Keepsake"). Signature N12,000 preselected, Pay N12,000 is primary. "40% off until 31 January. It ends on 31 January 2027." repeats itself | wish-wed-next.png
W12 | LOW | wedding chapters step | read copy | Understand "Locked ones" | Copy says "Locked ones make it a save the date" but all toggles are on/off, none locked; "in the order they play" but no reorder. Group version has locked chapter, so copy fits there only | wish-wed-chapters2.png
W13 | LOW | wedding scene list | tap a scene | List stable | Selected scene jumps to first position; last card hidden under sticky Continue | wish-wed-scene3.png
W14 | LOW | occasion step | compare | Same behaviour | Wedding occasion tap auto-advances; Group needs Continue; "SAVED" shown on a blank first screen | wish-grp-3.png
W15 | LOW | photos step | read | Correct grammar | "Add 1 photos to continue"; Remove X is ~28px touch target | wish-wed-step5.png
W16 | LOW | /make | signed in | Footer reflects session | Header says "Open app", footer still "Sign in" | wish-make1.png
W17 | LOW | scene step copy | read | clear | "They all keep the same rule" unexplained | wish-wed-scene.png
W18 | LOW | welcome onboarding | reload mid-way | Progress kept | Name step shown again after reload (name already submitted); no way to skip welcome | -
W19 | LOW | task wording | public /wishes/wedding | Promise "invitation" | App offers Save the date / Our story / Thank-you only; Invitation exists as a style, not an occasion | -
W20 | LOW | sign-in | request code | code sent | "Too many codes asked for. Try again in 1 minute." on first try (shared IP); no countdown shown | wish-signin.png
Not reached: teams/work kind, other kinds, group ticket sheet, desktop 1440, 360, dark mode.
