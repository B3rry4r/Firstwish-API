# STUDIO-TEXT-2 (9 Dec 2026): the second pass. The first builder fixed the two causes and ran out of road; you finish the matrix.

TASK STUDIO-TEXT-2 | TIER T1 | web only | Budget 160 steps | Sonnet. A separate verifier checks you.
Read /home/user/Firstwish-API/build/common-rules.md, then build/prompts/STUDIO-TEXT.md (the owner's words, the rule for size, the proof
script's contract: all still apply), then the first pass's hand-back in build/handover/JOURNAL.md (9 Dec, "STUDIO-TEXT back").
Branch `studio-text` (web) is at b1d874d: `git -C /home/user/Firstwish-web worktree add $S/build/wt/st2-web studio-text` (no -b); cp -al
node_modules in. Stack and web server: as STUDIO-TEXT.md says, with YOUR ports and prefix from the spawn line.
WHAT IS DONE (b1d874d; read the diff first: `git diff 6710b09 b1d874d`): one owner of a word's size (lib/engine/fit-words.ts multiplies
the style's own size by data-fs-pct; components/app/studio/rig.ts sets data-fs-pct on fit-managed words and writes every other creator
setting inline with !important; keepMargin bisects between the own size and the creator's); Body/Script face resolves through fontOf;
an added line keeps the creator's size (components/engine/made/nodes.tsx). scripts/check-studio-text.mjs (npm run check:studio-text)
is the matrix. Studio Noir passes 67 of 67 cells; Pinboard no longer snaps small.
WHAT IS LEFT: the last full run was cut by a container restart at 35 of 43 styles: 1707 cells ok, 94 fail. Old logs (stale for anything
the later fit fix touched): $S/build/stpics/full0.log and full1.log. Failing cells by style and word in those logs:
 Runway lines 16, Runway title 15, Milestone title 7, Status title 6, Lookbook title 6, Harvest Light title 6, Contact Sheet title 4,
 Constellation lines 4 and title 2, Bloom title 3, Ink and Wash title 3, Before and After title 2 and lines 1; and ONE "cannot reach"
 line each (title, lines, added text) for Reel, Quiet, Screening, Scrapbook, Boarding Pass, First Day, Mixtape, Tailored, Aso-ebi.
 8 styles were never run. Letter spacing that GSAP tweens (cinema, aso-ebi, the-question) was never looked at.
DO:
1. Run the whole matrix first on b1d874d (43 of 43, CHECK_DEEP=all at least once), to a log; that is your red list. Work it by CAUSE,
   not by cell: group the fails, find each cause at file:line, fix at the cause, re-run only the styles it touches, then the whole
   matrix once at the end. Expected kinds of cause: a style's own CSS writing the property with !important or on an inner span (Runway,
   Status Preview reading -0.035em); a GSAP tween that sets letterSpacing/fontSize inline after the rig (the tween must end on, or
   multiply into, the creator's value: never fight it frame by frame); a second fit of the style's own (Lookbook, Ink and Wash,
   Milestone, Harvest Light: size 140/180 or after reload); the check script's own selector or tab click for the "cannot reach" styles.
2. "Cannot reach" is a finding about the PRODUCT until proven otherwise: for each of the nine styles open the Studio by hand (headed
   or with pictures), select the cover title, a line and an added text as a creator would, and say which it is: the creator cannot
   select it either (a product bug: fix it), or only the script's selector was wrong (fix the script). Never turn a FAIL line into a skip.
3. THE DEAD CONTROL (lead's ruling): where a word already fills its frame, a bigger size cannot show and the first pass leaves the control
   moving with nothing happening. A control must never look dead. Keep the creator's chosen value stored (it applies again if the name
   gets shorter), and show that it is being held the way the Studio already shows a held or limited value (look at what
   scripts/check-studio-held.mjs asserts and at Tools.tsx for the existing wording and look); if the Studio has no such pattern, stop the
   control at the largest size that fits using its existing disabled look. No new visual language. Add matrix cells for it.
4. The same four places for every cell: editor canvas, Studio Preview, after a reload, and the played made wish (fix the script's staff
   review step that was refused on the Readable check and the 401 owner token, so Lookbook, Tailored and Before and After reach the
   played wish too). The render page reads the same made wish: one style's render page checked by computed style is enough.
5. With NO creator setting nothing changes: scripts/check-played-layout.mjs and scripts/test-names-sw.mjs stay as green as on the base
   (run both on base and on your head; report the two counts; a cell red on both is not yours).
6. Everything else in the text panel that a creator can touch (alignment, weight, italic, shadow or outline, opacity, rotation,
   whatever Tools.tsx offers): one pass on three styles (Pinboard, Runway, Studio Noir): each either takes effect in the four places or is
   listed with a repro and fixed if it is in the same code path. The owner asked "what else is broken": this list is the answer.
Do not change any style's look for a wish with no creator setting. Do not touch scripts/gates/**. FENCE allow: components/app/studio/**,
components/engine/**, lib/engine/**, components/styles/** (only the rule that blocks a creator setting, and say which), styles/**,
scripts/**, package.json (scripts only). FENCE deny: scripts/gates/**, components/app/maker/**, components/app/feed/**, app/**.
Checks (quiet logs, `tail -n 15`, EXIT lines): tsc, `python3 scripts/gates/run.py`, lint, test:client, check-played-layout,
check-studio-held, check-studio-title, check-studio-reload, test-names-sw, check:studio-text (full), next build. Pictures at 390 and 1280:
Pinboard and Runway title at size 60/100/180 and spacing 0/0.3, editor and Preview, to $S/build/st2pics.
The container may restart: commit after each cause is fixed (small commits on studio-text, never tsconfig.json), keep the matrix log on
disk, and if a run dies check your worktree and rerun only what was lost.
Never push; commit on studio-text ending with: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> /
Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa . Stop what you start by PID, stack down, drop your databases,
remove your worktree. Hand back ONCE in 16 lines: head; the matrix (styles run of 43, cells ok, cells fail); each cause (file:line, which
styles, fixed or not and why); the nine "cannot reach" styles, each product or script; the dead-control answer (what the Studio shows);
the list from item 6; checks with EXIT; claims for the verifier one per line; NOT RUN with reasons.
