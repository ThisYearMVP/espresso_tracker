-- CreateTable
CREATE TABLE "EspressoShot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dose" REAL NOT NULL,
    "weight" REAL NOT NULL,
    "brewTime" REAL NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
