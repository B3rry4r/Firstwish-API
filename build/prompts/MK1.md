BUILDER MK1 (the owner: "Say it, Type it, Write it for me: what kind of silly inputs are these; the design is unbalanced") | TIER T1 | Budget 90 steps.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/mk1-*.log). Read build/common-rules.md (copy),
ruling MK1 in build/rulings-phase3.md (the pattern to build, word for word), and $S/build/ma1/REPORT.md findings 1, 2, 3, 5, 8 (pictures in $S/build/ma1/pics).
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Files: components/app/maker/Write.tsx, Voice.tsx, Fields.tsx (letter and reasons
only; the photo-order button at Fields.tsx:172 is MK2's, leave it), Maker.tsx (layout only), lib/occasions.ts (words-step hints), gather.css or the maker css.
Work: web branch `mk1` from web ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/mk1 (`npm ci`); API worktree $S/build/wt/mk1-api at API
ccr-91b3ed11-fx445c; stack by scripts/live/stack.mjs (name mk1, ports 5440-5459, TEST_DB_PREFIX=mk1), BUILT, stand-in providers.
 1. FIRST pictures of the words step as it is (Love birthday letter, Celebration graduation letter, a reasons list) at 360 and 1440, light.
 2. Build ruling MK1: the letter box first ("Your letter"), "Help me write it" right under it, its panel (type or Speak, then "Write my letter";
    the draft shown; "Use this" asks Replace or Add after when the box has words; Undo for the last change), the voice note below with its
    plain label. The same for every kind (Love, Celebration, Group, Wedding, Team) and for the reasons list ("Use these": replace or add).
 3. At 360 every control is reachable above the sticky Continue (the page has room under the last control); at 1440 the form column is
    balanced with the preview (no lone short button, no big gap under the title): measure the edges and write the numbers.
 4. Back and reload keep the letter, the voice note and an open draft's words; nothing typed is ever lost without the person choosing it.
Pictures after, the same set plus dark. Checks: `npx tsc --noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint` (863 or fewer),
`npm run check:css`, `npm run build`. No overflow at 360. Commit on mk1; do not push; stop your stack by PID; remove your worktrees. Hand back ONCE in
8 lines: claims one per line, each testable.
