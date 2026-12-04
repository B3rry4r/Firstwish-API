AUDIT CS1 (the owner's PA on the LIVE site, creator side: "the AI helper could not answer, your credits are back"; "cannot start fresh"; 3 free
credits but a draft needs 4; "edit text and edit background of a template or a style does not work"; the describe box gives no guidance; is the
AI set up to make a real Firstwish style) | qa-audit, findings only, you fix nothing | Budget 100 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Work and pictures in $S/build/cs1/. Read /home/user/Firstwish-API/build/common-rules.md.
Known (the lead): live API logs 3 Dec 23:54-23:55 show 5 x POST /v1/ai/studio-draft 502 "could not answer" (studio-ai.service.ts run ~l.244, the
answer refused by parseChange or empty); the seed gives Open creditsOnce 3 and costs.draft 4 (scripts/seed.mjs:77-82). Code: API src/modules/studio/**
(studio-ai.service.ts SYSTEM ~l.40, parseChange, shapeParts, the draft prompt ~l.192), src/modules/ai-writing/ai-call.ts; web components/app/studio/**
(Start.tsx, AiBar.tsx, Editor.tsx, LookPanel.tsx, Panels.tsx, Element.tsx, ops.ts), lib/studio*, the engine that plays a style (components/engine,
components/styles/**) and whatever defines a style document's shape (find it).
 1. The AI: write down, with file:line, what the model is told (system and prompt) and what shape it must answer in; compare with the real shape
    of a style document the engine plays (theme, scenes, art, made, ops). Is the model ever told that shape, the scene ids, the allowed values?
    Build 3 answers a capable model would plausibly give to "Warm and golden, for a mother's birthday" (one following only what it is told) and
    run each through parseChange in a quick script: which are refused and why. Also Start.tsx:62 (answer not a scene set: credits used). Also:
    is the failure reason ever logged or kept (askAi failure, the ai_request row)? Do not call the real Anthropic API.
 2. Walk the creator side on a local stack (web scripts/live/stack.mjs, name cs1, ports 5620-5659, TEST_DB_PREFIX=cs1, web worktree $S/build/wt/cs1
    at web ccr-91b3ed11-fx445c, API worktree $S/build/wt/cs1-api at API ccr-91b3ed11-fx445c), as a NEW creator on the Open plan, at 390 and 1440:
    sign-up, creator start, every way to begin a style (describe and draft, a template, a blank style), what "start fresh" could mean and where a
    person is blocked from starting again (the Open plan's draft limit 1? a stuck draft? no way to leave a template?), the credits shown vs needed.
 3. In the Studio editor on a template-based style and a blank style: edit a text, change a background (colour, picture, gradient), change a
    theme colour, save, reload, preview: each works or not, with the request and console error. Name the file:line where each breaks.
 4. The describe box: what guidance the person gets (hint, examples, length, what makes a good ask) vs what the AI needs.
 5. Anything else broken on the creator side on the way (submit for review, plans, credits buy button, preview, publish).
Output: $S/build/cs1/REPORT.md, 70 lines or fewer: findings with severity, step, what happens vs should, file:line, picture; then "The AI in 6 lines";
then NOT reached. Stop your stack by PID; remove worktrees. Hand back ONCE in 20 lines.
