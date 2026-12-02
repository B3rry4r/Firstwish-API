VERDICT W25: FIX FIRST (NOT run: test:client, check:css, the creator flows in scripts/live/flows, the sign-up carry of ?plan=).
Passed: tsc 0 errors; gates 0 fail (289 accepted, no new); lint 786 warnings (<=863); next build ok; diff = 5 files (plan sheet, creators page, hero, 2 css) only.
1. Plan sheet 360/390/1440 light+dark: each plan is its own card, name+Yours tag+price on one row, description as bullets, no overlap or overflow, current plan marked
   (Open and Creator both checked), prices from the server (Free / N7,500 a month / Signed N5,000); Add Signed opens its payment sheet; Move to Open asks, then "ending" holds.
   LOW: at 360 the main button "MOVE TO CREATOR . N7,500 A MONTH" still wraps to two lines (pic pics/plan-open-dark-360.png). "Turn Signed off" is 3 lines (it was before).
2. /creators signed out: hero, each of 3 tickets, closing all go to /sign-up?next=/app/creator (tickets add ?plan=open|creator|signed); a fresh sign-up through Welcome lands on /app/creator.
   "Questions? Write to us" (hero and closing) opens /contact. MEDIUM (blocks): a SIGNED-IN person clicking hero or a ticket lands on /app, NOT /app/creator (sign-up redirects them home and drops next).
   Also: closing lead text and ticket button words were changed ("Start free"/"Start building"), beyond the button target.
Pictures and scripts: $S/build/verify/w25/pics/, drive1-4.mjs. Stack stopped by PID, worktrees removed.
