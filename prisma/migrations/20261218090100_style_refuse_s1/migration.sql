-- SMALL1: a reviewer may refuse a style outright, with a reason the creator reads on the style. Additive enum values.
ALTER TYPE "StyleSubmissionStatus" ADD VALUE IF NOT EXISTS 'refused';
ALTER TYPE "StyleSubmissionDecision" ADD VALUE IF NOT EXISTS 'refuse';
