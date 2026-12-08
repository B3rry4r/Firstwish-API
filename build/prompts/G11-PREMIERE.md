TASK G11-PREMIERE (launch: pricing Premiere card and extras rows) | TIER T1 | API + web | Budget 180 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, row 20 of build/handover/notes/doc-gap/REPORT.md (API repo),
the live pricing Premiere card and extras rows; API wish-extras/wish-clips.ts (rules exist); web maker Photos.tsx, lib/files.ts; the engine
(lib/engine) and one existing style. Worktrees g11-api, g11-web (`git worktree add -b g11 ...`). Stack g11, ports 6260-6279, TEST_DB_PREFIX=g11.
Migration stamp 20261222090000 or later.
 1. Clip upload in the maker for a Premiere wish: up to three clips of up to 15 seconds each (trim in the browser if longer: pick the
    15 seconds), plus the paid extra clip and the 60-second clip as the price book says; same upload path, screening and sizes pipeline as
    photos (add a video kind if missing: mp4/h264 out, poster frame). Limits from the server, never typed in the web.
 2. Playback: clips play in the wish as their own chapter (muted autoplay with tap for sound, poster first, no layout jump) in every style
    that has a media chapter; a style without one shows clips as a short reel chapter. Make one style video-first ("Premiere") using the
    existing engine pieces, so the card's promise has a style made for it.
 3. The video export (render) includes the clips.
Specs: clip count/length limits per ticket, another account's clip, a moment/keepsake wish cannot add clips unless it buys the extra.
Tests: affected specs; registry/contracts; web sync, tsc, lint, test:client, build; drive upload + playback at 360/390 light/dark to
$S/build/g11pics (use a generated test clip, e.g. ffmpeg testsrc, if ffmpeg exists; else a tiny mp4 fixture). Commit on g11 both repos;
do not push; stop by PID. Hand back ONCE in 12 lines.
