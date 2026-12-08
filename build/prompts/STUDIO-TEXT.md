# STUDIO-TEXT (brief as given on 8 Dec 2026; $S = the session scratch folder)

TASK STUDIO-TEXT | TIER T1 | web only | Budget 150 steps. A separate verifier checks you.
Read /home/user/Firstwish-API/build/common-rules.md first. OWNER'S WORDS (8 Dec): "Editing a text on the creator's style ... we try to increase the size
and reduce the size of a particular wish style ... a pinboard something. So increasing it's increased, then the heading just snaps and shrinks, becomes
very small ... this was not happening before ... I realized letter spacing was not even working."
Setup: S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Branch studio-text exists (no -b):
`git -C /home/user/Firstwish-web worktree add $S/build/wt/st-web studio-text`; cp -al /home/user/Firstwish-web/node_modules in. Stack: in
/home/user/Firstwish-API `scripts/stack.sh up st 6970` with STACK_WEB_ORIGINS=http://127.0.0.1:6971; web `next build && next start -p 6971`.
Studio sign-in and drive: follow scripts/studio-lib.mjs and scripts/check-studio-held.mjs / check-studio-title.mjs (existing patterns).
BUG A (lead's read, confirm it): web 57c47a8 (SW-NAMES, 7 Dec; last good = 5ab32be) added lib/engine/fit-words.ts + use-fit-words.ts, which write an
inline font-size on a style's own name/headline (pinboard Opening.tsx and cards.tsx, status Scene.tsx, screening, milestone, aso-ebi, tailored,
boarding-pass, lookbook, before-and-after). The Studio rig (components/app/studio/rig.ts ~380-490) ALSO writes inline font-size on those same words
for the creator's size setting (l.size) and reads getComputedStyle as its base. Two writers of one property: a bigger creator size makes the word too
wide, fit-words shrinks it to its 0.55 floor, and the rig then scales the shrunk value. Fix at the cause: ONE owner of the size at a time. Rule to
hold everywhere (editor canvas, Studio Preview, after reload, the played made wish, the render page): with a creator size S% on a word, its computed
font-size = (the style's own size with no creator setting) x S/100, strictly growing with S, never smaller than at a lower S; the rig's own in-frame
rule (rig.ts inFrame) is the only thing that may limit it and it must not snap below the size at S=100. With NO creator size, the long-name fit of
SW-NAMES still works exactly as now (scripts/check-played-layout.mjs and test-names-sw.mjs stay green). Do not change any style's look.
BUG B: letter spacing (rig.ts:448 `l.track`, Tools.tsx control) does not take effect. Find for which words/styles and why (a package rule with
!important? words inside spans with their own spacing? the control not writing track for the style's own words? fit-words' probe?), and since when
(`git bisect` or compare at 5ab32be and at the w10-studio merge 5760250); fix at the cause for the style's own words AND added text nodes.
PROOF THAT STAYS: commit scripts/check-studio-text.mjs (run by a package.json script, wired into test:client only if it needs no browser; else its
own npm script named in your hand-back): for EVERY base style a creator can start from (all house styles, read from the registry, none hard-coded)
x every own word a creator can select (title/name/headline/lines) plus one added text node, drive the real Studio controls: size at 60, 100, 140,
180; letter spacing at 0, 0.1, 0.3; line height, font, case, colour where the panel offers them. Assert from computed styles on the canvas, in
Preview, after a reload and on the played made wish: each change takes effect, size is monotonic, nothing snaps back, spacing equals the setting.
The script must FAIL on base (show its red run on 57c47a8's code for pinboard) and pass on your branch; a style or word it cannot reach is a
FAIL line, never a skip. Report the matrix counts (cells run / pass / fail) and list every other control you found broken (fix those too if they
are in the same code path; else list them with file:line).
Checks (EXIT lines, quiet logs): tsc, `python3 scripts/gates/run.py`, lint, test:client, check-played-layout, check-studio-held, check-studio-title,
check-studio-reload, your new script, next build. Pictures: pinboard title at size 60/100/180 and spacing 0/0.3, editor and Preview, 390, to $S/build/stpics.
Never push; never edit scripts/gates/**; commit on studio-text ending with: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com> /
Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa . Stop what you start by PID, `stack.sh down st`, remove your worktree.
Hand back ONCE in 12 lines: head, cause of A and of B (file:line, the commit that introduced each), the fix, matrix counts, the red-on-base
proof, checks with EXIT, anything not run, claims for the verifier one per line.
