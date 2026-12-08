-- Rollback for 20261021260000_referral_codes. Run with: psql -1 -v ON_ERROR_STOP=1 -f 03_rollback.sql
-- One transaction. It REFUSES, and changes nothing, while it would lose data.
--
-- 1. Rows the old rules cannot hold (free rows, paid rows with no tx id): settle them first.
-- 2. Data that only exists in a dropped column or table is copied out, not thrown away. The demo checks the copies
--    hold every row. (A CSV via \copy outside the database works as well as a backup table.)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "Signup"
             WHERE "amountKobo" = 0 OR ("status" = 'paid' AND "txId" IS NULL)) THEN
    RAISE EXCEPTION 'rollback refused: free or tx-less paid rows exist. Nothing was changed.';
  END IF;
  IF to_regclass('"Signup_refCode_backup"') IS NOT NULL THEN
    RAISE EXCEPTION 'rollback refused: Signup_refCode_backup already exists. Look at it first.';
  END IF;
  IF to_regclass('"RefCode_backup"') IS NOT NULL THEN
    RAISE EXCEPTION 'rollback refused: RefCode_backup already exists. Look at it first.';
  END IF;
END $$;

-- Copy out what the dropped column holds, so attribution is kept.
CREATE TABLE "Signup_refCode_backup" AS
  SELECT "id", "refCode" FROM "Signup" WHERE "refCode" IS NOT NULL;
-- Copy out the whole code table before it is dropped (every row, every column).
CREATE TABLE "RefCode_backup" AS SELECT * FROM "RefCode";

-- Restore the old rules exactly as they were.
ALTER TABLE "Signup" DROP CONSTRAINT "Signup_paid_check";
ALTER TABLE "Signup" ADD CONSTRAINT "Signup_paid_check"
  CHECK ("status" <> 'paid' OR ("txId" IS NOT NULL AND "paidAt" IS NOT NULL AND "paidKobo" IS NOT NULL));
ALTER TABLE "Signup" DROP CONSTRAINT "Signup_amountKobo_check";
ALTER TABLE "Signup" ADD CONSTRAINT "Signup_amountKobo_check" CHECK ("amountKobo" > 0);

ALTER TABLE "Signup" DROP COLUMN "refCode";
DROP TABLE "RefCode";
DELETE FROM "_prisma_migrations" WHERE migration_name = '20261021260000_referral_codes';
