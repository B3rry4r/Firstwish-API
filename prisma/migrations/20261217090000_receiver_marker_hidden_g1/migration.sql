-- G1 round 1: the receiver's no is kept on the wish; a "This is me" hide keeps the listing so staff can restore it; a take-down ask keeps a keyed hash of its address. Additive: nullable columns.
ALTER TABLE "wish" ADD COLUMN "receiverRefusedAt" TIMESTAMPTZ(3);
ALTER TABLE "published_wish" ADD COLUMN "hiddenAt" TIMESTAMPTZ(3), ADD COLUMN "hiddenReport" UUID;
ALTER TABLE "report" ADD COLUMN "addressKey" TEXT;
CREATE INDEX "report_addressKey_createdAt_idx" ON "report"("addressKey", "createdAt");
