# DRIFT-FIX-3 (the three regressions of the last design comparison, notes/design-drift/REPORT-2A.md; owner ruling R24). Written 9 Dec.

TASK DRIFT-FIX-3 | T1 build; part 1 is verified as T2 (it shows money to staff) | API + web | bundle of 4 | branches `drift-fix-3` in BOTH
repos (made by the lead from the work branches) | Budget 150 steps | Sonnet. Hand back ONCE, 16 lines, ending with your claims one per line.
Prefix df3, ports 6960-6962, $S in the spawn line. Read /home/user/Firstwish-API/build/common-rules.md first. Never push.
WHY: on 16 Nov three designed parts were dropped when their screens were wired to the real server, because the server did not give the
data. The owner's rules: the design is not changed, and nothing is faked. So the SERVER gives the data and the designed part comes back
on real data. THE DESIGN is web commit 71113ca (`git show 71113ca:<file>`): reuse its markup and classes wherever they still fit.
1. /admin/payments. Design components/admin/c/Payments.tsx lines 13 and 65: chips "State": All, Paid, Failed, Refund started, Refunded,
   each with a count. Now (line 78): "Show: All, Refund due". Bring the State chips back with real counts for the current search. Server:
   the staff payments read (src/modules/refunds/admin-payments.service.ts, refunds.controller.ts): a state filter and a count per state.
   Write the mapping from the server's payment and refund states to the four designed words ONCE in the code and pin it with a spec.
   "Refund due" was built later on purpose: it stays, as its own control beside the State chips.
2. /app/pro/wishes/[id]. Design app/app/pro/wishes/[id]/page.tsx lines 52-53: row "Favourites" with "N of M" (hearts of frames), and row
   "Shoot in the Vault" linking to /app/pro/vault/<shoot> when the reveal came from a Vault shoot. Now: only N, no Vault row. Server: the
   business wish read gives the frames total and the shoot id, only to the business that owns both; a member who may not open the Vault
   gets no link that would refuse them (follow the Vault's own permission). "Finish this wish" (built later) stays.
3. /admin/team. Design components/admin/d/Team.tsx line 59: block "What each role may open": each role's name, its line, and the sections
   it may open ("Every section" when all). Server: give the REAL role-to-section access from the one table the staff guard enforces
   (never a second hand-written list), and a spec that fails if the two ever differ.
4. Bug: /admin/wishes logs React "two children with the same key" (the house wishes' rows): components/admin/Wishes.tsx row key.
RULES: every new field or route goes through the contract registry, `npm run contracts:export`, and the copy to web lib/contracts (the
stamp line changes); web types come from the contract, never hand-written. API tests only via `node scripts/test-runner.mjs <specs>`.
No migration and nothing that moves money: if a part needs either, stop and hand back.
PROVE on your local stack (stand-in providers, example.com addresses): (a) payments seeded with at least one payment in each of the four
states: each chip's count equals the rows listed under it, also after a search narrows the list (numbers); (b) a reveal wish from a Vault
shoot with hearts: "N of M" equals the database, the Vault row opens that shoot; (c) the team block lists what the guard allows; (d)
specs: counts by state, staff permission unchanged (a staff role without payments is refused as before), another business's member gets
404 and never sees a shoot id, role access equals the guard's table; each new spec red on the base first; (e) pictures design | now at
390 and 1440 for the three screens into $S/build/df3pics (different files); (f) 0 console errors on the four routes at 390 and 1440,
scrollWidth <= innerWidth at 360 and 390; (g) API tsc, lint, gates.sh, affected specs; web tsc, gates (python3 scripts/gates/run.py),
lint, test:client, next build (only inside your web worktree): EXIT lines. A repo check scripts/check-df3.mjs that walks (a) to (c).
Fence: API src/modules/refunds/** (the staff payments READ only), the business wish read (src/modules/pro-business/** or business/**:
name the file first), the staff team read (src/modules/staff-accounts/**, staff-reads/**, role-access/**), contracts/**. Web:
components/admin/c/Payments.tsx, components/admin/d/Team.tsx, components/admin/Wishes.tsx, app/app/pro/wishes/[id]/page.tsx, the lib
files those four read from, lib/contracts (the copy), scripts/check-df3.mjs. Deny: everything else, scripts/gates/** and its baseline.
Machine: 4 CPUs, 15 GB, three other heavy agents: one build at a time, every long command to a log with an EXIT line, look again within
4 minutes, re-run a timeout alone before believing it. Stop what you start by PID (never pkill), `stack.sh down df3`, drop your
databases, remove your worktrees. No real person's email address in any file, picture name or report.
