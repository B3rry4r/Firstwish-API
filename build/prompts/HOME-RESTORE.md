# HOME-RESTORE (brief as given on 8 Dec 2026; $S = the session scratch folder)

TASK HOME-RESTORE | TIER T1 | web (+ API only if a read is missing) | Budget 180 steps. A separate verifier checks you against the design.
Read /home/user/Firstwish-API/build/common-rules.md first. The owner is furious: the Home tab (/app) is NOT the design. THE DESIGN is the web
commit 71113ca (16 Nov, before wiring): app/app/page.tsx -> components/app/feed/Feed.tsx with Stories.tsx, Rail.tsx, Cards.tsx, Live.tsx,
Aside.tsx, Player.tsx, Gallery.tsx, glyphs.tsx, yours.ts, spaces.ts and their CSS (find it: `git show 71113ca:<path>`, `git grep -n fe- 71113ca -- styles`).
That design: tabs For you / Following / Styles; a row of circles like stories (creators, new styles); one public wish per screen, snapping,
playing in view, with the social actions on a rail (react, save, share, creator, follow); every few wishes a card of another kind (a kind to
start with, the offer, the Pass, Concierge); an end card; Following empty state; overlays (wish player, style player, story viewer); a desktop
aside; the "yours" hello / one card if something needs doing. Commit 5203eb4 (W3, 16 Nov) deleted it and wrote components/app/feed/Home.tsx
(greeting, a card, a feed block, "Your wishes" list) - that is the bug. Same for creator accounts (in the design a creator is greeted as @handle).
DO: rebuild Home to the 71113ca design exactly (structure, order, sizes, CSS, words) for normal and creator accounts, at 360/390 phone and
1280/1440 desktop, light and dark. Port the deleted components back; wire every read and action to the REAL server through lib/ (never
localStorage, never lib/*-fixtures, never sample data: rule R10 and the web gates). Map: feed pages -> GET /v1/showing (+ cursor), styles tab ->
styles reads, creators circles -> creators reads, react -> PUT/DELETE /v1/feed/wishes/:id/reaction, share -> POST /v1/feed/wishes/:id/shares,
save -> the saves the Saved page uses, follow -> the follow the creator page uses. Following tab: if no server read filters showing by followed
creators, add one in the API (branch home-restore there too; registry + contracts export + web contracts sync; a spec). Keep what was added since
and works (Saved page, "Make one like this" and Report on a feed wish, real follower counts, nextCursor paging) but place them inside the design's
own controls (e.g. the rail or the card's existing menu), adding no new visual pattern; list any you could not place. Your wishes stay on the
Wishes tab (/app/wishes); do not delete that page. Remove the greeting-and-list layout.
Setup: S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Branch home-restore exists in both repos (no -b):
`git -C /home/user/Firstwish-web worktree add $S/build/wt/hr-web home-restore` (and hr-api if you need the API); cp -al node_modules in.
Stack: API `scripts/stack.sh up hr 6980` (from the API worktree or clone), STACK_WEB_ORIGINS=http://127.0.0.1:6981; web next build && next start -p 6981.
Seed a few showing wishes, styles and two creators (one followed) so every tab and card kind shows. To see the design, build 71113ca in its own
detached worktree ($S/build/wt/hr-design, port 6982; it runs on its own device data) and take the same screenshots.
Proof: side-by-side pictures design vs yours at 390 and 1440, light and dark, normal and creator, every tab, to $S/build/hrpics; overflow 0 at 360
and 390; zero console errors; snapping works; one wish plays at a time.
Checks (EXIT lines in quiet logs): web tsc, `python3 scripts/gates/run.py`, lint, test:client, next build; API (if touched) lint, tsc, gates,
contracts, affected specs via `TEST_DB_PREFIX=hr node scripts/test-runner.mjs`. Never edit scripts/gates/**. Never push; commit on home-restore
with the two lines: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> / Claude-Session: https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa
Stop what you started by PID, `stack.sh down hr`, remove worktrees (keep branches). Hand back ONCE in 12 lines: heads, what was restored, the
real reads used, anything of the design you could not match and why, checks with EXIT, and claims for the verifier, one per line.
