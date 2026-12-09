# V-DRIFT-FIX-2C (verifier brief, 9 Dec 2026). Sonnet. T1 with a staff-roles attack. Paste the builder's round-1 claims at the end when spawning.

VERIFIER DRIFT-FIX-2C | TIER T1 (+ roles) | Budget 70 steps. You built none of it and change no product code, test or gate. Test, do not trust.
Read /home/user/Firstwish-API/build/common-rules.md and build/prompts/fixbatch/VERIFIER.md, then the builder's brief build/prompts/DRIFT-FIX-2C.md
and the lead's round-1 text (JOURNAL.md, 9 Dec, "DRIFT-FIX-2C"). Branch drift-fix-2c in both repos (ccr merged in at round 1; compare with
`git merge-base`, never with a stale sha). THE DESIGN is web 71113ca. Compare THREE ways (design, base = ccr, branch); "also on base: yes/no"
on every finding.
What it restores, on real data: the "Decided" blocks on /admin/moderation, /admin/showing, /admin/styles/review (three new staff reads from
the audit log: E-310/311/312 in the registry); /admin/concierge/[id] "Its record", "Names and dates", the Names stat; /admin/creators payout
threshold tile, "Paid uses" column, name linking to /admin/people/<id>; /admin/support/[id] "Tied to" wish state, opens, and "Joined".
The builder touched four services outside its fence (payouts/admin-creators.service.ts, concierge.service.ts, moderation/reports.service.ts,
support.service.ts): read each diff line by line.
A. ROLES (local stack `scripts/stack.sh up vdf2c <port>`, temp specs yours, not committed, `TEST_DB_PREFIX=vdf2c node scripts/test-runner.mjs`):
 1. Each new decided read answers only the staff roles that may open its queue (same guard as the queue's own read: name the guard at
    file:line for all three); every other staff role 403; a signed-in person who is not staff 403; signed out 401. Try each role in the
    staff role list, not a sample.
 2. Nothing new on a person's own reads: the person's support thread read, the creator's own payout read, the buyer's concierge order read
    return exactly the fields they returned on base (diff the JSON keys base vs branch). The "Tied to" fields (wish state, opens, joined)
    and "by <staff name>" never reach a non-staff caller by any route or query.
 3. What a decided line may show: no private wish content, no receiver contact, no reporter identity beyond what the open queue already
    shows that role; an erased wish or erased person shows the erased wording, never old details; a line for a wish the role may not open
    is text, not a dead link.
 4. Paging and size: the decided reads are bounded (a limit, newest first); with 300 audit rows the read still answers in one query-ish
    time and returns at most the limit; a bad cursor or limit is a 400, not a 500.
 5. Moderation's block covers all three queues (reports, flagged photos, takedown requests) as the design did (71113ca
    components/admin/b/Moderation.tsx 87-95); decide one of each on the stack and see each line appear with the right word, who and when.
B. THE SCREENS, three-way, at 1280 and 1440 (390 where the admin supports it; say NOT RUN with the reason where not), light and dark:
   each restored part sits where the design put it (order of blocks, heading words, classes); a role that cannot open People sees the
   creator's name as text; empty states (no decided items, an order with no events, a thread tied to nothing) draw as the design's empty
   state or draw nothing, never a broken block; a failed decided read leaves the queue usable. Shared file components/admin/b/parts.tsx:
   list every admin route that renders DecidedLine or WishLine and open each once (zero console errors, overflow 0).
C. REGISTRY: the new DEC numbers do not collide with ccr; E-310/311/312 are unique; `contracts` check green; the web copy
   lib/contracts/firstwish-contracts.d.ts equals the API export byte for byte.
D. Checks: web tsc, `python3 scripts/gates/run.py`, test:client, scripts/check-df2c.mjs (pass on branch, fail on base: show the red run);
   API lint, tsc, gates, contracts, every path in build/handover/tools/invariants.txt plus the module folders the diff touches. Say whether
   the FULL suite was run. design-lock: scope_fence.py --repo <web worktree> --base <merge-base> --head <head> --brief
   build/prompts/DRIFT-FIX-2C.md (report what is outside; the lead knows about the four services); route_components.py counts for the
   four admin routes.
Verdict `merge` or `fix`; findings by severity with file:line and repro; each claim held or not; NOT RUN list. Pictures to
$S/build/vdf2cpics; temp specs to $S/build/vdf2c/. Use your OWN worktrees (vdf2c-api, vdf2c-web, detached at the branch heads), not the
builder's. Hand back ONCE in 20 lines with nothing running; remove your worktrees (git checkout -- tsconfig.json first); stack down; drop
your databases; stop what you start by PID; never push, never commit. Test accounts are never written into any file or picture name.
CLAIMS (paste the builder's round-1 claims here, one per line):
