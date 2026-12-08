-- Day-one owner data: the code exists the moment the deploy lands.
-- ON CONFLICT DO NOTHING: running it again, or where the code already exists, changes nothing.
-- Needs the unique index on "code" from 02a_widen.sql.
INSERT INTO "RefCode" ("id", "code", "community", "priceKobo", "usageLimit", "active")
VALUES ('seed-launch1', 'LAUNCH1', 'Launch community', 120000, 4000, true)
ON CONFLICT ("code") DO NOTHING;
