# V-DRIFT-FIX-2A (verifier brief, 9 Dec 2026). Sonnet. T2: it changes what a PAID, SEALED wish allows. Paste the builder's round-1 claims at the end when spawning.

VERIFIER DRIFT-FIX-2A | TIER T2 | Budget 100 steps. You built none of it and change no product code, test or gate. Test, do not trust.
Read /home/user/Firstwish-API/build/common-rules.md and build/prompts/fixbatch/VERIFIER.md, then the builder's brief build/prompts/DRIFT-FIX-2A.md
and the lead's round-1 text (JOURNAL.md, 9 Dec, "DRIFT-FIX-2A"). Branch drift-fix-2a in both repos; bases: web 6710b09, API the merge-base with ccr.
THE DESIGN is web 71113ca. Compare THREE ways (design, base, branch); "also on base: yes/no" on every finding.
What it restores: /app/wishes/[id] "Preview" (sealed, live) and the row "Change it / Edit it before it opens." (sealed); /showing "Featured
styles" shelf (the owner's picks first); /styles/[slug] four-frame showcase for styles with a look. To make "Change it" work the API now
lets the OWNER edit a SEALED wish nobody has opened: name, words, pictures, open date (src/modules/wishes/wishes.service.ts patch and
add-photos; spec df2a-sealed-edit.spec.ts; 3 assertions changed in wishes.contract.spec.ts), and the maker opens a sealed wish for editing
(components/app/maker/Maker.tsx, Seal.tsx, lib/maker.ts: outside the builder's fence, so check the maker hardest).
A. THE SEALED EDIT, attacked on a local stack and with temp specs (yours, not committed; `TEST_DB_PREFIX=vdf2a node scripts/test-runner.mjs`):
 1. Limits: a sealed wish was paid at a level. Can the edit add more pictures, longer words, a voice note or an extra than that level and
    its add-ons allow? Whatever a draft refuses at that level, the sealed edit must refuse the same way. Anything that would change the
    price must be refused; nothing is charged or refunded (ledger rows before = after).
 2. Screening and moderation: where is a wish's content screened (screening-results, moderation, publish to Now Showing)? If it is
    screened at or after seal, an edit after seal must be screened the same way; a wish waiting for or listed on Now Showing must not
    change under the team's decision (what should happen: refuse, or withdraw the request; say which the code does).
 3. The open job: move the date later, earlier, twice, and to one minute ahead: exactly one open happens at the new time (no open at the
    old time, no second job); every mail or notice tied to the old time (receiver notice, reminders, anniversary) follows the new one.
    Race: an edit at the very moment the wish opens (20 rounds): either the edit wins before the open or it is refused; never an opened
    wish with half-new content. A receiver opening first makes every later edit 409.
 4. Files: removing a picture from a sealed wish: ruling in build/rulings-phase3.md line ~255 says a file in a sealed wish cannot be
    deleted by any race. What happens to the file row and the storage count; is a removed picture still served at its old URL?
 5. Who: only the owner (and a business member with the right role for a client wish); another account, a receiver, a signed-out caller,
    staff: refused. An erased or removed wish: refused. Gather: a sealed wish with friends' contributions; QR card (code and link unchanged).
 6. The fixed fields (kind, occasion, style, keep, passcode, content.opening, owner, number, link, ticket) cannot be changed by any
    payload shape (nested, null, extra keys, the add-photos route, PATCH with content containing them).
B. THE MAKER (shared, outside the fence): a new wish from start to pay; continue a draft; a paid draft not yet sealed; the business
   maker for a client wish; Studio-made styles in the maker: each behaves as on the base (walk them on base and branch, compare the
   steps shown). In edit mode on a sealed wish: only name, words, pictures and When show; no pay step, no style or kind step; leaving
   and coming back keeps the edit; the wish page then shows the change and Preview plays it. The design's landing step (`step=3`) versus
   today's: which question does "Change it" land on, and is it the design's?
C. PREVIEW: on a sealed and on a live wish it opens the played wish in a new tab WITHOUT counting an open, starting the wish's life,
   sending any notice or changing version/state (query the rows before and after); a signed-out person or another account opening that
   preview URL gets nothing of the wish.
D. /showing: the shelf sits where the design put it (order of sections: compare with 71113ca), the heading, "All N styles" with the real
   count, four posters = the owner's picks that are on (lib/styles.ts picksFirst), each poster plays or links as on /styles. With a pick
   switched off the next one takes its place. /creators (also draws WishFrames) looks exactly as on the base.
E. /styles/[slug]: a style with a look shows the showcase section as designed; no internal code ("FW-HOUSE") anywhere; the frames carry
   the same pictures the played house wish shows; a style without a look keeps "Watch it move"; 5 styles of each sort.
F. Everywhere: overflow 0 at 360 and 390, zero console errors, light and dark; design-lock tools: scope_fence.py --repo <web worktree>
   --base 6710b09 --head <head> --brief build/prompts/DRIFT-FIX-2A.md (the three maker files will be outside: report them, the lead
   knows); route_components.py lines for /app/wishes/[id], /showing, /styles/[slug], /app/new.
G. Checks: web tsc, `python3 scripts/gates/run.py`, test:client, scripts/check-df2a.mjs (pass on branch, fail on base); API lint, tsc,
   gates, contracts check, every path in build/handover/tools/invariants.txt plus src/modules/wishes src/modules/wish-keeps
   src/modules/stored-files src/modules/gather src/modules/public-wishes src/modules/showing src/modules/notices. Read the 3 changed
   assertions in wishes.contract.spec.ts: do they still pin every field that must stay locked? Say whether the FULL suite was run.
Verdict `merge` or `fix`; findings by severity with file:line and repro; each claim held or not; NOT RUN list. Pictures to
$S/build/vdf2apics; temp specs to $S/build/vdf2a/. Hand back ONCE in 22 lines with nothing running; remove worktrees (git checkout --
tsconfig.json first); stack down; drop your databases; stop what you start by PID; never push, never commit.
CLAIMS (paste the builder's round-1 claims here, one per line):
