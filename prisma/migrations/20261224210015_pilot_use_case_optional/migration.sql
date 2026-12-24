-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_PilotRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "organisation" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "useCase" TEXT,
    "message" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_PilotRequest" ("createdAt", "email", "id", "message", "name", "organisation", "phone", "useCase") SELECT "createdAt", "email", "id", "message", "name", "organisation", "phone", "useCase" FROM "PilotRequest";
DROP TABLE "PilotRequest";
ALTER TABLE "new_PilotRequest" RENAME TO "PilotRequest";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
