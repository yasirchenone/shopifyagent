-- AlterTable
ALTER TABLE "AbandonedCart" ADD COLUMN "abandonedAt" DATETIME;
ALTER TABLE "AbandonedCart" ADD COLUMN "checkoutUrl" TEXT;
ALTER TABLE "AbandonedCart" ADD COLUMN "currency" TEXT;
ALTER TABLE "AbandonedCart" ADD COLUMN "customerEmail" TEXT;
ALTER TABLE "AbandonedCart" ADD COLUMN "lineItemsJson" TEXT;
ALTER TABLE "AbandonedCart" ADD COLUMN "totalPrice" REAL;
