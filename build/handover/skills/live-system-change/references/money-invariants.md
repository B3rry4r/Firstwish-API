# Money invariants

Read this before you write any code that creates, settles, counts, refunds or frees a paid thing.
Every rule has a spec that proves it. A rule with no spec is a wish.

Contents: 1 Row's own amount, 2 The last place, 3 Held places, 4 Idempotency-Key, 5 Webhooks and the
reported charge, 6 Delete and erase paths, 7 Free paths, 8 Balances and units, 9 The spec list.

Examples use the paid registration page (standard price ₦2,000 = 200000 kobo, a code at ₦1,200 =
120000 kobo, limit 4,000, hold 30 minutes). The numbers are real; the SQL is generic.

## 1. Compare against the row's own amount

The price a person must pay is written on THEIR row when the row is created (`amountKobo`).
Settle, verify, the webhook and the re-check sweep all test the payment against that row, never against
a config value, a constant, or the current price of a code.

- Settle rule: `paidKobo >= row.amountKobo`, same currency, same reference. Under it, refuse and keep
  the row pending (or failed, if your flow keeps failures for refunds).
- Why the row: a code's price can change after the row exists. A person who started at ₦1,200 must be
  settled against ₦1,200 even if the code now says ₦1,500, and a ₦2,000 row must never settle on ₦1,200.
- A new price rule changes only the rows made after it. Existing rows are never recomputed.
- Specs: (a) 120000 paid on a 200000 row is refused; (b) 120000 on a 120000 row is accepted; (c) the
  code's price is edited after the row exists, the row still settles at its own amount; (d) a payment
  in another currency is refused; (e) the same checks through each path that settles: verify route,
  webhook, sweep. A fix to one path that misses another is the usual defect.

## 2. The last place is taken under a row lock

A limited thing (a code limit, a ticket count, an event capacity) is a counter. Two people asking for
the last place must not both get it.

```
BEGIN;
SELECT id FROM "Code" WHERE code = $1 FOR UPDATE;   -- lock the COUNTER row, not the table
-- count what holds a place (paid + unexpired holds), compare with the limit
-- INSERT the registration (or decline it)          -- same transaction
COMMIT;
```

- Count and insert happen in the SAME transaction as the lock. The second caller waits, then counts the
  first caller's row.
- Lock one row, in a fixed order if you ever lock two (code row first, then anything else), so two
  requests cannot deadlock each other.
- Do not call a payment provider while holding the lock. Create the row, commit, then call out.
- A public "does it apply?" check may read without the lock. It only advises. The registration decides
  again, inside the lock.
- A decline is not an error for the person: past the limit they register at the standard price and the
  row is NOT attributed to the code (the owner's rule). The answer says why.
- Spec: see section 9, "last place". Reading the code is not a spec.

## 3. Held places expire, and a late payment is still honoured

A person on the payment window holds a place. It must not be held forever.

- The count is `paid + unpaid rows started in the last 30 minutes`. Older unpaid rows hold nothing.
  Failed rows (a second payment kept for a refund) hold nothing.
- Expiry is computed in the query from a timestamp, not by a job that might be late. A sweep may tidy,
  but the count is right without it.
- What a payment that arrives after the hold ended does is a per-feature decision, written in the brief. Settle
  always runs its own checks (section 1). Then:
  - **Price tier** (REF-01: the first 4,000 get a cheaper price). Settle never looks at the limit. The late payer
    keeps the price they were quoted; the worst case is one more cheap place, never an oversold one.
  - **Tickets, stock or seats** (a real capacity). Settle must look at the limit: it takes the same row lock as
    section 2, re-counts paid rows plus live holds, and seats the payer only if a place is left. If none is left,
    the payment is refunded (never seated). Without this, a slow payer oversells the event.
- Specs: a row at 29 minutes holds a place; at 31 minutes it does not. Price tier: a row paid at 45 minutes still
  settles, and with the limit full of fresh holds the next person falls back to the standard price. Tickets: a
  row paid at 45 minutes settles only if a place is left, and is refunded when the last one went to someone
  else; the count never passes the limit, even with 20 racers and a late payer together.

## 4. Idempotency-Key on every write that moves money

- The client sends `Idempotency-Key` (a fresh UUID per attempt it wants to be one attempt).
- The server stores key, caller, a hash of the request and the answer. A replay with the same key and the
  same body returns the FIRST answer and charges nothing again. The same key with a different body answers
  409 `idempotency_key_reused`, not a second charge.
- Insert the key row first, under a unique index. Two requests with the same key at the same instant: one
  inserts and runs; each racer that arrives while it runs answers 409 `idempotency_in_progress` (no charge); once
  the answer is stored, a retry with that key gets the stored answer.
- A failed READ after a successful charge must not lead to a second charge. The retry carries the same
  key. (A verifier found this double charge before it shipped.)
- Specs: same key x10 in parallel gives exactly one charge; the other nine answer 409 `idempotency_in_progress`
  or, if they landed after the answer was stored, the first answer replayed; then one more retry gets the stored
  answer. Same key with a changed amount answers 409 `idempotency_key_reused`; a retry after a simulated timeout
  charges once.

## 5. Webhooks and the charge they report

- Verify the signature on the raw body first. Reject if wrong, before any database work.
- Then compare what the webhook says it charged (amount, currency, reference) with the ROW, exactly as
  section 1. A webhook that ignores the charge it reports is a hole: a verifier caught one.
- Act once per event id. A replay changes nothing and still answers 2xx so the provider stops retrying.
- The webhook and the verify route may both settle the same row. Take the row lock; the second sees it
  already settled and does nothing.
- An unknown reference is logged and answered 2xx. Never create a row from a webhook.
- Specs: five identical deliveries settle once; a wrong amount is refused; a bad signature is refused with
  no database write; webhook-then-verify and verify-then-webhook both end with one settlement.

## 6. Delete and erase paths

Every path that frees a place or releases an identifier is a concurrency path too.

- Two deletes at the same moment freed extra places (a blocker, caught before launch). Derive the count
  from rows under the same lock; never `counter - 1` from a stale read.
- Erasing an account removes the proof as well: a phone or email must not stay marked verified. Release a
  phone number only after the new owner has proved it, never before (a high finding).
- Specs: two parallel deletes free exactly two places; erase then re-register works; a released phone
  cannot be claimed before it is proven.

## 7. Free paths

A price of 0 is a real path with its own risks: nobody pays, so nothing else protects the place.

- The row is created already paid (`paidKobo 0`, `paidAt` now). No checkout, no provider call.
- Database rules allow it only for the new case: the widened CHECKs accept amount 0 and a missing
  transaction id only when the row carries a code. Old-style rows are refused exactly as before.
- Every guard of the paid path still applies: the "this phone or email already paid" refusal (one person
  cannot use a free code twice, nor use it after paying), the limit and its lock, case and spaces
  normalised, switched-off and full codes fall back to the standard price.
- Anything that reads paid rows must tolerate no transaction id: the claim in the app, the sweep, the
  purge, the admin list, exports.
- Specs: free code twice by one email is refused; free after a normal paid row is refused; a switched-off
  free code charges the standard price; the race for the last free place gives one winner.

## 8. Balances and units

- Money is an integer in kobo on the wire and in the database. No floats, no "naira" fields.
- Fees and prices come from config or the owner, never from a design or an agent's guess (law 18).
- The provider's balance is the truth. Never add up our own rows and show that as a balance.
- Credits (a count) are never shown as money.
- Admin totals come from the server, from paid rows only. Pending and failed rows are not money; failed
  rows are counted apart because they are kept for refunds. Rows made before your migration belong in
  the "no code" total.

## 9. The spec list (copy into the brief)

| Invariant | Spec | Pass condition |
|---|---|---|
| Row's own amount | underpay, exact, price edited later, wrong currency, each settle path | 120000 on a 200000 row refused; 120000 on a 120000 row accepted |
| Last place | `parallel_probe.py ... -n 20 --expect 201:1 --expect 409:19` or a jest spec with `Promise.all` of 20 | exactly 1 winner; count never above the limit |
| Held place | clock moved 29 and 31 minutes; a payment at minute 45 | holds at 29, not at 31; late payment settles for a price tier, is refunded when sold out for tickets or stock |
| Idempotency | same key x10 parallel; then a retry; same key new body | 1 charge; the other 9 are 409 `idempotency_in_progress` (or the stored answer if late); retry gets the stored answer; new body 409 `idempotency_key_reused` |
| Webhook | 5 identical deliveries; wrong amount; bad signature | 1 settlement; refused; no write |
| Delete | 2 parallel deletes | exactly 2 places freed |
| Free path | code twice, after paid, switched off, full | refused or standard price; one winner |
| Old request | same request as on main, no new field | byte-for-byte identical answer |

Run parallel specs against a stand-in on loopback with a real database. A spec with mocks for the
database proves nothing about locks.
