-- CreateTable
CREATE TABLE "Bean" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "roaster" TEXT,
    "roastDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_EspressoShot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dose" REAL NOT NULL,
    "weight" REAL NOT NULL,
    "brewTime" REAL NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "beanId" INTEGER,
    CONSTRAINT "EspressoShot_beanId_fkey" FOREIGN KEY ("beanId") REFERENCES "Bean" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_EspressoShot" ("brewTime", "createdAt", "dose", "id", "notes", "weight") SELECT "brewTime", "createdAt", "dose", "id", "notes", "weight" FROM "EspressoShot";
DROP TABLE "EspressoShot";
ALTER TABLE "new_EspressoShot" RENAME TO "EspressoShot";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
