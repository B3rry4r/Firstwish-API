AUDIT MA1 (the owner: "making a wish is confusing: 'Say it', 'Type it', then another place says 'Write it for me'; the design is unbalanced; I think
'Write it for me' does no AI at all; find every bug around this") | qa-audit, findings only: you fix nothing | Budget 90 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Work and pictures in $S/build/ma1/. Read /home/user/Firstwish-API/build/common-rules.md.
Code (read only): the web's app/app/new, components/app/maker/** (Write.tsx "Write it for me", Voice.tsx "Say it", Fields.tsx), lib/occasions.ts
(each kind's steps, titles, hints, inputs), lib/maker.ts; the API's src/modules/ai-writing/** and src/common/ports/adapters/anthropic.adapter.ts.
 1. Walk the WHOLE maker on a local stack (scripts/live/stack.mjs, name ma1, ports 5440-5459, TEST_DB_PREFIX=ma1, web ccr-91b3ed11-fx445c head in
    your spawn line in $S/build/wt/ma1, API worktree $S/build/wt/ma1-api) for at least 4 kinds (Birthday, Love, Sorry, Wedding or Graduation)
    and every step to the ticket, at 360 and 1440, light and dark: on each step list every way to give words (record a voice, type, "Write it
    for me", speech to text) and say plainly how a person would understand them; where two controls do the same thing; where words or buttons
    are unclear; layout that is unbalanced (uneven columns, a lone control, misaligned edges, crowding); controls that do nothing; states with no
    way forward; anything lost on Back or reload.
 2. "Write it for me": read the code end to end and answer with file:line: does the web call the server, does the server call the AI (which
    model, which prompt, what the person's words feed), and is there ANY path that returns a canned or template text instead of the model's
    answer (a stand-in, a fallback on error, a cache)? On the LIVE site, read the staff Providers line for AI (sign in as staff with an email code:
    the owner allowed reading only the Firstwish code emails in the owner's Gmail through the Gmail tools; the plain owner address is given in
    your spawn message, never write it into a file) and say whether the live key answers. Do not type a password anywhere.
 3. Any other bug you meet in the maker on the way (errors in the console, failed requests, wrong copy, broken photo or voice upload).
Output: $S/build/ma1/REPORT.md, 60 lines or fewer: each finding with severity (blocker, high, medium, low), the step and kind, what happens vs what
should, file:line where you can, a picture path; then the Write-it-for-me answer in 5 lines; then NOT reached. Stop your stack by PID; remove your
worktrees. Hand back ONCE in 20 lines.
