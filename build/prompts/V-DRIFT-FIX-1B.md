# V-DRIFT-FIX-1B (verifier brief, 9 Dec 2026). Sonnet. T1 lean. Web only. Paste the builder's claims at the end when spawning.

VERIFIER DRIFT-FIX-1B | TIER T1 | Budget 60 steps. You built none of it and change no product code, test or gate. Test, do not trust.
Read /home/user/Firstwish-API/build/common-rules.md and build/prompts/fixbatch/VERIFIER.md, then the builder's brief build/prompts/DRIFT-FIX-1B.md.
Web branch drift-fix-1b (head in the spawn line), base = web 6717c7c (the LOCAL ccr-91b3ed11-fx445c). THE DESIGN is web 71113ca.
Compare THREE ways (design, base, branch); "also on base: yes/no" on every finding. It touches the played wish, which every receiver sees.
What it does: the round close X is back at the top right of every played wish (components/wish/Showcase.tsx CloseX); the "..." actions
button and, on house wishes, the kind pill sit to its left; every style's top row now clears two buttons (`--fe-menu-clear` in
styles/wish.css ~692); the two sheets (ShowcaseMenu, KindSwitch) keep focus inside (components/wish/sheetFocus.ts); the Home style player
"closing by itself" did not reproduce for the builder.
A. THE X AND THE TOP ROW, on a local stack (web `next build && next start`), a real person's wish at its link and house wishes:
 1. At 360, 390 and 1440, light and dark: the X is 44x44 at the design's place; X, "...", pill do not overlap each other; overflow 0.
 2. EVERY style in scripts/check-played-layout.mjs's list (not the builder's 4), at 360, long name and normal name, gate and playing and
    end card: nothing of the wish (heading, counter such as "1 / 2", Open it, passcode gate, end-card buttons) sits under the three
    buttons, and no heading is pushed, clipped or re-wrapped compared with the BASE (the wider clearance is the risk: diff branch vs base
    pictures for the top 120 px of each style). Run the script as it is and report the count; then look at the pictures of any failing cell.
 3. Where the X goes: a visitor (no session) from a cold link: /showing. A visitor who arrived from another site (set a foreign referrer
    and a history entry of another origin): /showing, NEVER a step back to the other site. From /app (Home, My wishes) and from /admin:
    back to where they were, in one press, including after the person switched kind or occasion several times on a house wish (each
    switch may add a history entry: one press of X must still leave the wish). In a new tab opened from the app: /showing or the app,
    never a dead X or about:blank. Keyboard: the X is reachable by Tab, has an accessible name, Enter works.
 4. THE RENDER PAGE (what the paid video is made from) shows NO X, no "...", no pill, in any style: find how the worker opens it
    (grep the render route and its token in the web app and the API worker), open it on the stack the same way and check the DOM for
    `.wp-x` and the menu button; if it truly cannot be opened here, prove it from the route's component tree with file:line and say NOT RUN.
 5. /sample and /t have no X: is that what 71113ca had? /w/mine keeps its own X: same size, place and behaviour as on the base (pictures).
    Maker preview and Studio Preview: open each once; no X appears and nothing moved versus base.
B. THE HOME STYLE PLAYER: sign in on the stack (stand-in sign-in), open /app at 390 and at 1440. Ten times each: tap a style card and wait
   8 s; open a wish from the feed and wait 8 s; open a story circle and wait 8 s. Also after scrolling the feed two screens, and with the
   tab hidden then shown. The player must stay open until closed. Report the timings; if it closes once, that is a HIGH finding with the
   trace (which handler). The builder's scripts/check-played-close.mjs (HOLD=8): run it on the branch (must pass) and on the base 6717c7c
   in full, without a time limit (the builder's base run was cut at 105 s): report pass/fail counts for both.
C. SHEET FOCUS: in both sheets at 390: Tab and Shift+Tab loop inside and never reach the page behind; Escape and Done close; focus returns
   to the opener; opening the keep sheet from the actions sheet hands focus on and back correctly; role/aria attributes unchanged versus
   base; on desktop (docks, no sheet) Tab order is unchanged versus base; nothing visible changed (pictures open vs base).
D. Checks: web tsc, `python3 scripts/gates/run.py`, test:client, lint on the changed files (are the two warnings also on base?),
   scripts/check-kind-switch.mjs, scripts/check-end-card.mjs for 3 styles; design-lock scope_fence.py --repo <web worktree> --base 6717c7c
   --head <head> --brief build/prompts/DRIFT-FIX-1B.md. Zero console errors on every page you open.
Verdict `merge` or `fix`; findings by severity with file:line and repro; each claim held or not; NOT RUN list. Pictures to
$S/build/vdf1bpics. Your OWN worktrees (vdf1b-web detached at the head, vdf1b-base detached at 6717c7c, an API worktree detached at the
main API clone's head for the stack). Hand back ONCE in 18 lines with nothing running; remove your worktrees (git checkout --
tsconfig.json first); stack down; drop your databases; stop what you start by PID; never push, never commit. Test accounts are never
written into any file or picture name.
CLAIMS (paste the builder's claims here, one per line):
