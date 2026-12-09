# REGRESSION-SWEEP-B (9 Dec 2026): the walks. Part A is REGRESSION-SWEEP.md (shared files against the 6 Dec build). Findings only; you fix nothing.

TASK REGRESSION-SWEEP-B | audit (T1 verifier rules) | web 6f4ac86 (LIVE since 9 Dec) on the API work branch head | Budget 120 steps | Sonnet.
Read /home/user/Firstwish-API/build/common-rules.md. The owner's words (R26): "What else is broken? ... I thought you tested every
single thing." Shared code was changed many times since 6 Dec and each fix was checked only where it was made. You walk the
surfaces a user meets and measure; another agent (part A) compares each changed shared file with the 6 Dec build. The design reference for looks is web commit 71113ca (16 Nov).
SETUP: worktrees detached at web 6f4ac86 and at the API work branch head under $S/build/wt (rsb-web, rsb-api), `cp -al` node_modules,
`scripts/stack.sh up rsb <port>`, seed a fresh database, build the web once and serve it. Ports, prefix: the spawn line.
THE WALK (browser, measured; 360x740 first, then 390, then 1440; light and dark where the surface has themes):
 1. THE HOME PLAYER MATRIX (new): signed in, open each of the 43 styles in the Home player (seed Now Showing wishes so each style
    plays there; if the feed cannot hold 43, play them in batches) at 360 and 390, in every play state the style has (gate,
    each scene or page, ending). For each state list every element whose box intersects (i) the close X where it is today
    (`.ff-x-player`, bottom centre) and (ii) the place the X would have at the top right (the `.ff-sp .ff-x-player` rule, 44px):
    style | state | element (class, its text) | tappable or words | px of overlap. Known today for (i): the Gallery's chapter name
    and count, Status "Tap to continue", Gold Card "Tap to turn", Love Letter paragraphs, Showroom "By Firstwish". The lead needs
    both columns to decide where the X goes. Pictures of every tappable hit and of the five worst word hits to $S/build/rsbpics.
 2. The maker on this head, as a new signed-in person with stand-in pay: a new wish from kind to the pay step and sealed; a draft
    left and reopened; a paid draft finished. Every step: no console error, no sideways scroll at 360 and 390, the phone preview
    plays the chosen style with the typed name. Say what differs from the design build's maker (the lead knows Maker.tsx was
    partly rewritten at the owner's request: list differences, do not judge them).
 3. For three styles of different families (one film, one swipe, one scroll): the SAME wish in all six consumers: same words,
    same order of scenes, no console error, sound control present where the family has sound.
 4. The render page for one status-video and one keepsake of a made wish: opens with a token, shows the wish, no error.
Severity: BLOCKER (cannot use), HIGH (wrong or broken for a user), MED (visible fault), LOW (cosmetic). A fault also on the design
build is reported apart ("also at 71113ca"). You fix nothing and change no product file; scripts you write go to $S/build/rsb/.
Never push; kill only your PIDs; never pkill; stack down, databases dropped, your two worktrees removed (not df2c-design); no real
address anywhere (the spawn line gives the test account; say "test account" in every file and report).
Write the full findings to $S/build/rsb/REPORT.md as you go (the container may restart). Hand back ONCE in 20 lines: the Home player matrix totals for (i) and (ii) (tappable hits,
word hits, by style); findings by severity with file:line or selector and a picture path; NOT RUN with reasons.
