/*
  Warnings:

  - You are about to alter the column `strength` on the `EspressoShot` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Float`.

*/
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
    "sourBitter" INTEGER,
    "strength" REAL,
    "overallScore" INTEGER,
    "beanId" INTEGER,
    CONSTRAINT "EspressoShot_beanId_fkey" FOREIGN KEY ("beanId") REFERENCES "Bean" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_EspressoShot" ("beanId", "brewTime", "createdAt", "dose", "id", "notes", "overallScore", "sourBitter", "strength", "weight") SELECT "beanId", "brewTime", "createdAt", "dose", "id", "notes", "overallScore", "sourBitter", "strength", "weight" FROM "EspressoShot";
DROP TABLE "EspressoShot";
ALTER TABLE "new_EspressoShot" RENAME TO "EspressoShot";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
