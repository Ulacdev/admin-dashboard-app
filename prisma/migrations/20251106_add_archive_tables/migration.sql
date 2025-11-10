-- CreateArchivedUsers
CREATE TABLE "ArchivedUser" (
  "id" TEXT NOT NULL PRIMARY KEY
  , "name" TEXT NOT NULL
  , "email" TEXT NOT NULL
  , "role" TEXT NOT NULL
  , "status" TEXT NOT NULL
  , "phone" TEXT
  , "profilePicture" TEXT
  , "createdAt" DATETIME NOT NULL
  , "updatedAt" DATETIME NOT NULL
  , "archivedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  , "archivedBy" TEXT NOT NULL
  , "details" TEXT
);

-- CreateArchivedParticipants
CREATE TABLE "ArchivedParticipant" (
  "id" TEXT NOT NULL PRIMARY KEY
  , "name" TEXT NOT NULL
  , "email" TEXT NOT NULL
  , "phone" TEXT
  , "eventId" TEXT
  , "status" TEXT NOT NULL
  , "createdAt" DATETIME NOT NULL
  , "archivedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  , "archivedBy" TEXT NOT NULL
  , "details" TEXT
);

-- CreateArchivedFinancialRecords
CREATE TABLE "ArchivedFinancialRecord" (
  "id" TEXT NOT NULL PRIMARY KEY
  , "category" TEXT NOT NULL
  , "amount" REAL NOT NULL
  , "date" DATETIME NOT NULL
  , "archivedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  , "archivedBy" TEXT NOT NULL
  , "details" TEXT
);

-- Add indexes
CREATE UNIQUE INDEX "ArchivedUser_email_key"
ON "ArchivedUser"("email");