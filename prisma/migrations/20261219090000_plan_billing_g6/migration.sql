-- G6: Pro billing. Additive only: nullable or defaulted columns and one new table.
--  * the saved card (the Paystack authorization of the first card payment) and whether the plan renews by charging it
--  * the price lock: the day whose price the business keeps, and the day the lock ends (12 months from joining)
--  * vault_bill: Vault space used past the plan's allowance, billed once a month from the month's peak
ALTER TABLE "business"
  ADD COLUMN "autoRenew" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "cardAuth" TEXT,
  ADD COLUMN "cardLast4" TEXT,
  ADD COLUMN "cardBrand" TEXT,
  ADD COLUMN "cardExp" TEXT,
  ADD COLUMN "cardEmail" TEXT,
  ADD COLUMN "priceLockedAt" TIMESTAMPTZ(3),
  ADD COLUMN "priceLockUntil" TIMESTAMPTZ(3);

-- A business that joined a monthly plan while the 40% off ran (before the end of 31 January 2027, Lagos time) keeps the price of its joining day for 12 months.
UPDATE "business"
   SET "priceLockedAt" = "since", "priceLockUntil" = "since" + INTERVAL '12 months'
 WHERE "since" IS NOT NULL AND "since" < TIMESTAMPTZ '2027-01-31 23:00:00+00' AND "plan" IN ('starter', 'studio');

CREATE TABLE "vault_bill" (
  "id" UUID NOT NULL,
  "businessId" UUID NOT NULL,
  "month" TEXT NOT NULL,
  "peakBytes" BIGINT NOT NULL,
  "allowedBytes" BIGINT NOT NULL,
  "blocks" INTEGER NOT NULL,
  "amountKobo" BIGINT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'due',
  "paymentId" UUID,
  "createdAt" TIMESTAMPTZ(3) NOT NULL,
  "paidAt" TIMESTAMPTZ(3),
  CONSTRAINT "vault_bill_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "vault_bill_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "business"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "vault_bill_businessId_month_key" ON "vault_bill"("businessId", "month");

-- DOWN (by hand): DROP TABLE "vault_bill"; ALTER TABLE "business" DROP COLUMN "autoRenew", DROP COLUMN "cardAuth", DROP COLUMN "cardLast4",
--   DROP COLUMN "cardBrand", DROP COLUMN "cardExp", DROP COLUMN "cardEmail", DROP COLUMN "priceLockedAt", DROP COLUMN "priceLockUntil";
