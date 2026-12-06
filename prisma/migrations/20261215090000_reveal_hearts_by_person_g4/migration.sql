-- G4: a Couple or Family reveal names its people and each person hearts on their own. Additive: one column with a default; `hearts` stays the union of everyone's marks.
ALTER TABLE "reveal_access" ADD COLUMN "heartsBy" JSONB NOT NULL DEFAULT '{}'::jsonb;
