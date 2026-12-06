-- G8 fix: one named friend for each email and each phone in a wish, so two nudges at the same moment make one row and send one mail. Earlier repeats are removed first (the oldest row stays); emails are compared lower-cased and phones without spaces or dashes, and stored that way.
DELETE FROM "wish_gather_friend" a USING "wish_gather_friend" b
  WHERE a."email" IS NOT NULL AND a."wishId" = b."wishId" AND lower(btrim(a."email")) = lower(btrim(b."email")) AND (a."createdAt", a."id") > (b."createdAt", b."id");
DELETE FROM "wish_gather_friend" a USING "wish_gather_friend" b
  WHERE a."phone" IS NOT NULL AND a."wishId" = b."wishId" AND regexp_replace(a."phone", '[^0-9+]', '', 'g') = regexp_replace(b."phone", '[^0-9+]', '', 'g') AND (a."createdAt", a."id") > (b."createdAt", b."id");
UPDATE "wish_gather_friend" SET "email" = lower(btrim("email")) WHERE "email" IS NOT NULL AND "email" <> lower(btrim("email"));
UPDATE "wish_gather_friend" SET "phone" = regexp_replace("phone", '[^0-9+]', '', 'g') WHERE "phone" IS NOT NULL AND "phone" <> regexp_replace("phone", '[^0-9+]', '', 'g');
CREATE UNIQUE INDEX "wish_gather_friend_wishId_email_key" ON "wish_gather_friend"("wishId", "email");
CREATE UNIQUE INDEX "wish_gather_friend_wishId_phone_key" ON "wish_gather_friend"("wishId", "phone");
