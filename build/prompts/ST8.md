TASK ST8 (LIVE-AI5 finding) | TIER T1 | bundle API (+ web only if needed) | Budget 90 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST7.md, $S/build/liveai5/REPORT.md and
editor-390-light.png, preview-390-light.png. Never call the real Anthropic API. Worktree API $S/build/wt/st8-api (API head in spawn line); web read only
unless a fix needs it ($S/build/wt/st8-web); stack st8, ports 5660-5679, TEST_DB_PREFIX=st8.
 1. MED: a live draft (set Celebration · Birthday, the set's own arch photo on the cover, every word on the cream ground below it) drew the kicker
    "HAPPY BIRTHDAY" in gold rgb(226,189,122) on cream: 1.61:1, and the checker let it pass. Find which theme role each set's own words use (title,
    kicker, greeting, date, small lines: from the web's set components, not guessed), and judge every role that draws words on that scene's ground at
    3:1 for 24 px and up, 4.5:1 below, on every scene: no photo, the set's own photo (words off it) and an added photo. A role that draws no words
    (a soft fill, a line) is not judged. Problem code + path, so the one retry fixes it.
 2. Specs: the live case is refused at scenes.cover.<role>; a fixed palette passes; each built-in set's default palette passes (no house style refused);
    the stand-in draft passes.
Tests: API tsc, lint, gates (0 new; no toFixed/parseFloat), contracts, studio specs. Commit on st8, do not push; stop what you start by PID; remove
worktrees. Hand back ONCE in 10 lines.
