# VERDICT F1 (head 5e498a5 on a3552e4): FIX FIRST
1. M2 NOT closed as briefed. 5 empty visits to /app/new leave 5 wishes on the SERVER (all removedAt set) and "Deleted 5" shows on /app/wishes?show=deleted
   (each "A wish you started", "30 days left to restore", Restore, Erase now). pics/m2-br-deleted.png. Cause: lib/draft.ts dropIfEmpty() sends DELETE, a soft delete.
   The server holds them 30 days. Fix needs a hard drop or a draft not made until typed. Home does point at the draft with content (pics/m2-br-home.png). A named visit is kept.
   A reload leaves a new draft each time (7 wishes, 6 removed); a crashed tab (no pagehide) leaves the open one live.
2. M2 side effect: a draft left untouched is deleted when the page is left, so /app/new?id=..&at=.. then shows "THAT WISH WAS REMOVED". Photos are not in shape()
   (lib/draft.ts:~170), so a draft that only got photos is deleted on leave (inferred from the flow failures, not run on its own).
3. L6 closed: /app signed-out goes to /sign-in?next=%2Fapp with a sign-up link; name survives reload. Privacy: the first name sits in /welcome?name=... (history, screenshots,
   and stays after Continue). It rides as Referer to the site's own /v1 calls (14 requests); nothing leaves the site with it (only fonts.googleapis/gstatic, origin-only by the browser default).
   No Referrer-Policy is set (next.config.ts:13 sets it for /render only). Low risk, but a first name in a URL is a choice for the lead; a no-referrer header would close it.
4. M3, M7, M8, L2, L9 closed at 360 and 390, light and dark (pics/m3-*, m7a-*, m7b-*, m8-*, l2-*, l9end-*, l9dlg-*; overflow 0). M8 also in Los Angeles: refused, "use midnight, Wednesday 2 December".
   M7: refusals gone after a good upload; after a second bad file, removing it did not clear it in my try (button guess may be wrong, unconfirmed).
5. L3 NOT run (needs a creator with 3 credits). L2 promo date "31 January 2027" seen only in w6 output, not on a page.
6. Flows (18 touching the maker/home/ticket/welcome; 12 ran on branch, 11 on base, rest stopped): new FAILs: p-w5, w5-maker2, w5b = real break from M2 (they open an untouched draft by id; it is gone),
   w6-maker3 = old expectation ("It ends on 2027-01-31" vs "31 January 2027", L2). Not run: w10c w10d-pickers w15b w17 w4-maker1 w6-on-base wa6a wa7c wa9b ws1 on branch.
7. tsc 0; gates 0 fail (289 accepted, none new found); lint 771 warnings (<=863); check:css ok; build ok. Diff: 14 files, all maker/home/welcome/you/studio plus lib/draft.ts, lib/api.ts, lib/reference.ts (shared, additive).
