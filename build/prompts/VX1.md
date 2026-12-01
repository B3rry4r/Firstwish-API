BUILDER VX1 (the live video failure the owner hit) | TIER T2 (a paid thing) | Budget 120 steps. A video asked for on the live site is made, and the wish page shows its making and its end without a second press. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=vx1; logs $S/build/logs/vx1-*.log). NEVER commit the web's tsconfig.json.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read /home/user/Firstwish-API/build/common-rules.md; rulings IK3, IK4, IK4a, IK6h to IK6m;
src/modules/render-jobs/** (chromium-video-renderer.ts: the per-render proxy at :356 listening on 127.0.0.1, the launch flags at :683-695); the
web's app/app/wishes/[id]/page.tsx (the video sheet) and scripts/live/flows/v1-video.mjs.
What happened on the live site (Railway, Debian's own `chromium` package from apt at /usr/bin/chromium, not Playwright's build; playwright-core
1.63; PROCESS_ROLE=render-worker; the web at https://firstwish.moxnafrica.com): the worker logged
  "render <id> failed: page.goto: net::ERR_PROXY_CONNECTION_FAILED at https://firstwish.moxnafrica.com/render/[token]"
and the person's wish page showed nothing of the making; only after pressing again did it say "not made, last try failed, ask again".
Work: API branch `vx1` from ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/vx1 (`npm ci`, `npx prisma generate`); web branch `vx1` from
web ccr-91b3ed11-fx445c (head in your spawn line) in $S/build/wt/vx1-web (`npm ci`); stack by scripts/live/stack.mjs (name vx1, ports 5320-5339),
BUILT; two API processes as in V1 (web and render-worker, RENDER_ADAPTER=chromium).
 1. Reproduce with Debian's chromium: get Debian's chromium build onto this machine without touching the system (e.g. `apt-get download chromium
    chromium-common` and unpack into $S, or a Debian container image if one can be run) and point RENDER_CHROMIUM_PATH at it. FIRST show the same
    ERR_PROXY_CONNECTION_FAILED (or say plainly it does not happen here). Find the cause (file:line and why: the proxy's listen address or
    lifetime, the bypass list, the host-resolver rules with this Chromium, proxy auth with this build, IPv4 against IPv6) and fix it in the
    recorder so it works with BOTH Debian's chromium and Playwright's build. A spec where it can be one.
 2. The worker's log line on a failure names the stage and the cause in plain words (no token).
 3. The wish page: after the person asks (and pays), the sheet shows "being made" with progress while the server says so, then ready or the
    failure words with "Ask again", by itself (it reads the server's state on a timer while making; no second press needed). Run v1-video.mjs.
Prove on the stack with Debian's chromium: a house-style video and a Studio video done end to end (MP4 h264 1080 x 1920 30 fps); a forced
failure shows on the page by itself within 10 s of the server knowing.
Checks: API: typecheck; the WHOLE `npm run lint`; scripts/gates.sh; check-contracts, check-drift, check-routes; the render-jobs specs. Web: `npx tsc
--noEmit`, `npm run gates` (0 new), `npm run test:client`, `npm run lint` (863 or fewer), `npm run build`. Commit on the vx1 branches; do not push;
stop what you started by PID (Chromium and ffmpeg too); remove your worktrees and recordings; drop your databases. Hand back ONCE in 10 lines:
heads; the cause (file:line); numbers; NOT run.
