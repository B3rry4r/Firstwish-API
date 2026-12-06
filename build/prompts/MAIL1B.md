TASK MAIL1B (owner, 6 Dec: "don't change the design, I love it; make it better so it isn't thought of as promotional") | T1 | API | 70 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md and build/prompts/MAIL1.md (now overruled on point 1).
Worktree $S/build/wt/mail1b-api on branch mail1 (head in the spawn line: build ON TOP of MAIL1); stack mail1b, ports 6060-6079, TEST_DB_PREFIX=mail1b.
 1. Undo the plain layout: code and invite emails render with the SAME branded layout as before MAIL1 (src/modules/notices/email-layout.ts):
    lockup, colours, fonts, big title, code block, footer mark. Delete code-email.ts or reduce it to wording only. Render before (base
    0ab119e) and after; the owner must see the same design.
 2. Keep from MAIL1: the clear subjects, the line naming the address and what the code opens, data.audience="team", From/Reply-To, no
    tracking, List-Unsubscribe never on code/invite/receipt mail.
 3. Less promotional WITHOUT changing the look, code and invite only: no hero picture; the footer keeps the mark and the "why you got this"
    line but not the row of site navigation links; at most 2 images and 2 links in the whole mail; a preheader that says "Your sign-in code is
    N" (not marketing copy); the text part says the same as the HTML; no words like "offer", "new", "discover" in these mails. Say exactly what
    you changed visibly (should be: hero none, nav row gone) with before/after pictures at 390 light and dark.
Tests: update code-email.spec / notices.spec / e1-email-html.spec accordingly; tsc, lint on changed files. Commit on mail1; do not push; stop
by PID; remove worktree. Hand back ONCE in 8 lines with picture paths.
