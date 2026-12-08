-- Migration 20261021260000_referral_codes (worked example, generic names).
-- Additive: one new table, one NULLABLE column, two CHECK constraints WIDENED.
-- Old rows satisfy the new rules. Old code never writes a row the old rules
-- would refuse, so it cannot trip the wider rules either.
--
-- Old rules, kept here so the rollback can restore them exactly:
--   Signup_amountKobo_check: "amountKobo" > 0
--   Signup_paid_check: status <> 'paid' OR (txId, paidAt, paidKobo all NOT NULL)

CREATE TABLE "RefCode" (
  "id"         TEXT PRIMARY KEY,
  "code"       TEXT NOT NULL,
  "community"  TEXT NOT NULL,
  "priceKobo"  INTEGER NOT NULL,
  "usageLimit" INTEGER,                       -- NULL means no limit
  "active"     BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "RefCode_code_check"  CHECK ("code" ~ '^[A-Z0-9]{3,20}$'),
  CONSTRAINT "RefCode_price_check" CHECK ("priceKobo" >= 0),
  CONSTRAINT "RefCode_limit_check" CHECK ("usageLimit" IS NULL OR "usageLimit" >= 0)
);
CREATE UNIQUE INDEX "RefCode_code_key" ON "RefCode"("code");

ALTER TABLE "Signup" ADD COLUMN "refCode" TEXT;   -- nullable: old rows keep NULL

-- Widen 1: a coded row may be free.
ALTER TABLE "Signup" DROP CONSTRAINT "Signup_amountKobo_check";
ALTER TABLE "Signup" ADD CONSTRAINT "Signup_amountKobo_check"
  CHECK ("amountKobo" > 0 OR ("amountKobo" = 0 AND "refCode" IS NOT NULL));

-- Widen 2: a paid row needs a provider transaction id unless it is a free coded row.
ALTER TABLE "Signup" DROP CONSTRAINT "Signup_paid_check";
ALTER TABLE "Signup" ADD CONSTRAINT "Signup_paid_check" CHECK (
  "status" <> 'paid'
  OR ("paidAt" IS NOT NULL AND "paidKobo" IS NOT NULL
      AND ("txId" IS NOT NULL OR ("amountKobo" = 0 AND "paidKobo" = 0 AND "refCode" IS NOT NULL)))
);
