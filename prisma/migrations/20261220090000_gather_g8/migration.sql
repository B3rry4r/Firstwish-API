-- G8: the gather link gets one question and a deadline; pieces can be hidden and put in an order; the owner names friends to nudge; a friend may ask to be told when the wish is first opened. Additive only.
ALTER TABLE "wish_gather" ADD COLUMN "question" TEXT, ADD COLUMN "deadline" TIMESTAMPTZ(3);
ALTER TABLE "wish_gather_voice" ADD COLUMN "hidden" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "position" INTEGER;
ALTER TABLE "wish_gather_gift" ADD COLUMN "hidden" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "position" INTEGER;

CREATE TABLE "wish_gather_friend" (
    "id" UUID NOT NULL,
    "wishId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "lastNudgeOn" VARCHAR(10),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "wish_gather_friend_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "wish_gather_friend_wishId_id_idx" ON "wish_gather_friend"("wishId", "id");
ALTER TABLE "wish_gather_friend" ADD CONSTRAINT "wish_gather_friend_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "wish"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "wish_gather_notify" (
    "id" UUID NOT NULL,
    "wishId" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "notifiedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "wish_gather_notify_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "wish_gather_notify_wishId_email_key" ON "wish_gather_notify"("wishId", "email");
ALTER TABLE "wish_gather_notify" ADD CONSTRAINT "wish_gather_notify_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "wish"("id") ON DELETE CASCADE ON UPDATE CASCADE;
