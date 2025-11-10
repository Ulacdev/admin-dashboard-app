-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "user" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "success" BOOLEAN NOT NULL DEFAULT true,
    "errorMessage" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT
);
INSERT INTO "new_AuditLog" ("action", "details", "entity", "entityId", "errorMessage", "id", "ipAddress", "success", "timestamp", "user", "userAgent") SELECT "action", "details", "entity", "entityId", "errorMessage", "id", "ipAddress", "success", "timestamp", "user", "userAgent" FROM "AuditLog";
DROP TABLE "AuditLog";
ALTER TABLE "new_AuditLog" RENAME TO "AuditLog";
CREATE INDEX "AuditLog_entityId_entity_idx" ON "AuditLog"("entityId", "entity");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
