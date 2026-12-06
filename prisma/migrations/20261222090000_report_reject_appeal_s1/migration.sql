-- SMALL1 (G1-L1): staff may reject an appeal against a hide: the wish stays hidden, nothing is removed. Additive enum value.
ALTER TYPE "ReportDecision" ADD VALUE IF NOT EXISTS 'reject_appeal';
