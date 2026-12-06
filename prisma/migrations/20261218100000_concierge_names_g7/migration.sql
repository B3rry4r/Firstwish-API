-- G7: the names a Concierge buyer gives with an order (one wish per name), in the order of the sheet.
CREATE TABLE "concierge_order_name" (
    "orderId" UUID NOT NULL,
    "pos" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "concierge_order_name_pkey" PRIMARY KEY ("orderId","pos")
);

-- AddForeignKey
ALTER TABLE "concierge_order_name" ADD CONSTRAINT "concierge_order_name_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "concierge_order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
