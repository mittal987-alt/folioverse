CREATE TABLE "PortfolioThemeSettings" (
    "id" TEXT NOT NULL,
    "portfolioId" TEXT NOT NULL,
    "themeId" TEXT NOT NULL DEFAULT 'developer-workspace-3d',
    "environmentSettings" JSONB NOT NULL,
    "lightingSettings" JSONB NOT NULL,
    "colorSettings" JSONB NOT NULL,
    "objectSettings" JSONB NOT NULL,
    "animationSettings" JSONB NOT NULL,
    "cameraSettings" JSONB NOT NULL,
    "publishedSettings" JSONB,
    "publishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PortfolioThemeSettings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PortfolioThemeSettings_portfolioId_key"
ON "PortfolioThemeSettings"("portfolioId");

CREATE INDEX "PortfolioThemeSettings_themeId_idx"
ON "PortfolioThemeSettings"("themeId");

ALTER TABLE "PortfolioThemeSettings"
ADD CONSTRAINT "PortfolioThemeSettings_portfolioId_fkey"
FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
