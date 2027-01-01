CREATE TYPE "ContactMessageStatus" AS ENUM ('NEW', 'READ', 'ARCHIVED');

CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL,
    "portfolioId" TEXT NOT NULL,
    "senderName" TEXT NOT NULL,
    "senderEmail" TEXT NOT NULL,
    "subject" TEXT,
    "message" TEXT NOT NULL,
    "status" "ContactMessageStatus" NOT NULL DEFAULT 'NEW',
    "readAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ContactMessage_portfolioId_status_createdAt_idx"
    ON "ContactMessage"("portfolioId", "status", "createdAt");
CREATE INDEX "ContactMessage_portfolioId_createdAt_idx"
    ON "ContactMessage"("portfolioId", "createdAt");

ALTER TABLE "ContactMessage"
ADD CONSTRAINT "ContactMessage_portfolioId_fkey"
FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
