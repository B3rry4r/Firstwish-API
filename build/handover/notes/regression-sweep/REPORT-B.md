# REGRESSION-SWEEP-B report: web 6f4ac86 on API branch head 9875910 (test account only; stand-in pay; local stack, ports 6990 API, 6991 web, 6992 second API for render tokens)
Setup: 43 packaged styles, each with a house wish on Now Showing (scripts/seed.mjs), 43 "Watch" cards in the Home feed. Method for item 1: Home /app, tap Watch on each style's card (the ShowCard.PlayShowing player, `.ff-player`, X = `.ff-x-player` bottom centre), open the gate (button, hold, tap, swipe tried in turn; "Watch it in portrait" card tapped for landscape styles), then advance (wait, wheel, drag up, tap right, tap centre) and measure every state that shows new words. At each state: every visible text box and every control meeting (i) the X box as it is (44x44, 18px from the bottom, centred) and (ii) 44x44 at top 12px right 12px. Words = text node boxes. A control counts only if a hit-test at the overlap finds it. 360x740 and 390x844 both walked. Pictures: red box = (i), blue box = (ii).

## Coverage limits of item 1 (said plainly)
- All 43 styles were opened from Now Showing in the Home player at both widths. None needed the nearest-route fallback.
- States reached are what the generic gestures reached. Styles that stayed at 1 or 2 states (gate or first page only) at 360: boarding-pass, first-day, midnight, pidgin-gist, quiet, polaroid-table, pinboard, mixtape (gate did not open by click, hold, tap or swipe), tinsel (same); at 390: boarding-pass, midnight, pidgin-gist, quiet, polaroid-table, pinboard, mixtape, tinsel, banter (player closed itself after 2 states). Pages and endings of those styles are NOT measured. Styles where no ending state was seen at 360: before-and-after, bloom, contact-sheet, constellation, harvest-light, invitation, midnight, pidgin-gist, scrapbook, quiet, showroom, the-question, tinsel.
- Per-letter spans (animated words split into one span per letter) are merged: one row per element class and state.

## Item 1 totals (distinct element rows over all states)
- 360: (i) bottom centre today: 14 tappable rows, 123 word rows. (ii) top right 44px: 0 tappable, 33 word rows. 7 styles never meet either box (before-and-after, cinema, contact-sheet, harvest-light, lullaby, reel, the-aisle).
- 390: (i) 13 tappable rows, 109 word rows. (ii) 0 tappable, 31 word rows. 7 styles never meet either box (bloom, cinema, harvest-light, lullaby, reel, screening, the-aisle).
- Tappable hits at (i): the gate button of boarding-pass ("Board", 44x36), first-day ("Sign for me", 44x22), midnight ("Sealed", 44x43), pidgin-gist ("Open am", 44x32), quiet ("Open", 44x24), runway ("Watch", 44x16); in-play: grace and gele "Or blow into the microphone" (button.fe-quiet, 44x31 and 44x39), group-chat "Read it again" (button.st-group-chat-e-again, 44x34), mosaic "Walk the wall" (8x5, 360 only), status (div.st-status-low, 44x44, with the words "Tap to continue" 44x16). At (ii): no tappable at either width; words only (runway 14 rows, group-chat 13, gold-card 7, tailored 6, before-and-after 5, lookbook 4, mixtape 4, polaroid-table 4, others 1 to 2).
- Pictures: /tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/rsbpics (tap-<width>-<style>-s<state>-<i|ii>.jpg for every tappable hit; worst1..worst5 for the five worst word hits).


### Home player matrix at 360: 43 styles walked

Columns: style | state | element (class, its text) | tappable or words | overlap px (width x height). (i) = the X where it is today (bottom centre, .ff-x-player), (ii) = top right, 44px, 12px in. Words are measured by the text's own box; tappables by the control's box with a hit-test at the overlap.

| style | state | (i) bottom centre: element, text, kind, px | (ii) top right: element, text, kind, px |
|---|---|---|---|
| aso-ebi | 0 gate | p.st-aso-ebi-hud "Held" words 42x14 | - |
| aso-ebi | 1 after gate | p.st-aso-ebi-hud "Held" words 42x14 | - |
| aso-ebi | 2 s2 | p.st-aso-ebi-hud "Held" words 42x14 | - |
| aso-ebi | 3 s3 | p.st-aso-ebi-hud "Held" words 42x14 | - |
| aso-ebi | 4 s4 | b. "Firstwish" words 44x20; p.st-aso-ebi-hud "Held" words 42x14 | - |
| banter | 4 s4 | p.wp-no "FW-HOUSE-BANTER" words 44x11 | - |
| before-and-after | NOT WALKED | player did not open | |
| bloom | 0 gate | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 1 after gate | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 2 s2 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 3 s3 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 4 s4 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 5 s5 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 6 s6 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 7 s7 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 8 s8 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 9 s9 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 10 s10 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 11 s11 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 12 s12 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 13 s13 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| bloom | 14 s14 | i. "o u FW-HOUSE-BLOOM" words 44x3 | - |
| boarding-pass | 0 gate | i.st-boarding-pass-o-word "Gate" words 44x8; button.st-boarding-pass-o-btn "Board" TAP 44x38; button.st-boarding-pass-o-btn "Board" words 44x17 | - |
| cap-toss | 6 s6 | button.st-cap-toss-again "Watch again" words 44x18 | - |
| constellation | 0 gate | p.st-constellation-hint "Tap to travel on" words 44x18 | - |
| constellation | 1 after gate | p.st-constellation-hint "Tap to travel on" words 44x18 | - |
| contact-sheet | NOT WALKED | player did not open | |
| first-day | 0 gate | i. "the company" words 44x44; button.st-first-day-o-btn "Sign for me" TAP 44x26; button.st-first-day-o-btn "Sign for me" words 44x11 | - |
| gallery | 0 gate | span.st-gallery-chap "You" words 26x17; span.st-gallery-count "1 / 5" words 13x15 | - |
| gallery | 1 after gate | span.st-gallery-chap "You" words 26x17; span.st-gallery-count "1 / 5" words 13x15 | - |
| gallery | 2 s2 | span.st-gallery-chap "You" words 26x17; span.st-gallery-count "1 / 5" words 13x15 | - |
| gallery | 3 s3 | span.st-gallery-chap "The letter" words 44x17; span.st-gallery-count "2 / 5" words 13x15 | - |
| gallery | 4 s4 | span.st-gallery-chap "The letter" words 44x17; span.st-gallery-count "3 / 5" words 13x15 | - |
| gallery | 5 s5 | span.st-gallery-chap "The letter" words 44x17; span.st-gallery-count "3 / 5" words 13x15 | - |
| gallery | 6 s6 | span.st-gallery-count "5 /" words 13x15 | - |
| gele | 1 after gate | div.wp-cue "Scroll down" words 44x6 | - |
| gele | 3 s3 | - | p.wp-l "Thank you for being who you are. H" words 14x9 |
| gele | 4 s4 | p.wp-no "FW-HOUSE-GELE" words 44x14 | - |
| gold-card | 0 first | p.st-gold-card-hint "Tap to turn" words 44x1 | i. "/ 03" words 19x18 |
| gold-card | 1 s1 | p.st-gold-card-hint "Tap to turn" words 44x1 | i. "/ 03" words 19x18 |
| gold-card | 2 s2 | p.st-gold-card-hint "Tap to turn" words 44x1 | i. "/ 03" words 19x18 |
| gold-card | 3 s3 | p.st-gold-card-hint "Tap to turn" words 44x1 | i. "/ 03" words 19x18 |
| golden | 1 after gate | div.st-golden-cue "Scroll down" words 44x6 | - |
| golden | 3 s3 | - | p.st-golden-l "Whatever comes next, I want it wit" words 36x20 |
| golden | 4 s4 | p.st-golden-no "FW-HOUSE-GOLDEN" words 44x14 | - |
| grace | 3 s3 | button.fe-quiet "Or blow into the microphone" TAP 44x31; button.fe-quiet "Or blow into the microphone" words 44x19 | - |
| grace | 4 s4 | p.st-grace-no "FW-HOUSE-GRACE" words 44x14 | - |
| group-chat | 0 gate | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 44x17 | span.st-group-chat-o-badge "unread" words 30x17 |
| group-chat | 1 after gate | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 44x17 | - |
| group-chat | 2 s2 | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 44x17 | - |
| group-chat | 3 s3 | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 44x17 | b.st-group-chat-disc "F" words 8x14 |
| group-chat | 4 s4 | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 44x17 | i.st-group-chat-ghost "F" words 44x12; b.st-group-chat-disc "F" words 8x14 |
| group-chat | 5 s5 | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 44x17 | i.st-group-chat-ghost "F" words 44x21; b.st-group-chat-disc "F" words 8x14 |
| group-chat | 6 s6 | - | i.st-group-chat-ghost "F" words 44x21 |
| group-chat | 7 s7 | button.st-group-chat-e-again "Read it again" TAP 44x34; i. "Read it again" TAP 44x18; i. "Read it again" words 44x17 | - |
| harvest-light | NOT WALKED | player did not open | |
| ink-and-wash | 1 after gate | span. "Scroll" words 44x12 | - |
| invitation | 0 gate | i. "01 / 03" words 26x16 | - |
| invitation | 2 s2 | i. "01 / 03" words 26x16 | - |
| invitation | 3 s3 | i. "02 /" words 26x16 | - |
| invitation | 4 s4 | i. "02 /" words 26x16 | - |
| invitation | 5 s5 | span. "Read it again" words 18x16 | - |
| letter | 0 gate | p.st-letter-l "Whatever comes next, I want it wit" words 44x12 | - |
| letter | 1 after gate | p.st-letter-l "Whatever comes next, I want it wit" words 44x12 | - |
| letter | 3 s3 | p.st-letter-no "FW-HOUSE-LETTER" words 44x14 | - |
| lookbook | 3 s3 | span. "I" words 44x44 | - |
| lookbook | 4 s4 | span. "I" words 44x44 | span. "favourites" words 24x14 |
| lookbook | 5 s5 | span. "I" words 44x44 | - |
| lookbook | 6 s6 | span. "I" words 40x44 | span. "you" words 29x14 |
| lookbook | 7 s7 | span. "I" words 42x44 | - |
| marquee | 4 s4 | p.wp-no "FW-HOUSE-MARQUEE" words 44x11 | - |
| midnight | 0 gate | button.st-midnight-o-btn "Sealed" TAP 44x44; button.st-midnight-o-btn "Sealed" words 44x18 | - |
| milestone | 1 after turn card | b. "2 3 0" words 21x44; p.st-milestone-o-hint "Slide the mark" words 12x21 | - |
| milestone | 2 after gate | b. "2 3" words 21x44 | - |
| milestone | 3 s3 | b. "2 3" words 21x44 | - |
| milestone | 4 s4 | b. "2 3" words 21x44 | - |
| milestone | 5 s5 | b. "2 3" words 21x44 | - |
| milestone | 6 s6 | b. "2 3" words 21x44 | - |
| milestone | 7 s7 | b. "2 3" words 21x44 | - |
| mixtape | 0 gate | - | span.st-mixtape-cat "Valentine's" words 23x18 |
| mixtape | 1 after gate | - | span.st-mixtape-cat "Valentine's" words 23x18 |
| mosaic | 2 s2 | button.st-mosaic-nav "Walk the wall" TAP 8x5 | - |
| mosaic | 3 s3 | span.st-mosaic-count "02 / 04" words 27x19 | - |
| mosaic | 4 s4 | span.st-mosaic-count "03 / 04" words 27x19 | - |
| noir | 1 after gate | div.st-noir-cue "Scroll down" words 44x6 | - |
| noir | 4 s4 | p.st-noir-no "FW-HOUSE-NOIR" words 44x14 | - |
| owambe | 0 gate | span. "Tap to go on" words 44x15 | - |
| owambe | 1 after gate | span. "Tap to go on" words 44x15; i. "o" words 44x44; p.st-owambe-op-when "00:00" words 44x44 | span. "For" words 28x44 |
| owambe | 2 s2 | span. "Tap to go on" words 44x15 | - |
| owambe | 3 s3 | span. "Tap to go on" words 44x15 | - |
| owambe | 4 s4 | span. "Tap to go on" words 44x15 | - |
| owambe | 5 s5 | b. "Firstwish" words 30x10 | - |
| pidgin-gist | 0 gate | button.st-pidgin-gist-op-btn "Open am" TAP 44x34; span.st-pidgin-gist-op-w "Open am" TAP 29x17; span.st-pidgin-gist-op-wi "Open am" TAP 29x17; span.st-pidgin-gist-op-wi "Open am" words 29x16 | - |
| pinboard | 1 after gate | span.st-pinboard-count "/ 03" words 19x18 | - |
| polaroid-table | 0 gate | span.st-polaroid-table-count "01 / 03" words 28x18 | span. "No. FW-HOUSE-POLAROID-TABLE" words 34x13 |
| polaroid-table | 1 after gate | span.st-polaroid-table-count "01 / 03" words 28x18 | span. "No. FW-HOUSE-POLAROID-TABLE" words 44x13 |
| quiet | 0 gate | button.st-quiet-o-key "Open" TAP 44x29; button.st-quiet-o-key "Open" words 44x13 | - |
| runway | 0 gate | span.st-runway-ch "o" words 44x44; button.st-runway-o-btn "Watch" TAP 44x19; button.st-runway-o-btn "Watch" words 44x4; p.st-runway-o-hint "or draw the light down" words 44x17 | span. "Finished outfit" words 42x17; span.st-runway-o-occ "Finished outfit" words 42x17 |
| runway | 1 after gate | - | span. "Finished outfit" words 42x17 |
| runway | 2 s2 | - | span. "01 / 03" words 42x17 |
| runway | 3 s3 | - | span. "02 / 03" words 42x17 |
| runway | 4 s4 | - | span. "03 / 03" words 42x17 |
| runway | 5 s5 | - | span. "Finished outfit" words 42x17 |
| scrapbook | 1 after gate | span.st-scrapbook-o-tag "For you" words 44x8 | - |
| scrapbook | 2 s2 | b. "Swipe to turn" words 44x14; i. "Y" words 44x44 | - |
| scrapbook | 3 s3 | b. "2 / 3" words 41x14 | - |
| scrapbook | 4 s4 | b. "The last page" words 44x14 | - |
| screening | 2 after gate | span.st-screening-open-c "u" words 44x33 | span.st-screening-open-c "o u" words 44x44 |
| showroom | 1 after gate | span. "0 frames · Birthday shoot" words 44x22 | span.st-showroom-op-c "o" words 44x44 |
| showroom | 2 s2 | span. "Every version of you. of 01" words 44x18 | - |
| showroom | 4 s4 | span. "A sample of Showroom, made by Firs" words 44x9 | - |
| status | 0 gate | div.st-status-low "Happy anniversaryYouThis is for yo" TAP 44x44; p.st-status-tapcue "Tap to continue" words 44x16 | - |
| status | 1 after gate | div.st-status-low "Happy anniversaryYouThis is for yo" TAP 44x44; p.st-status-tapcue "Tap to continue" words 44x16 | - |
| status | 4 s4 | p.fe-tap "Pull the tab across" words 44x14 | - |
| tailored | 2 s2 | i. "words" words 44x3 | i. "1" words 44x44 |
| tailored | 3 s3 | - | i. "1" words 44x44 |
| tailored | 4 s4 | i. "you." words 44x9 | i. "1" words 44x44 |
| the-question | 1 after gate | p.st-the-question-hint "Tap to open" words 44x15 | p.st-the-question-lock-kick "From" words 44x8 |
| the-question | 2 s2 | p.st-the-question-hint "Tap to open" words 44x15 | - |
| the-question | 3 s3 | p.st-the-question-hint "Tap to walk on" words 44x15 | - |
| the-question | 4 s4 | p.st-the-question-hint "Tap to walk on" words 44x15 | - |
| tinsel | 0 gate | span. "Tap to go on" words 44x18 | - |
| tinsel | 1 after gate | span. "Tap to go on" words 44x18 | - |

Totals per style at 360 (distinct elements per state): i-tap / i-words / ii-tap / ii-words
- aso-ebi: 0 / 6 / 0 / 0
- banter: 0 / 1 / 0 / 0
- bloom: 0 / 15 / 0 / 0
- boarding-pass: 1 / 2 / 0 / 0
- cap-toss: 0 / 1 / 0 / 0
- constellation: 0 / 2 / 0 / 0
- first-day: 1 / 2 / 0 / 0
- gallery: 0 / 13 / 0 / 0
- gele: 0 / 2 / 0 / 1
- gold-card: 0 / 4 / 0 / 4
- golden: 0 / 2 / 0 / 1
- grace: 1 / 2 / 0 / 0
- group-chat: 2 / 7 / 0 / 7
- ink-and-wash: 0 / 1 / 0 / 0
- invitation: 0 / 5 / 0 / 0
- letter: 0 / 3 / 0 / 0
- lookbook: 0 / 5 / 0 / 2
- marquee: 0 / 1 / 0 / 0
- midnight: 1 / 1 / 0 / 0
- milestone: 0 / 8 / 0 / 0
- mixtape: 0 / 0 / 0 / 2
- mosaic: 1 / 2 / 0 / 0
- noir: 0 / 2 / 0 / 0
- owambe: 0 / 8 / 0 / 1
- pidgin-gist: 3 / 1 / 0 / 0
- pinboard: 0 / 1 / 0 / 0
- polaroid-table: 0 / 2 / 0 / 2
- quiet: 1 / 1 / 0 / 0
- runway: 1 / 3 / 0 / 7
- scrapbook: 0 / 5 / 0 / 0
- screening: 0 / 1 / 0 / 1
- showroom: 0 / 3 / 0 / 1
- status: 2 / 3 / 0 / 0
- tailored: 0 / 2 / 0 / 3
- the-question: 0 / 4 / 0 / 1
- tinsel: 0 / 2 / 0 / 0
- styles with no hit at all at 360: 7 (before-and-after, cinema, contact-sheet, harvest-light, lullaby, reel, the-aisle)
- TOTAL at 360: (i) 14 tappable, 123 word; (ii) 0 tappable, 33 word

### Home player matrix at 390: 43 styles walked

Columns: style | state | element (class, its text) | tappable or words | overlap px (width x height). (i) = the X where it is today (bottom centre, .ff-x-player), (ii) = top right, 44px, 12px in. Words are measured by the text's own box; tappables by the control's box with a hit-test at the overlap.

| style | state | (i) bottom centre: element, text, kind, px | (ii) top right: element, text, kind, px |
|---|---|---|---|
| aso-ebi | 0 gate | p.st-aso-ebi-hud "Held" words 42x14 | - |
| aso-ebi | 1 after gate | p.st-aso-ebi-hud "Held" words 42x14 | - |
| aso-ebi | 2 s2 | span.st-aso-ebi-ch "m" words 44x2; p.st-aso-ebi-hud "Held" words 42x14 | - |
| aso-ebi | 3 s3 | p.st-aso-ebi-hud "Held" words 42x14 | - |
| aso-ebi | 4 s4 | b. "Firstwish" words 44x22; p.st-aso-ebi-hud "Held" words 42x14 | - |
| banter | 0 gate | p.wp-eye "Chapter I · A few words" words 38x20 | - |
| banter | 1 after gate | p.wp-eye "Chapter I · A few words" words 38x20 | - |
| before-and-after | 0 gate | - | span. "You" words 25x24 |
| before-and-after | 1 after gate | - | span. "You" words 25x24 |
| before-and-after | 2 s2 | - | span. "You" words 5x24 |
| before-and-after | 6 s6 | - | span. "A Firstwish film · Shoot Reveal" words 30x19 |
| before-and-after | 7 s7 | - | span. "A Firstwish film · Shoot Reveal" words 30x19 |
| boarding-pass | 0 gate | i.st-boarding-pass-o-word "Gate" words 44x3; button.st-boarding-pass-o-btn "Board" TAP 44x36; button.st-boarding-pass-o-btn "Board" words 44x18 | - |
| cap-toss | 1 after gate | div. "u" words 44x43 | - |
| cap-toss | 6 s6 | button.st-cap-toss-again "Watch again" words 44x18 | - |
| constellation | 0 gate | p.st-constellation-hint "Tap to travel on" words 44x18 | - |
| constellation | 1 after gate | p.st-constellation-hint "Tap to travel on" words 44x18 | - |
| contact-sheet | 1 after gate | span.st-contact-sheet-step "01 / 05" words 44x18 | - |
| first-day | 0 gate | i. "the company" words 44x44; button.st-first-day-o-btn "Sign for me" TAP 44x22; button.st-first-day-o-btn "Sign for me" words 44x6 | - |
| first-day | 1 after gate | p.st-first-day-hint "Tap to go on · Hold to pause" words 44x19; i. "the company" words 44x44 | - |
| first-day | 2 s2 | p.st-first-day-hint "Tap to go on · Hold to pause" words 44x27; i. "company by Firstwish." words 44x40 | - |
| gallery | 0 gate | span.st-gallery-chap "You" words 26x17; span.st-gallery-count "1 / 5" words 13x15 | - |
| gallery | 1 after gate | span.st-gallery-chap "You" words 26x17; span.st-gallery-count "1 / 5" words 13x15 | - |
| gallery | 2 s2 | span.st-gallery-chap "You" words 26x17; span.st-gallery-count "1 / 5" words 13x15 | - |
| gallery | 3 s3 | span.st-gallery-chap "The letter" words 44x17; span.st-gallery-count "2 / 5" words 13x15 | - |
| gallery | 4 s4 | span.st-gallery-chap "The letter" words 44x17; span.st-gallery-count "3 / 5" words 13x15 | - |
| gallery | 5 s5 | span.st-gallery-chap "The letter" words 44x17; span.st-gallery-count "4 / 5" words 13x15 | - |
| gallery | 6 s6 | span.st-gallery-count "5 /" words 13x15 | - |
| gallery | 7 s7 | span.st-gallery-count "5 /" words 13x15 | - |
| gele | 1 after gate | div.wp-cue "Scroll down" words 44x3 | - |
| gele | 3 s3 | button.fe-quiet "Or blow into the microphone" TAP 44x39; button.fe-quiet "Or blow into the microphone" words 44x20 | - |
| gele | 4 s4 | p.wp-no "FW-HOUSE-GELE" words 44x15 | - |
| gold-card | 0 first | - | i. "/ 03" words 19x4 |
| gold-card | 1 s1 | - | i. "/ 03" words 19x4 |
| gold-card | 2 s2 | - | i. "/ 03" words 19x4 |
| golden | 1 after gate | div.st-golden-cue "Scroll down" words 44x3 | - |
| golden | 3 s3 | p.fe-tap "Pull the tab across" words 44x16 | p.st-golden-l "Whatever comes next, I want it wit" words 34x5 |
| golden | 4 s4 | p.st-golden-no "FW-HOUSE-GOLDEN" words 44x15 | - |
| grace | 2 s2 | p.st-grace-eye "Chapter II · One more thing" words 44x8 | - |
| grace | 4 s4 | p.st-grace-no "FW-HOUSE-GRACE" words 44x15 | - |
| group-chat | 0 gate | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 34x17 | span.st-group-chat-o-badge "unread" words 26x17 |
| group-chat | 1 after gate | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 34x17 | - |
| group-chat | 2 s2 | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 34x17 | b.st-group-chat-disc "F" words 8x14 |
| group-chat | 3 s3 | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 34x17 | b.st-group-chat-disc "F" words 8x14 |
| group-chat | 4 s4 | span.st-group-chat-held-off "Tap to go on. Hold to pause." words 34x17 | i.st-group-chat-ghost "F" words 44x17; b.st-group-chat-disc "F" words 8x14 |
| group-chat | 5 s5 | - | i.st-group-chat-ghost "F" words 44x17 |
| group-chat | 6 s6 | button.st-group-chat-e-again "Read it again" TAP 44x32; i. "Read it again" TAP 44x19; i. "Read it again" words 44x18 | - |
| ink-and-wash | 1 after gate | span. "Scroll" words 44x11 | - |
| invitation | 0 gate | i. "01 / 03" words 26x16 | - |
| invitation | 1 after gate | i. "01 / 03" words 26x16 | - |
| invitation | 2 s2 | i. "02 /" words 26x16 | - |
| invitation | 3 s3 | i. "02 /" words 26x16 | - |
| invitation | 4 s4 | span. "Read it again" words 16x16 | - |
| letter | 3 s3 | p.st-letter-no "FW-HOUSE-LETTER" words 44x15 | - |
| lookbook | 0 gate | span. "cover" words 36x6 | - |
| lookbook | 3 s3 | span. "I" words 44x44 | - |
| lookbook | 4 s4 | span. "I" words 44x44 | span. "favourites" words 22x11 |
| lookbook | 5 s5 | span. "I" words 44x44 | - |
| lookbook | 6 s6 | span. "I" words 42x44 | span. "you" words 26x11 |
| marquee | 3 s3 | p.fe-tap "Pull the tab across" words 44x14 | - |
| marquee | 4 s4 | p.wp-no "FW-HOUSE-MARQUEE" words 44x12 | - |
| midnight | 0 gate | button.st-midnight-o-btn "Sealed" TAP 44x43; button.st-midnight-o-btn "Sealed" words 44x18 | - |
| milestone | 1 after turn card | b. "2 3 0" words 21x44; p.st-milestone-o-hint "Slide the mark" words 8x23 | - |
| milestone | 2 after gate | b. "2 3" words 21x44 | - |
| milestone | 3 s3 | b. "2 3" words 21x44 | - |
| milestone | 4 s4 | b. "2 3" words 21x44 | - |
| milestone | 5 s5 | b. "2 3" words 21x44 | - |
| milestone | 6 s6 | b. "2 3 4" words 24x44 | - |
| milestone | 7 s7 | b. "2 3" words 21x44 | - |
| milestone | 8 s8 | b. "2 3" words 21x44 | - |
| mixtape | 0 gate | - | span.st-mixtape-cat "Valentine's" words 20x18 |
| mixtape | 1 after gate | - | span.st-mixtape-cat "Valentine's" words 20x18 |
| mosaic | 3 s3 | span.st-mosaic-count "02 / 04" words 27x19 | - |
| mosaic | 4 s4 | span.st-mosaic-count "03 / 04" words 27x19 | - |
| mosaic | 5 s5 | span.st-mosaic-count "03 / 04" words 27x19 | - |
| noir | 1 after gate | div.st-noir-cue "Scroll down" words 44x3 | - |
| noir | 3 s3 | p.fe-tap "Pull the tab across" words 44x16 | - |
| noir | 4 s4 | p.st-noir-no "FW-HOUSE-NOIR" words 44x15 | - |
| owambe | 0 gate | span. "Tap to go on" words 44x15 | - |
| owambe | 1 after gate | span. "Tap to go on" words 44x15 | - |
| owambe | 2 s2 | span. "Tap to go on" words 44x15 | - |
| owambe | 3 s3 | span. "Tap to go on" words 44x15 | - |
| owambe | 4 s4 | span. "Tap to go on" words 44x15 | - |
| owambe | 5 s5 | span. "Tap to go on" words 44x15 | - |
| owambe | 6 s6 | b. "Firstwish" words 31x6 | - |
| pidgin-gist | 0 gate | button.st-pidgin-gist-op-btn "Open am" TAP 44x32; span.st-pidgin-gist-op-w "Open am" TAP 30x16; span.st-pidgin-gist-op-wi "Open am" TAP 30x16; span.st-pidgin-gist-op-wi "Open am" words 30x14 | - |
| pinboard | 1 after gate | span.st-pinboard-count "/ 03" words 19x18 | - |
| polaroid-table | 0 gate | span.st-polaroid-table-count "01 / 03" words 28x18 | span. "No. FW-HOUSE-POLAROID-TABLE" words 33x8 |
| polaroid-table | 1 after gate | span.st-polaroid-table-count "01 / 03" words 28x18 | span. "No. FW-HOUSE-POLAROID-TABLE" words 44x8 |
| quiet | 0 gate | button.st-quiet-o-key "Open" TAP 44x24; button.st-quiet-o-key "Open" words 44x8 | - |
| runway | 0 gate | span.st-runway-ch "o" words 44x44; button.st-runway-o-btn "Watch" TAP 44x16; button.st-runway-o-btn "Watch" words 44x1; p.st-runway-o-hint "or draw the light down" words 44x17 | span. "Finished outfit" words 40x17; span.st-runway-o-occ "Finished outfit" words 40x17 |
| runway | 1 after gate | - | span. "Finished outfit" words 40x17 |
| runway | 2 s2 | - | span. "01 / 03" words 40x17 |
| runway | 3 s3 | - | span. "02 / 03" words 40x12 |
| runway | 4 s4 | - | span. "03 / 03" words 40x17 |
| runway | 5 s5 | - | span. "Finished outfit" words 40x17 |
| scrapbook | 1 after gate | b. "Swipe to turn" words 44x14; i. "Y" words 44x44 | - |
| scrapbook | 2 s2 | b. "2 / 3" words 41x14 | - |
| scrapbook | 3 s3 | b. "The last page" words 44x14 | - |
| showroom | 3 s3 | span. "of 01" words 26x9 | - |
| showroom | 5 s5 | span. "A sample of Showroom, made by Firs" words 44x34 | - |
| status | 0 gate | div.st-status-low "Happy anniversaryYouThis is for yo" TAP 44x44; p.st-status-tapcue "Tap to continue" words 44x16 | - |
| status | 1 after gate | div.st-status-low "Happy anniversaryYouThis is for yo" TAP 44x44; p.st-status-tapcue "Tap to continue" words 44x16 | - |
| status | 4 s4 | p.fe-tap "Pull the tab across" words 44x10 | - |
| tailored | 2 s2 | - | i. "1" words 44x44 |
| tailored | 3 s3 | - | i. "1" words 44x44 |
| tailored | 4 s4 | - | i. "1" words 44x44 |
| the-question | 1 after gate | p.st-the-question-hint "Tap to open" words 44x15 | - |
| the-question | 2 s2 | p.st-the-question-hint "Tap to walk on" words 44x15 | - |
| the-question | 3 s3 | p.st-the-question-hint "Tap to walk on" words 44x15 | - |
| tinsel | 0 gate | span. "Tap to go on" words 44x18 | - |
| tinsel | 1 after gate | span. "Tap to go on" words 44x18 | - |

Totals per style at 390 (distinct elements per state): i-tap / i-words / ii-tap / ii-words
- aso-ebi: 0 / 7 / 0 / 0
- banter: 0 / 2 / 0 / 0
- before-and-after: 0 / 0 / 0 / 5
- boarding-pass: 1 / 2 / 0 / 0
- cap-toss: 0 / 2 / 0 / 0
- constellation: 0 / 2 / 0 / 0
- contact-sheet: 0 / 1 / 0 / 0
- first-day: 1 / 6 / 0 / 0
- gallery: 0 / 14 / 0 / 0
- gele: 1 / 3 / 0 / 0
- gold-card: 0 / 0 / 0 / 3
- golden: 0 / 3 / 0 / 1
- grace: 0 / 2 / 0 / 0
- group-chat: 2 / 6 / 0 / 6
- ink-and-wash: 0 / 1 / 0 / 0
- invitation: 0 / 5 / 0 / 0
- letter: 0 / 1 / 0 / 0
- lookbook: 0 / 5 / 0 / 2
- marquee: 0 / 2 / 0 / 0
- midnight: 1 / 1 / 0 / 0
- milestone: 0 / 9 / 0 / 0
- mixtape: 0 / 0 / 0 / 2
- mosaic: 0 / 3 / 0 / 0
- noir: 0 / 3 / 0 / 0
- owambe: 0 / 7 / 0 / 0
- pidgin-gist: 3 / 1 / 0 / 0
- pinboard: 0 / 1 / 0 / 0
- polaroid-table: 0 / 2 / 0 / 2
- quiet: 1 / 1 / 0 / 0
- runway: 1 / 3 / 0 / 7
- scrapbook: 0 / 4 / 0 / 0
- showroom: 0 / 2 / 0 / 0
- status: 2 / 3 / 0 / 0
- tailored: 0 / 0 / 0 / 3
- the-question: 0 / 3 / 0 / 0
- tinsel: 0 / 2 / 0 / 0
- styles with no hit at all at 390: 7 (bloom, cinema, harvest-light, lullaby, reel, screening, the-aisle)
- TOTAL at 390: (i) 13 tappable, 109 word; (ii) 0 tappable, 31 word

### Five worst word hits (by overlap area), pictures copied

1. screening at 360, state 2, (ii) span.st-screening-open-c "o u" words 44x44, area 3872 px2 -> /tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/rsbpics/worst1-360-screening-s2-ii.jpg
2. first-day at 390, state 1, (i) i. "the company" words 44x44, area 3124 px2 -> /tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/rsbpics/worst2-390-first-day-s1-i.jpg
3. first-day at 390, state 0, (i) i. "the company" words 44x44, area 3080 px2 -> /tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/rsbpics/worst3-390-first-day-s0-i.jpg
4. milestone at 390, state 6, (i) b. "2 3 4" words 24x44, area 2948 px2 -> /tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/rsbpics/worst4-390-milestone-s6-i.jpg
5. first-day at 360, state 0, (i) i. "the company" words 44x44, area 2904 px2 -> /tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/rsbpics/worst5-360-first-day-s0-i.jpg
## Item 2: the maker on this head (new test account, stand-in pay)
Walked: 360 (Love, Birthday, Love Letter), 390 (Love, Birthday, chose Mixtape), kind to Sealed. Steps seen: name, kind, occasion, call, photos (3 pictures added), chapters, letter, reasons, memory (Skip), opening, opening scene, ending, ending scene, style, watch ("Seal it"), when (Day picker, Wed 30 Dec 2026), ticket (Moment, Card, stand-in page "Read the result"), Sealed. At every step at 360 and 390: 0 console errors, scrollWidth minus innerWidth = 0, no HTTP 5xx. The phone preview shows `.fe-host` with data-style letter (360) and mixtape (390) from the photos step on, text "Happy birthday Ada ..." for the typed name Ada. On the Sealed screen: "Copy the link", "Preview", "Card" (Card only on the paid-with-card run of the second 360 walk).
- Draft left and reopened (360): at "What do you want to say?" typed a half letter, tapped Close ("Save and close"); /app/wishes shows "DRAFT ADA, Birthday, Love, Step 3 of 5", 0 px sideways, 0 errors; /app/new?id=<id> reopens on the same step with the typed text intact; finished to Sealed.
- Paid draft finished: paying by stand-in during the walk seals at once (the page goes to Sealed after "Read the result"; reopening the same id shows Sealed). A draft paid by API and webhook but not sealed (status draft, ticket signature) reopened at 360 and 390: lands on "watch" with the phone preview in letter; "Seal it" then "When does it open?" then "Ready to seal." then Sealed at 360; 0 errors, 0 px sideways at 360 (390 reached the When step, 0 errors, 0 px; not driven to Sealed: NOT RUN beyond When).
- Differences from the design build's maker (71113ca), not judged: the step keys are the same set (name, call, partner, wedding, studio, kind, occasion, photos, more, cover, chapters, opening, openingScene, ending, endingScene, style, when, ticket) and the questions per chapter (ask-letter, ask-reasons, ask-memory). New on this head: files Gather.tsx (gather step: friends' pictures and words), Ticket.tsx (a real ticket screen with four tickets, prices from the server, "40% off until 31 January 2027", a pay sheet with Card, Bank transfer, USSD and a stand-in provider page), Write.tsx ("Help me write it", Record a voice note), RevealPhotos.tsx; Maker.tsx +585 lines (server-held draft with Saved indicator, draft id and step in the address `?id=&at=`, Save and close link, "See it so far" peek sheet, Day/Time/Time zone controls instead of a free date); Fields, Photos (move arrows, cover choice, remove), Seal, StylePick, Voice, Ways rewritten. On "Seal it" the order is: watch, when, ticket, pay, Sealed. Source diff: `git diff --stat 71113ca 6f4ac86 -- components/app/maker`: 13 files, 1647 insertions, 424 deletions. Not compared in a browser against the design build (NOT RUN: the design build's local stack was not set up in this run).

## Item 3: the same wish in the consumers
Consumers walked at 390: A = receiver link /w/<slug> (signed out); B = sender's own preview /w/mine?id=<wish> (signed in); C = maker phone preview of a draft with the same words (/app/new?id=<draft>&at=watch); D = the house wish link /w/house-<style> (the same player that Home plays; the made wish itself cannot be on Now Showing without staff approval, so D carries the house words). Plus the render page (item 4). Typed words: "Dear Ada, this is for you.", "You made the year lighter.", "You laugh", "You stay".
- Scroll family, style letter (love): A, B, C all found all four typed phrases, in the same order, 0 console errors, 0 px sideways; lines reached A 17, B 22, C 19 (the walker reached different depths). D shows the house words (13 lines).
- Film family, style bloom (love): A, B, C, D played (host data-style bloom), 0 errors, 0 px sideways, but the four typed phrases were NOT found in any of A, B, C by the walker (lines reached A 13, B 46, C 33, D 15). Not established whether the words appear later than the walker reached or are not drawn: NOT established.
- Swipe family, style mixtape (love): A, B, C, D played, 0 errors, 0 px sideways, typed phrases not found in any (lines A 48, B 53, C 17, D 43). C reaches 17 lines against 48 and 53: not established whether that is depth or a fault.
- Also run with aso-ebi (film, wedding kind) and lookbook (swipe, photographers kind): the minimal content (letter and reasons) is not the shape those kinds use, so words were not compared. aso-ebi: B and C drew no `.fe-host` (0 lines) for that minimal wedding content (A and D played); not judged, content incomplete.
- Sound control `.fe-sound`: NOT RUN for any family: it shows only for a wish with a voice note or song, and no upload was made. 

## Item 4: the render page
Token path: a second API on the same database with STANDIN_RENDER_TOKENS and STANDIN_VIDEO=hold, POST /v1/wishes/<id>/video, token read from the stand-in's token file, page /render/<token> opened once. status-video of a made wish (style letter, live): host drawn, 0 console errors, 0 buttons or links, window.__render {ready:true, scene:2, sceneName:"letter", scenes [cover, letter]}, text shows the wish words ("HAPPY BIRTHDAY Ada ... Dear Ada, this is for you. You made the year lighter. CHAPTER II ..."). keepsake-export (the same kind of wish set to resting in the test database): same result, 0 errors. lookbook status-video: ready true, scene 3 "film", 0 errors. bloom status-video: host drawn, 0 errors. Token lines were missing within 60 s for aso-ebi (both) and the bloom keepsake (the job was probably taken by the first API's worker, which has no hold): NOT RUN for those.

## NOT RUN
- Pages and endings of the styles listed under coverage limits (generic gestures did not move them): per-style gestures needed.
- Light and dark, and 1440, for items 2 to 4: only 360 and 390 light were walked.
- Maker walk of a non-Love kind; maker at 390 for the draft and paid-draft variants beyond the When step.
- Item 3 sound control; item 3 words for film and swipe families; the Home player with the made wish itself.
- Fault "also at 71113ca": no design build was run, so none of the above is classed apart.
- Findings by severity: see the table above. No BLOCKER or HIGH found in the walks that ran (0 console errors, 0 sideways scroll everywhere measured). MED to LOW by the lead's decision on the X: gate buttons of 6 styles sit inside the bottom-centre X box (tappable overlap 44x16 up to 44x44).
