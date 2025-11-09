-- CreateTable
CREATE TABLE "CustomerContact" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "storeId" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AbandonedCart" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "merchantId" TEXT NOT NULL,
    "customerName" TEXT,
    "customerPhone" TEXT,
    "cartJson" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AbandonedCart_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_AbandonedCart" ("cartJson", "createdAt", "customerName", "customerPhone", "id", "merchantId", "status") SELECT "cartJson", "createdAt", "customerName", "customerPhone", "id", "merchantId", "status" FROM "AbandonedCart";
DROP TABLE "AbandonedCart";
ALTER TABLE "new_AbandonedCart" RENAME TO "AbandonedCart";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "CustomerContact_storeId_phoneNumber_key" ON "CustomerContact"("storeId", "phoneNumber");
