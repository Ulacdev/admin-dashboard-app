-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN "changes" JSONB;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ArchivedEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "attendees" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "type" TEXT,
    "image" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL,
    "archivedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "archivedBy" TEXT NOT NULL,
    "details" TEXT
);
INSERT INTO "new_ArchivedEvent" ("archivedAt", "archivedBy", "attendees", "createdAt", "date", "details", "id", "image", "location", "name", "status", "time", "type", "updatedAt") SELECT "archivedAt", "archivedBy", "attendees", "createdAt", "date", "details", "id", "image", "location", "name", "status", "time", "type", "updatedAt" FROM "ArchivedEvent";
DROP TABLE "ArchivedEvent";
ALTER TABLE "new_ArchivedEvent" RENAME TO "ArchivedEvent";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
