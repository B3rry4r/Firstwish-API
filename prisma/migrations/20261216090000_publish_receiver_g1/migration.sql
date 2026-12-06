-- G1: where the receiver is told when a wish is shown (the ask keeps it). Additive: one nullable column.
ALTER TABLE "publish_request" ADD COLUMN "receiverEmail" TEXT;
