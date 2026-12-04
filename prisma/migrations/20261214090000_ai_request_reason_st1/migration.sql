-- ST1 (SA1e): why an AI request failed (provider error, timeout, or refused with the problems). Never the creator's words or a key. Additive: one nullable column.
ALTER TABLE "ai_request" ADD COLUMN "reason" TEXT;
