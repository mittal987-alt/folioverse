ALTER TABLE "Portfolio"
ADD COLUMN "customDomain" TEXT,
ADD COLUMN "customDomainVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "customDomainVerificationToken" TEXT;

CREATE UNIQUE INDEX "Portfolio_customDomain_key"
ON "Portfolio"("customDomain");
