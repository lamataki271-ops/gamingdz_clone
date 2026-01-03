-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "siteName" TEXT NOT NULL DEFAULT 'GamingDZ Clone',
    "heroTitle" TEXT NOT NULL DEFAULT 'LEVEL UP YOUR GAMING',
    "heroSubtitle" TEXT NOT NULL DEFAULT 'Discover the best gaming gear in Algeria',
    "currency" TEXT NOT NULL DEFAULT 'DA',
    "shippingFee" REAL NOT NULL DEFAULT 500,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "address" TEXT
);

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Subcategory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    CONSTRAINT "Subcategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");
