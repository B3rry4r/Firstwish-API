# Regression sweep part A (audit, read-only)
Head: web 6f4ac86 (live) on API work branch head. Base: web 7917099. Stack: prefix rs, API 6960, head web 6961, base web 6962 (production builds, `next start`).
Method: static consumer map of the 131 changed shared files (git diff --name-only), head and base built in separate detached worktrees against one local API (stand-in providers),
base|head measured in a real browser at 390 and 1280: the 12 house wishes (/w/house-*, opening then after a tap), the Studio canvas (5 scenes), 13 public routes, 8 signed-in /app routes, then every check script.
House wishes on the head differ from base on purpose (QF3 sample pictures, kind pill, close X, 16:9 landscape frame on desktop), so those pictures were read by eye, not counted as findings.

## Findings (shared file | merge | consumer | what differs | severity | repro)
1. components/engine/engine.css `.fe-host{--fe-menu-clear}` at max-width 520px | fb11 (4c7b44c / f1fc82d, merge b4fe75e, drift-fix-1b) | Studio canvas (embedded host, no Menu button there); same rule reaches any `.fe-embedded` host on a phone (maker preview, feed card, Studio Preview, house reveal) | measured: Studio canvas at 390 `--fe-menu-clear` base "" -> head `max(58px,...)` (58px); at 1280 "" -> 0px. The four styles that read it (before-and-after, pinboard, tailored, boarding-pass) pad their top row 58px at the right in every embedded preview, for a Menu button that is not drawn there. Only the Studio canvas was measured live (host class `fe-host fe-embedded`); the effect on the four styles' padding in maker preview and feed card is by CSS rule, NOT RUN live | MED | sign in, /app/creator/studio/new at 390, read getComputedStyle(.fe-host).getPropertyValue('--fe-menu-clear'). Fix idea: scope the 58px rule to `.fe-host:not(.fe-embedded)`.
2. components/engine/Host.tsx TapHint (`tapHint` = !edit && !render && lock not none/secret) | sw2b (7f6a317, merge eb95ceb) | maker preview, feed ShowCard/Player, Studio Preview, HouseReveal: every embedded host with a tap gate | the "Tap to open" pill is drawn whenever not Studio-edit and not render, with no `embedded`/`preview` test; it also runs a 400 ms setInterval per host while up. Studio canvas shows 0 pills (edit set, measured). Maker preview / feed card live: NOT RUN (needs a maker draft and a feed wish); read from code | MED (unmeasured) | open a tap-gated wish in the maker preview at 390, count `.fe-gate-tap`.
3. styles/cinema.css bare `section{padding-block}` 72-136px -> 56-96px | QF3 (3348761, merge cee7d4b line) | every bare `<section>`: all marketing pages, /app Home blocks (`fl-block`), Studio Start and Aside bare sections, made/Scene played-wish sections | measured: at 390 padding-top 72px -> 56px, at 1280 128px -> 89.6px on 5 of 6 sections of /, /pricing, /how, /contact, /creators, /styles/* ; page height: / 10954 -> 10937 (390), 7710 -> 7375 (1280); /creators 7425 -> 6314 (390) and 6144 -> 4826 (1280) (also one section fewer: 7 -> 6); /pricing 12000 -> 13460 (390, one section more: 9 -> 10). A bare element rule is what the CSS rule in common-rules says never to write; this one was edited, not added. The change itself reads as intended spacing, but it is app-wide by construction and no finding or ruling in the brief names it | LOW | load /, /creators at 390 on base and head, compare `getComputedStyle(section).paddingTop`.
4. (withdrawn) components/engine/made/Frame.tsx Held: first run of check-studio-held printed one FAIL (390, 20 degrees, Preview gaps null) under load; on a rerun the same case passes (gaps 137.4,499.3,0,0). No break observed. Held stays a latent second writer of transform on made free text (React state slide vs the Studio rig), LOW.
5. Studio canvas, chapter scenes: `[data-layer=title]` second title of scenes 2, 3, 4 | sw-names 57c47a8 (fit-words.ts), same family as STUDIO-TEXT | Studio canvas | measured at 390: font-size 70px -> 28px, letter-spacing -0.7px -> -0.28px, height 61/92/31 -> 12px, y 394 -> 443 / 352 -> 431 / 413 -> 431 (scenes "A few words", "The photo story", "Voices"); at 1280 the same 70px -> 28px, h 81/121/40 -> 16. The brief says do not re-test the text size bug itself: reported only because it is on scenes (chapter titles) the first report may not have named | HIGH (same root as STUDIO-TEXT, not re-tested) | Studio, open scene 3, read the title's computed font-size on base 6962 and head 6961 for the same draft (same session).
(no other differences in the Studio canvas: scroll width, console errors (0 on both), cover title, free-thing boxes)

## Not a regression (checked, same on base)
- /app Home page height 2286 -> 844 (390) and 2554 -> 800 (1280): Home tab, task HOME-RESTORE.
- /app/creator/studio/new page height 929 -> 981 (390) and /app/pass 1095 -> 1185 (390): taller by one line of the SW1 44px targets and notices; not traced further. LOW, unproven.

## Two-writer pairs (one element, one CSS property, two code paths)
- font-size on the played names of 8 styles (screening, milestone, aso-ebi, pinboard, status, boarding-pass, tailored; fitWords/useFitWords in lib/engine) vs Studio's rig (components/app/studio/rig.ts `set(el,"font-size"...,important)`): the known STUDIO-TEXT pair.
- font-size on `.st-milestone-name` and `.st-milestone-peakname` (Letters, components/styles/film/milestone/shots.tsx): `useFitWords(el,[text])` at mount, then the film's `fit(name,max)` (lines 327, 376, 693) steps `el.style.fontSize` down on the same element when the timeline is built. fit() overwrites the fitWords size; the two stop on different rules (fitWords: longest word fits; fit(): box height and scrollWidth).
- font-size on pinboard `.st-pinboard-name`: React inline `style={{fontSize:u.fs}}` (cards.tsx:160) + `useFitWords(nameEl)` (cards.tsx:150) + `fitWords(e)` on the same class from Opening.tsx:316: two fitters and one React prop. Idempotent today because of fitBase/fitSet, so LOW.
- font-size on aso-ebi names: `fitLines(name,...)` then `fitWords(name)` (shots.tsx:202-204), run once in order: fine today.
- Opening.tsx (pinboard) and status Scene.tsx call fitWords in a layout effect and never `clearFit` on unmount (cards.tsx's hook does): LOW.
- lookbook pages.tsx writes `el.style.fontSize` for `[data-fit]` and `--st-lookbook-k` (scale var) on the same box: two size writers (font-size and a scale), pre-existing, not changed in the range.
- `transform` on made free things: React inline (Frame.tsx Held) vs Studio rig/drag writes: see finding 4.

(checks section and NOT RUN list follow below)

## Existing checks (run once each on the head stack; none printed SKIP; no check ran zero items except where stated)
Node tests (scripts/test-*.mjs, 36 run, no browser): all exit 0, none print SKIP, none zero items. (test-names-sw, test-played-fb11, test-feed-fb09, test-you-fb21 need a browser or the stack: NOT RUN as a group, covered by the played-layout and end-card runs below only in part.)
check-css, check-nav-menu, check-pricing-fit, check-reel-play, check-kind-switch (ALL PASS), check-studio-reload, check-studio-title, check-played-close (all ok): pass.
check-played-layout (fit-words consumers: milestone, screening, pinboard, status, tailored, boarding-pass, aso-ebi, with the 35-letter name, 390 and 1440): 28/28 cells clean.
check-studio-canvas, check-studio-held: timed out or printed one FAIL under load (four other agents on the machine), both PASS (rc 0, 0 FAIL) on a rerun with a long timeout.
check-end-card: timed out at 420 s with 33 lines, 0 FAIL so far (a long matrix; not completed). NOT RUN to the end.
check-studio-positions, check-studio-bars: 420 s timeout in the first pass (0 FAIL in the part that printed); see the rerun line at the bottom.
check-df2c: NOT RUN properly: 30 parts "missing" because it needs the lead's seed (decided items, a concierge order, two creators, a support thread); on my stack that is absent, so its FAIL lines are not findings.
check-pro-today, check-pro-reveal-frames: NOT RUN: need a seeded test business and TEST_EMAIL (no real address used).

## NOT RUN
- Maker preview and feed ShowCard/Player live (finding 2 and the live side of finding 1): need a maker draft and a feed wish.
- Played wish tap, keys, end card, menu on the head vs base: part B.
- Print card, emails preview, render/video page pictures: not opened; static consumers only.
- 1280 Studio controls one by one (size, spacing, line height, font, case, colour, move, layer, rotate, resize, hide): the existing checks above cover move, rotate, resize, layers, bars; text size/spacing is STUDIO-TEXT's.

## Rerun result (long timeout, idle machine)
check-studio-canvas rc 0 and check-studio-held rc 0: pass.
check-studio-bars (rc 1) and check-studio-positions (rc 1): both ok on every line they print (bars: 15 ok at 360, 390, 430, 844x390, 1440; positions: 9 ok), then crash at `getByRole('button',{name:/Submit for review/}).last()` which is rendered `disabled` for 90 s. The Submit button is held off until the rights tick that fb07 added; these two scripts do not tick it. So they check nothing past that step: a stale check (LOW), not a product break. Repro: node scripts/check-studio-bars.mjs on the stack.
