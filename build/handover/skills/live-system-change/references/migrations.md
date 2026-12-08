# Migrations on a live database

Contents: 1 What is allowed, 2 Stamps and the registry, 3 The file header, 4 Widening a CHECK
(worked example), 5 Testing on live-shaped rows, 6 rollback.sql, 7 Seed data, 8 Locks and big tables.

The idea: the migration runs first, while the OLD code is still serving. So the old code must keep
working on the new schema, and a new schema must be safe to leave in place if the new code is rolled back.

## 1. What is allowed

| Statement | Verdict | Why |
|---|---|---|
| CREATE TABLE, nullable ADD COLUMN, ADD COLUMN NOT NULL with a DEFAULT, CREATE INDEX | allowed | old code ignores them |
| Widen a CHECK (drop, re-add looser) | review + test on live-shaped rows | section 4 |
| ADD CONSTRAINT / UNIQUE INDEX on a live table | review | scans old rows; old code may write rows it refuses |
| Seed INSERT | review | must be ON CONFLICT DO NOTHING (section 7) |
| UPDATE (backfill) | review | batch it, say how many rows, test the count |
| DROP/RENAME/retype a column or table, SET NOT NULL, TRUNCATE, DELETE | blocked | old code breaks. Removal is its own task, after two weeks with no calls |

Run `python3 scripts/check_additive.py prisma/migrations/<stamp>_<name>/migration.sql`. Exit 1 means a
BLOCK. Every REVIEW line needs a sentence in the file header and a test in section 5.

## 2. Stamps and the registry

A migration folder is `<14-digit stamp>_<name>`. Folders apply in name order, so order is the stamp.

- Claim the stamp in the registry file first (`assets/templates/MIGRATION-STAMPS.tsv`), after main's
  last stamp and every in-flight stamp.
- Two branches with one stamp, or a branch that sorts before main's last, apply in a different order on
  live than on every test database. Live is where the order matters.
- At merge, the lead renames the folder so it sorts after main's last. It happens often: in the WMT build
  three branches were restamped once or twice each before they deployed, because main moved while they
  waited.
- `python3 scripts/migration_stamps.py --base origin/main --head HEAD --registry <file> --branch <name>`
  fails on a stamp that sorts too early, a duplicate among new ones, a stamp held by another branch, and
  warns on a missing rollback.sql. It prints the stamp to rename to.
- The rename is a commit on the branch. Also update the schema file's migration notes, the shared-changes
  record and the registry line in the same commit.

## 3. The file header

Every migration starts with a comment that a verifier can check line by line:
what it adds; why each REVIEW statement is safe for old rows; "old code never writes a row the old rules
would refuse"; the rollback ("see rollback.sql, refuses while ... exists"); the seed and why it is idempotent.

## 4. Widening a CHECK: worked example

Case: a paid registration table had two rules. A row's price must be above 0, and a paid row needs a
provider transaction id. A free code (price 0) needs both loosened, but only for coded rows.
Files: `assets/examples/widen_check/` (00 old schema, 01 live-shaped rows, 02a widen, 02b seed,
03 rollback). Run all of it with `scripts/widen_check_demo.sh`: 12 checks, prints PASS/FAIL.

The widening (from 02a_widen.sql):

```sql
ALTER TABLE "Signup" ADD COLUMN "refCode" TEXT;                 -- nullable: old rows keep NULL
ALTER TABLE "Signup" DROP CONSTRAINT "Signup_amountKobo_check";
ALTER TABLE "Signup" ADD CONSTRAINT "Signup_amountKobo_check"
  CHECK ("amountKobo" > 0 OR ("amountKobo" = 0 AND "refCode" IS NOT NULL));
ALTER TABLE "Signup" DROP CONSTRAINT "Signup_paid_check";
ALTER TABLE "Signup" ADD CONSTRAINT "Signup_paid_check" CHECK (
  "status" <> 'paid'
  OR ("paidAt" IS NOT NULL AND "paidKobo" IS NOT NULL
      AND ("txId" IS NOT NULL OR ("amountKobo" = 0 AND "paidKobo" = 0 AND "refCode" IS NOT NULL))));
```

Rules this follows:
1. The new rule is a superset: `old OR new-case`. Never rewrite the old condition.
2. The new case is gated on the new column. A row without a code stays under the old rule, so the
   database still refuses for old-style rows exactly what it refused before.
3. The old definitions are written in the header so rollback restores them exactly.
4. Drop and re-add are in one transaction (`psql -1`, or Prisma's migration wrapper), so no instant
   exists with no constraint.

The rollback (03_rollback.sql) in order:
1. Refuse, changing nothing, while any row exists that the old rules cannot hold (`amountKobo = 0`, or
   paid with no tx id). These are settled first, by a person, not deleted by a script.
2. Refuse if a backup table already exists (someone should look).
3. Copy out what the dropped column and the dropped table hold, to backup tables (or a CSV via `\copy`):
   `CREATE TABLE "Signup_refCode_backup" AS SELECT ...` and `CREATE TABLE "RefCode_backup" AS SELECT * FROM "RefCode"`.
4. Restore both constraints from the header text. Drop the column, then the code table (only after step 3).
   The demo proves the copies: check 10 (attribution) and check 11 (the code table copy has the same row count and
   the same row hashes as the table before it was dropped, and is not empty).
5. Delete the migration's row from `_prisma_migrations`, so the folder can apply again.

A gap worth knowing: the shipped REF-01 rollback refused only for free rows. It then dropped the code
column and the code table, which loses which community each paid person came from, and the codes themselves.
This skill's rule is stricter: refuse, or copy out, whenever a dropped column or table holds data, and prove the
copy holds every row. The example copies both and the demo checks both.

## 5. Testing on live-shaped rows

Do not test a constraint change on an empty database. Build the rows main's code really wrote.

1. Start from main's schema (apply every migration up to main's last).
2. Insert one of every state main can produce: pending, paid with a transaction id, failed (kept for
   refund), an overpayment, an old pending row nobody finished. Use the real shapes, not a fixture
   you invented; if you can, replay a masked sample of live rows (no names, phones, emails, keys).
3. Take a row hash of every old row (md5 of the columns).
4. Apply your migration.
5. Assert: it applied in one transaction; every old row hash is equal; the new column is NULL on all of
   them; the seed exists once and a second run changes nothing; for a row WITHOUT the new column, each
   statement the old CHECK refused is still refused with `violates check constraint` (a refusal for any
   other reason is a false pass); the intended new rows are accepted.
6. Roll back with a new-only row present: it must refuse and change nothing. Settle the row, roll back
   again: constraint definitions equal the saved originals (`pg_get_constraintdef`).
7. Roll forward again. A rollback you cannot roll forward from is half a rollback.

Then run the old code's tests against the new schema (main's suite on the migrated database). That is the
check that the old code still works while the migration is live and the new code is not.

## 6. rollback.sql rules

- One file, one transaction, parameter-free. It lives beside migration.sql.
- It refuses while it would lose data, with a message that names what to settle. It changes nothing when
  it refuses.
- It never deletes money rows to make itself pass. Settling is a human or a reviewed script.
- It copies every dropped column and table out (backup table or CSV) before the drop, and the test proves the copy
  holds every row.
- App rollback comes first: redeploy the previous build. Because the migration is additive, the old build
  runs on the new schema. `rollback.sql` is for the rare case the schema itself must go, and only when no
  new-only rows exist.

## 7. Seed data

Owner-given data the feature needs on day one (a code, its price, its limit) is inserted by the
migration with `ON CONFLICT (key) DO NOTHING`, so it exists the moment the deploy lands and nobody
needs an admin session to make it. Needs a unique index on the key (create it in the same migration).
Test: apply, run the insert again, count is still 1. Values come from the owner's words, quoted in the
brief. Later edits go through the admin route, never through a second migration.

## 8. Locks and big tables

DROP CONSTRAINT then ADD CONSTRAINT takes a strong lock and scans the table. Fine for thousands of rows.
For a big table: `ADD CONSTRAINT ... NOT VALID`, then `VALIDATE CONSTRAINT` in a separate step. A
`CREATE INDEX CONCURRENTLY` cannot run inside a transaction, so it is its own migration. Check how your
runner wraps a migration before you rely on either. Say the table's row count in the header.
