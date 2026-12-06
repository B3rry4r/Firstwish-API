-- G8 fix: one named friend for each email and each phone in a wish, so two nudges at the same moment make one row and send one mail. Earlier repeats are removed first (the oldest row stays).
DELETE FROM "wish_gather_friend" a USING "wish_gather_friend" b
  WHERE a."email" IS NOT NULL AND a."wishId" = b."wishId" AND a."email" = b."email" AND (a."createdAt", a."id") > (b."createdAt", b."id");
DELETE FROM "wish_gather_friend" a USING "wish_gather_friend" b
  WHERE a."phone" IS NOT NULL AND a."wishId" = b."wishId" AND a."phone" = b."phone" AND (a."createdAt", a."id") > (b."createdAt", b."id");
CREATE UNIQUE INDEX "wish_gather_friend_wishId_email_key" ON "wish_gather_friend"("wishId", "email");
CREATE UNIQUE INDEX "wish_gather_friend_wishId_phone_key" ON "wish_gather_friend"("wishId", "phone");
