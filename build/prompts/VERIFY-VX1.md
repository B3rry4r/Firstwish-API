VERIFIER VX1 (the live video failure) | TIER T2 | Budget 45 steps. You did not build this. Test, do not trust. You fix nothing.
Same rules as /home/user/Firstwish-API/build/prompts/R6.md lines 2 to 5 (read them; TEST_DB_PREFIX=vvx1; logs $S/build/logs/vvx1-*.log). Notes to $S/build/verify/vx1/NOTES.md.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/prompts/VX1.md (the contract); rulings IK6d (the recorder's egress) to IK6m.
Under test: API branch `vx1` head 603ceb6 and web branch `vx1` head 95b185a in your own detached worktrees $S/build/wt/vvx1 and $S/build/wt/vvx1-web.
Two API processes (web and render-worker, RENDER_ADAPTER=chromium) and the built web, ports 5340-5359.
Claims: Chromium 150+ resolves the proxy's own 127.0.0.1 through `--host-resolver-rules=MAP * ~NOTFOUND`, so the proxy was "not found"
(ERR_PROXY_CONNECTION_FAILED); chromiumHostRules() now EXCLUDEs 127.0.0.1 and localhost; the failure log names the stage in plain words; the wish
page watches the video's state whenever it is asked or rendering and shows making, ready or the failure by itself.
Attack (the recorder's browser reaching anything outside its allow list is HIGH):
 1. With the fix, a page script in the render page tries http://127.0.0.1:<the API's port>/v1/health, http://localhost:<a port you open>,
    http://[::1]:<port>, http://169.254.169.254 and http://localhost.<anything>: every one refused by the proxy (the IK6d egress rules hold).
 2. On the old head (ccr-91b3ed11-fx445c) with the same Chromium: the standalone ERR_PROXY_CONNECTION_FAILED shows; with the branch it does not.
 3. v1-video.mjs main on the branch: a house style and Studio done end to end; a forced failure (stop the worker twice) shows "not made" on the
    page by itself; time from the server knowing to the page showing it (target 10 s). The "Take it as a video" row hover FAIL: is it on the
    base head too?
 4. API: typecheck; the WHOLE `npm run lint`; scripts/gates.sh; the render-jobs specs (incl. the new one) 3 times. Web: `npx tsc --noEmit`, `npm
    run gates`, `npm run lint` (863 or fewer), `npm run build`. No token in either log.
Write $S/build/verify/vx1/VERDICT.md (20 lines or fewer): MERGE or FIX FIRST, findings with file:line, NOT run. Stop what you started by PID
(Chromium and ffmpeg too); remove your worktrees and recordings; drop your databases. Hand back ONCE in 10 lines.
