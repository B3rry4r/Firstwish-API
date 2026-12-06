TASK QB2 (owner's QA, 6 Dec) | TIER T1 | web + API | Budget 130 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md. Worktrees $S/build/wt/qb2-web, qb2-api (heads in
the spawn line); stack qb2, ports 5920-5939, TEST_DB_PREFIX=qb2. Pictures 390 and 1440, light and dark.
 1. HIGH: a creator's profile cannot be opened. From the feed, a style card, the styles page or Follow, tapping a creator should open their profile:
    name, handle, picture, their live styles (each playable), follow. Today only Follow works. Find what exists (routes, API reads such as a public
    creator read) and wire it end to end; if the API has no public creator read, add one (public fields only: no email, no money, no bank).
 2. HIGH: the home page shows a plain top-to-bottom list, not the social feed (cards that play, swipe or scroll one by one, like a feed). Find
    the feed the code was built for (components/app/feed: Home.tsx, Gallery.tsx, Player.tsx, ShowCard.tsx) and say plainly why the live site shows
    the list: no data (then which data it needs and whether the seed has it), a fallback, a flag, or a bug. Fix what is a bug; if it is only
    missing data, make the feed still look like a feed with the house showcase wishes and styles that exist, never an empty or plain list.
Tests: specs for any API change; web tsc, lint, test:client, build; both drives in a browser. Commit on qb2 in both repos; do not push; stop what
you start by PID; remove worktrees. Hand back ONCE in 10 lines with picture paths and the plain cause of 2.
