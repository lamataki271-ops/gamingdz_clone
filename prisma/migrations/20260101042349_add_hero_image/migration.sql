-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "siteName" TEXT NOT NULL DEFAULT 'GamingDZ Clone',
    "heroTitle" TEXT NOT NULL DEFAULT 'LEVEL UP YOUR GAMING',
    "heroSubtitle" TEXT NOT NULL DEFAULT 'Discover the best gaming gear in Algeria',
    "heroImage" TEXT NOT NULL DEFAULT '',
    "currency" TEXT NOT NULL DEFAULT 'DA',
    "shippingFee" REAL NOT NULL DEFAULT 500,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "address" TEXT,
    "facebookUrl" TEXT,
    "instagramUrl" TEXT,
    "twitterUrl" TEXT,
    "tiktokUrl" TEXT,
    "youtubeUrl" TEXT,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "taxRate" REAL NOT NULL DEFAULT 0,
    "freeShippingThreshold" REAL,
    "maintenanceMode" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_Settings" ("address", "contactEmail", "contactPhone", "currency", "facebookUrl", "freeShippingThreshold", "heroSubtitle", "heroTitle", "id", "instagramUrl", "maintenanceMode", "metaDescription", "metaTitle", "shippingFee", "siteName", "taxRate", "tiktokUrl", "twitterUrl", "youtubeUrl") SELECT "address", "contactEmail", "contactPhone", "currency", "facebookUrl", "freeShippingThreshold", "heroSubtitle", "heroTitle", "id", "instagramUrl", "maintenanceMode", "metaDescription", "metaTitle", "shippingFee", "siteName", "taxRate", "tiktokUrl", "twitterUrl", "youtubeUrl" FROM "Settings";
DROP TABLE "Settings";
ALTER TABLE "new_Settings" RENAME TO "Settings";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
