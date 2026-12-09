# STUDIO-TEXT-3 bundles B1 + B2 (9 Dec 2026): Runway and Invitation ignore the Studio's text controls. Causes are proven; fix at the cause.

TASK STUDIO-TEXT-3-B12 | TIER T1 | web only | Budget 110 steps | Sonnet. A separate verifier checks the whole Studio text work afterwards.
Read /home/user/Firstwish-API/build/common-rules.md. Owner's complaint: in the Studio, a bigger heading snaps small and letter spacing
does nothing. Two passes fixed the shared rig (branch `studio-text`, head b5e5d40); on Runway and Invitation the Studio still has
NO effect on the words. The diagnosis (scratch build/st3/CAUSES.md, probe script build/st3/probe-st3.mjs with its p-*.log) proved:
 C1 Runway (36 failing matrix cells): components/styles/film/runway/Scene.tsx:594 the title's key holds `at.run`; `run` is bumped at
    Scene.tsx:231 (setAt inside the stage effect, deps [light,tint,photoKey,still] at :232). In the Studio the title h1 is removed and
    re-added 28 times in 4 s, so the rig's writes land on dead nodes. Likely driver (not instrumented): components/app/studio/Canvas.tsx:510
    passes a new theme object on every render. PROVE the driver first (log which dep changes), then fix it there: the effect must run
    when a VALUE changes, not when an object is re-made. Say whether the played wish and the maker preview also remount (count it).
    Second fault: views.tsx:172 writes inline px on span.st-runway-nl, so the h1's size does not change the drawn name (h1 58px, drawn 198px).
 C2 Invitation title: components/styles/stage/invitation/faces.tsx:102-110, a useLayoutEffect with NO deps writes el.style.fontSize
    (57px) 15 ms after the rig's 34.2px !important.
 C3 Invitation words: components/styles/stage/invitation/moves.ts:32 and :45, `gsap.set([data-in], {clearProps:"all"})` empties the
    rig's whole inline style 1.5 s later. Clear only what the tween set.
THE RULE (already built for other styles; read how commit cc136e9 and the fits of Tailored and Mixtape use it): a style's own fit
computes its own size WITHOUT the creator's settings (lib/engine/fit-words.ts `withoutCreatorText`; the rig marks data-fs-set and
data-fs-pct), and the shown size is the style's own size times the creator's percent; every other creator setting is the rig's inline
write and nothing in the style may overwrite or clear it. With NO creator setting the style looks exactly as on the base.
FENCE allow: components/styles/film/runway/**, components/styles/stage/invitation/**, components/app/studio/Canvas.tsx (only the
theme object's identity near :510), scripts/**. FENCE deny: lib/engine/**, components/app/studio/rig.ts and Tools.tsx (if the fix
seems to need them, stop and tell the lead in your hand-back), scripts/gates/**, every other style.
SETUP: `git -C /home/user/Firstwish-web worktree add $S/build/wt/st3b-web studio-text` (no -b; head b5e5d40), an API worktree detached
at the API work branch head, `cp -al` node_modules, `scripts/stack.sh up st3b <port>`, seed, build the web once and serve it.
PROOF (red on b5e5d40, green on your head; logs to $S/build/st3b/):
 1. `scripts/check-studio-text.mjs` for Runway and Invitation only (read its header for the style filter and CHECK_DEEP=all): every
    cell ok in the four places (canvas, Studio Preview, after a reload, the played made wish). `check-studio-text-more.mjs` Runway 14 of 14.
 2. A node-identity cell in the script: the Runway title is the SAME DOM node across 4 s in the Studio canvas (0 removals).
 3. No creator setting: `check-played-layout.mjs` with WEB set and STYLES=runway,invitation at its four sizes: the same counts on
    b5e5d40 and on your head, and the title's box and computed font-size equal to the base within 0.5px at 390 and 1440.
 4. Pictures at 390 and 1280 of each style's title at size 60, 100, 180 and spacing 0 and 0.3 (canvas and Preview) to $S/build/st3bpics.
Checks (quiet logs, `tail -n 15`, EXIT lines): tsc, `python3 scripts/gates/run.py`, lint on changed files, test:client, next build.
Commit after each cause (small commits on studio-text, never tsconfig.json), each message ending with:
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Never push. Kill only your PIDs; never pkill; stack down, databases dropped, worktrees removed; no real address anywhere.
Hand back ONCE in 12 lines: head; each cause (what the driver really was, file:line of the fix); the matrix cells for the two styles
(ok, fail); the node-identity and no-setting results (numbers); does the played wish or maker preview remount; checks with EXIT;
claims for the verifier one per line; NOT RUN with reasons.
