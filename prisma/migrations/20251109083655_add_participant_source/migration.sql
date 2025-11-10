-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Participant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "contact" TEXT,
    "institution" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PendingApproval',
    "source" TEXT NOT NULL DEFAULT 'admin',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "eventId" TEXT,
    CONSTRAINT "Participant_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Participant" ("contact", "createdAt", "email", "eventId", "fullName", "id", "institution", "isArchived", "password", "status", "updatedAt") SELECT "contact", "createdAt", "email", "eventId", "fullName", "id", "institution", "isArchived", "password", "status", "updatedAt" FROM "Participant";
DROP TABLE "Participant";
ALTER TABLE "new_Participant" RENAME TO "Participant";
CREATE UNIQUE INDEX "Participant_email_key" ON "Participant"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
