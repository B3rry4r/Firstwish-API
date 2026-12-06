TASK QB1 (owner's QA, 6 Dec) | TIER T1 | web (+ API only if a cause is there) | Budget 120 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md and the owner's screenshot
/root/.claude/uploads/eafa830a-41bc-56b4-853f-17665575469b/53e04e13-image.jpg (Studio, 390 wide). Worktrees $S/build/wt/qb1-web, qb1-api (heads in the
spawn line); stack qb1, ports 5900-5919, TEST_DB_PREFIX=qb1. Never call the real Anthropic API. Pictures 390 and 1440, light and dark, before and after.
 1. HIGH look: the Studio "describe a style" screen. The owner called the input box "next level ugly" and the two long examples "overwhelming".
    Make it calm and designed, in the app's own tokens and pieces (no new colours): a composer that looks like part of the app (one quiet field,
    a clear send button with its cost beside it, no heavy double border or glow); the guidance shortened to one line; the examples folded away
    (for example "Try an example" chips that fill the field on tap, one line each, or a collapsed list). Nothing scrolls sideways at 360.
 2. HIGH bug: in "make a wish", tapping "Skip" sends the person back to the beginning. Find every Skip in the maker, say what each should do
    (skip THIS question and go to the next one, keeping what is saved), make it so, and add a check (flow or client test) that Skip moves forward.
Tests: web tsc, lint, test:client, build; the maker flow with Skip driven in a browser at 390. Commit on qb1; do not push; stop what you start by PID;
remove worktrees. Hand back ONCE in 10 lines with picture paths.
