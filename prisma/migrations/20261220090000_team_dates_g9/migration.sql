-- G9: the team link seven days before a person's date, and the words colleagues add through it. Additive: two new tables.
CREATE TABLE "team_date_link" (
    "id" UUID NOT NULL,
    "businessId" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "slug" VARCHAR(32) NOT NULL,
    "day" DATE NOT NULL,
    "forName" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMPTZ(3),
    "approverAt" TIMESTAMPTZ(3),
    CONSTRAINT "team_date_link_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "team_date_message" (
    "id" UUID NOT NULL,
    "linkId" UUID NOT NULL,
    "fromName" TEXT NOT NULL,
    "words" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "team_date_message_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "team_date_link_businessId_key_key" ON "team_date_link"("businessId", "key");
CREATE UNIQUE INDEX "team_date_link_slug_key" ON "team_date_link"("slug");
CREATE INDEX "team_date_message_linkId_id_idx" ON "team_date_message"("linkId", "id");
ALTER TABLE "team_date_link" ADD CONSTRAINT "team_date_link_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "business"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "team_date_message" ADD CONSTRAINT "team_date_message_linkId_fkey" FOREIGN KEY ("linkId") REFERENCES "team_date_link"("id") ON DELETE CASCADE ON UPDATE CASCADE;
