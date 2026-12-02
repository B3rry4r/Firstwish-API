W26 verdict: MERGE (web w26 c7564e7 on e40f596). Nothing run beyond the checks below; fixed nothing.
- /creators at 360/390/1440, light+dark: two tickets (Start free / Become a Creator), one "Add Signed" line (₦5,000, 30 days from server), overflow 0 at all sizes.
- Buttons: signed out -> /sign-up?next=/app/creator?plan=open|creator|signed; signed in -> /app/creator?plan=open|creator|signed.
- Plan lists: tickets and Studio sheet show identical words (lib/plan-gives.ts); sheet text and Studio otherwise identical to base (Move to Creator, Add Signed present).
- Built-site console errors on /creators, /app/creator/studio, /, /pricing: none on branch, none on base; 0 new.
- tsc clean; gates 0 fail (289 accepted); lint 786 warnings 0 errors (cap 863); build ok; diff touches only creators page, Sheets.tsx, lib (2), site.css.
- Cosmetic only, not blocking: at 1440 the two tickets sit left, half the row empty; Creator button sits lower than Open's (4 vs 3 items).
Notes: $S/build/verify/w26/NOTES.md (pictures in pics/).
