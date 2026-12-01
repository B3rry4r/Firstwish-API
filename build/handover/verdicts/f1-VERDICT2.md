# VERDICT F1 round 1 (web f1 60022b6, API ccr-91b3ed11-fx445c): MERGE
1. M2 closed: 5 bare visits + 3 reloads: wishes on server 0 (live 0, deleted 0). Name typed: 1 kept (id in link). Photo only: kept (live 2, removed 0).
   Open existing by ?id= and leave: still live, removed 0. Home points at the newest draft with content.
2. ?for=Mum creates one draft at once (name Mum, status draft, at=kind) and Home shows it. ?kind=love&style=classic created none (style not a start choice there; not probed further).
3. R10: localStorage, sessionStorage, IndexedDB, cookies (document.cookie) empty before and after; w4/w5b flows' own store checks also pass. httpOnly session cookie not readable by design.
4. L6: no name in any address after the welcome (trail /sign-up, /welcome) nor in any Referer to /v1; Referrer-Policy strict-origin-when-cross-origin sent on /app and /sign-in.
5. M7: two bad files, remove the second then the first: refusal words clear each time (last: "At least 6 photos").
6. Flows green: w4-maker1 102/0, p-w5 32/0, w5-maker2 97/0, w5b 29/0, w6-maker3 140/0 (fail count 0).
7. Flow edits (only w4-maker1, w6-maker3 changed; p-w5, w5-maker2, w5b untouched): they assert the new behaviour (bare start makes nothing, first words make the draft) and L2's written date. None hides a break.
   One loosening: w6 accepts "already passed" OR "at least a minute" for the refused open time; server now says "That time has already passed." Acceptable, low.
8. tsc 0; gates 0 fail (289 accepted, none new); lint 771 warnings (<=863, 0 errors); build ok (stack built).
NOT run: L3, reload-crash tab case. Stack stopped by PID, worktrees removed.
