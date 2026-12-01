-- GW1 (OW1): what a friend gives through a gather link besides a voice: a photo or a few words, with the friend's first name. Additive: one new table.
CREATE TABLE "wish_gather_gift" (
    "id" UUID NOT NULL,
    "wishId" UUID NOT NULL,
    "kind" VARCHAR(8) NOT NULL,
    "fromName" TEXT NOT NULL,
    "words" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wish_gather_gift_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "wish_gather_gift_wishId_id_idx" ON "wish_gather_gift"("wishId", "id");

ALTER TABLE "wish_gather_gift" ADD CONSTRAINT "wish_gather_gift_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "wish"("id") ON DELETE CASCADE ON UPDATE CASCADE;
