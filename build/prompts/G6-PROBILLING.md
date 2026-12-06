TASK G6-PROBILLING (launch: pricing Pro heading, terms "Pro", pricing Pro footnote) | TIER T2 money | API + web | Budget 180 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, rows 9, 10, 11 of
$S/build/doc-gap/REPORT.md, the live pricing Pro section and terms "Pro", build/rulings-phase3.md OW5, OW6, OW8 (Vault overage free up to 10%
of the plan's storage, a whole block only past that); API pro-business/plan-view.ts, purchases/business-handlers.ts, vault/vault-space.service.ts.
Worktrees: `git worktree add -b g6 $S/build/wt/g6-api <api head>` and g6-web (heads in the spawn line). Stack g6, ports 6080-6099,
TEST_DB_PREFIX=g6. Paystack sandbox/stand-ins only; never a real charge.
 1. Pay monthly by card: the first card payment saves the Paystack authorization; the plan renews monthly by charging it (job, idempotent,
    retries with a grace period, then the plan lapses in words; the owner can cancel renewal and remove the card). Renewal reminder uses the
    G5 "plan renews soon" mail if present, else note it.
 2. Three months ahead by transfer: a 3-month option priced 3x the monthly price (or as the price book says), adds 3 months.
 3. Price lock: a business that joins before 31 January 2027 keeps the price it joined at for 12 months from joining (stored on the
    business, used by every renewal, shown on the plan screen as "Your price is kept until <date>").
 4. Vault overage billed monthly: at month end, from the peak recorded per month: free up to 10% over the plan's storage; past that, whole
    blocks at the price-book block price, charged to the saved card or added as a payable bill shown on the plan screen.
Money attacks in specs: renewal charged twice (replay, two workers), a failed charge, card removed mid-cycle, plan cancelled then renewal job
runs, price-lock date edges (30/31 Jan), overage at exactly 10%, amounts in minor units only.
Tests: affected specs; migrations named and stamped; registry/contracts if routes change; web sync, tsc, lint, test:client, build; plan
screens in a browser at 360/390 light/dark to $S/build/g6pics. Commit on g6 in both repos; do not push; stop by PID.
Hand back ONCE in 12 lines with head shas, one claim per line.
