CREATE TYPE "ResumeProcessingStatus" AS ENUM (
    'UPLOADED',
    'PARSING',
    'PARSED',
    'APPROVED',
    'FAILED'
);

CREATE TYPE "AnalyticsEventType" AS ENUM (
    'PORTFOLIO_VIEW',
    'PROJECT_CLICK',
    'RESUME_DOWNLOAD',
    'CONTACT_CLICK',
    'SOCIAL_LINK_CLICK',
    'QR_VISIT'
);

CREATE TABLE "ResumeUpload" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "originalFilename" TEXT NOT NULL,
    "byteSize" INTEGER NOT NULL,
    "processingStatus" "ResumeProcessingStatus" NOT NULL DEFAULT 'UPLOADED',
    "extractedData" JSONB,
    "parseError" TEXT,
    "parsedAt" TIMESTAMPTZ(3),
    "approvedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ResumeUpload_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AIUsage" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "feature" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "tokenUsage" INTEGER,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIUsage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AnalyticsEvent" (
    "id" TEXT NOT NULL,
    "portfolioId" TEXT NOT NULL,
    "projectId" TEXT,
    "eventType" "AnalyticsEventType" NOT NULL,
    "referrerSource" TEXT NOT NULL DEFAULT 'direct',
    "deviceType" TEXT NOT NULL,
    "visitorHash" TEXT NOT NULL,
    "dedupeKey" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnalyticsEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ResumeUpload_storageKey_key" ON "ResumeUpload"("storageKey");
CREATE INDEX "ResumeUpload_userId_createdAt_idx" ON "ResumeUpload"("userId", "createdAt");
CREATE INDEX "AIUsage_userId_createdAt_idx" ON "AIUsage"("userId", "createdAt");
CREATE INDEX "AIUsage_feature_createdAt_idx" ON "AIUsage"("feature", "createdAt");
CREATE UNIQUE INDEX "AnalyticsEvent_dedupeKey_key" ON "AnalyticsEvent"("dedupeKey");
CREATE INDEX "AnalyticsEvent_portfolioId_createdAt_idx" ON "AnalyticsEvent"("portfolioId", "createdAt");
CREATE INDEX "AnalyticsEvent_portfolioId_eventType_createdAt_idx" ON "AnalyticsEvent"("portfolioId", "eventType", "createdAt");
CREATE INDEX "AnalyticsEvent_portfolioId_visitorHash_createdAt_idx" ON "AnalyticsEvent"("portfolioId", "visitorHash", "createdAt");
CREATE INDEX "AnalyticsEvent_portfolioId_projectId_createdAt_idx" ON "AnalyticsEvent"("portfolioId", "projectId", "createdAt");

ALTER TABLE "ResumeUpload"
ADD CONSTRAINT "ResumeUpload_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AIUsage"
ADD CONSTRAINT "AIUsage_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AnalyticsEvent"
ADD CONSTRAINT "AnalyticsEvent_portfolioId_fkey"
FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AnalyticsEvent"
ADD CONSTRAINT "AnalyticsEvent_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
