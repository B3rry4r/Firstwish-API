VERDICT LAB1: MERGE (T1; web lab1 bc90aae on 8aa4b9e; API ccr-91b3ed11-fx445c)
1. Signed out and customer: /lab, /lab/motion, /lab/noir, /lab/letter, and noir with ?mode=phone&kind=birthday&autoplay=1&debug=1 all draw the 404 page. 0 focusable elements, Tab reaches nothing, meta robots noindex, raw HTML and flight data hold no lab content.
2. Staff (owner): Styles screen "Style lab" link opens /lab. /lab/noir plays (frames change). /lab/motion renders but 2 screenshots 1.5 s apart were identical (no autoplay seen; I did not compare with the base). No page errors.
3. /styles and /render/<bad token> load as expected. /w/<slug> not driven. The diff touches nothing outside app/lab/** and Styles.tsx.
4. tsc 0; gates 0 fail (289 accepted); lint 772 warnings, 0 errors (limit 863); build OK; diff is 6 files, all in app/lab/** or Styles.tsx.
Note: the 404 is a soft 404 (HTTP 200, since the gate is client-side). The brief does not ask for a 404 status.
Not run: npm run test:client (not in the verify brief), the base 8aa4b9e side by side. Stack stopped by PID, DB dropped, worktrees removed.
