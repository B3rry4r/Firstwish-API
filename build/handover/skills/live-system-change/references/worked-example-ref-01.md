# Worked example: referral codes on a page where people were already paying (REF-01)

Figures and lessons only. 14 Oct 2026. A paid registration page was taking ₦2,000 per person (200000
kobo) while the owner asked for referral codes. "Nothing that works today may change for someone who
uses no code" was the first line of the builder's brief.

## The ask (the owner's words, quoted in the brief)

A code names the community a registrant came from and can lower the price. First code: ₦1,200
(120000 kobo), open to 4,000 people. Past the limit it goes to the normal price and does not count
under the code. A student community will get a code at ₦1,000. Codes are made and changed by admins.

## What was built

| Part | Detail |
|---|---|
| Migration | one, stamped 20261021260000: 1 table, 2 nullable columns, 1 index, 1 seed row, 2 widened CHECKs, rollback.sql |
| Code rules | 3 to 20 letters and digits, stored upper case, matched without case; price 0 up to the offer price; limit or none; on/off, never deleted |
| Money | the row's own `amountKobo` holds the code's price; settle compares to it (unchanged) |
| Limit | paid + unpaid started in the last 30 minutes, counted and inserted under `SELECT ... FOR UPDATE` on the code row |
| Free (price 0) | no checkout; row created already paid; same "already paid" refusal applies |
| Fallback | off or full: standard price, not attributed, the answer says why |
| New routes | public check (declared in the rate-limit inventory), admin list/create/change, admin totals, a code filter on the admin list and export |
| Size | 26 files, 3,266 lines added and 26 removed; two new spec files of 913 and 672 lines |
| Cost | builder briefed for under 150 steps, verifier for under 120 |

## Where each law applied (as the brief required it)

| Law | In REF-01 |
|---|---|
| 1 additive | a new table, 2 nullable columns, new routes; no existing route renamed or retyped |
| 2 lock the old | a spec sends the no-code request and asserts the answer is byte-for-byte what main sends; protected suite checked against main's lock |
| 3 stamp | claimed in the registry, sorted after the last stamp on main |
| 4 widen | two CHECKs widened so a free coded row can exist; the verifier's first task was the migration on live-shaped pending, paid and failed rows |
| 5 rollback | refuses while a free row exists. Gap: it dropped the attribution column; see `migrations.md` section 4 |
| 6 row's own amount | 120000 on a 200000 row refused; 120000 on a coded row accepted |
| 7 last place | two concurrent registrations for place 4,000 give one winner |
| 8 held place | a pending row holds a place for 30 minutes; paid at minute 45 still settles |
| 9 to 10 parallel | the race spec uses real concurrent requests on a real database |
| 11 seed | the first code is inserted by the migration with ON CONFLICT DO NOTHING |
| 13 inventory | the new public throttle was declared (count 4 to 5) with a reason; no test was edited to pass |
| 17 verifier | listed six areas to attack and told to treat the builder's report as claims |

## The verifier's hardest checks (a model brief)

1. The migration on a database holding rows main's code made: applies, old rows unchanged, widened CHECKs
   still refuse for rows without a code, then rollback.
2. Someone who should pay cannot get a cheaper or free place: switched-off free code, full free code, odd
   case and spaces, a price changed between the check and the register, two people racing for the last
   free place, the same email or phone using a free code twice, or after paying normally.
3. Every path that settles compares to the row's own amount.
4. Nothing changes for a person with no code: the answer, the access code, the claim in the app, the
   purge, the email campaign source. A free row works with the claim and the purge.
5. Edited existing tests only add the new keys; no old assertion was weakened.
6. Admin figures come from paid rows only; rows made before the migration are in the "no code" total;
   writes are superadmin only; phones masked.

## Two things to copy

- A lean brief (exact cases to test, a file map, a step budget, no optional extras) is what keeps a
  money task cheap. A comparable payment-path task built that way cost $28 against $93 to $201 for
  looser ones.
- "Gates: the same 16 FAIL lines as main" was the pass condition. Main was not clean, and the brief
  said so, so nobody spent a round fixing what the branch did not break.
