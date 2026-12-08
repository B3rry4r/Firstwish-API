-- The table as it is LIVE today, with the rules old code relies on.
-- (Modelled on a paid registration table. Names are generic.)
CREATE TABLE "_prisma_migrations" (migration_name text PRIMARY KEY);
INSERT INTO "_prisma_migrations" VALUES ('20261018100000_signups');

CREATE TABLE "Signup" (
  "id"         TEXT PRIMARY KEY,
  "email"      TEXT NOT NULL,
  "status"     TEXT NOT NULL DEFAULT 'pending',
  "amountKobo" INTEGER NOT NULL,        -- the price THIS row must pay, set at creation
  "paidKobo"   INTEGER,
  "paidAt"     TIMESTAMP(3),
  "txId"       TEXT,                    -- the payment provider's transaction id
  CONSTRAINT "Signup_status_check"     CHECK ("status" IN ('pending', 'paid', 'failed')),
  CONSTRAINT "Signup_amountKobo_check" CHECK ("amountKobo" > 0),
  CONSTRAINT "Signup_paid_check"       CHECK ("status" <> 'paid'
    OR ("txId" IS NOT NULL AND "paidAt" IS NOT NULL AND "paidKobo" IS NOT NULL))
);
