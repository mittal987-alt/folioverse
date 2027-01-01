import { prisma } from "../config/prisma.js";
import { NotFoundError } from "../utils/errors.js";
import {
  DEVELOPER_WORKSPACE_THEME_ID,
  themeSettingsSchema,
  type ThemeSettingsInput,
} from "../validators/theme-settings.validator.js";

export const DEFAULT_THEME_SETTINGS: ThemeSettingsInput = {
  themeId: DEVELOPER_WORKSPACE_THEME_ID,
  environment: {
    preset: "cozy-workspace",
    backgroundColor: "#111528",
    wallColor: "#343044",
    floorColor: "#302b38",
    floorMaterial: "wood",
    brightness: 1,
  },
  lighting: {
    mode: "day",
    ambientIntensity: 0.9,
    directionalIntensity: 1.2,
    accentIntensity: 1,
    shadowQuality: "medium",
  },
  colors: {
    primary: "#8B5CF6",
    secondary: "#2563EB",
    accent: "#A78BFA",
    environment: "#111528",
    objectHighlight: "#C4B5FD",
  },
  objects: {
    desk: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#704b35" },
    laptop: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#343b4b" },
    monitor: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#252b38" },
    bookshelf: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#49372e" },
    plants: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#39775a" },
    decorations: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#b06d52" },
    wallFrames: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#4b4664" },
  },
  animations: {
    floatingObjects: true,
    rotatingDecorations: true,
    hoverEffects: true,
    ambientIntensity: 0.5,
    reducedMotion: false,
  },
  camera: {
    defaultPosition: [8.6, 6.2, 9.4],
    lookAt: [0, 1, 0],
    fieldOfView: 38,
    transitionDuration: 0.9,
    minDistance: 3,
    maxDistance: 12,
    minPolarAngle: 0.42,
    maxPolarAngle: 1.48,
  },
};

const settingsToRow = (settings: ThemeSettingsInput) => ({
  themeId: settings.themeId,
  environmentSettings: settings.environment,
  lightingSettings: settings.lighting,
  colorSettings: settings.colors,
  objectSettings: settings.objects,
  animationSettings: settings.animations,
  cameraSettings: settings.camera,
});

const settingsFromRow = (row: {
  themeId: string;
  environmentSettings: unknown;
  lightingSettings: unknown;
  colorSettings: unknown;
  objectSettings: unknown;
  animationSettings: unknown;
  cameraSettings: unknown;
}): ThemeSettingsInput =>
  themeSettingsSchema.parse({
    themeId: row.themeId,
    environment: row.environmentSettings,
    lighting: row.lightingSettings,
    colors: row.colorSettings,
    objects: row.objectSettings,
    animations: row.animationSettings,
    camera: row.cameraSettings,
  });

const portfolioForUser = async (userId: string) => {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: {
      portfolio: {
        select: {
          id: true,
          theme: true,
          themeSettings: true,
        },
      },
    },
  });

  if (!profile?.portfolio) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }
  return profile.portfolio;
};

const toSnapshot = (configuration: {
  themeId: string;
  environmentSettings: unknown;
  lightingSettings: unknown;
  colorSettings: unknown;
  objectSettings: unknown;
  animationSettings: unknown;
  cameraSettings: unknown;
  publishedSettings: unknown;
  publishedAt: Date | null;
  updatedAt: Date;
} | null) => ({
  draft: configuration ? settingsFromRow(configuration) : DEFAULT_THEME_SETTINGS,
  published: configuration?.publishedSettings
    ? themeSettingsSchema.parse(configuration.publishedSettings)
    : null,
  publishedAt: configuration?.publishedAt?.toISOString() ?? null,
  updatedAt: configuration?.updatedAt.toISOString() ?? null,
});

export const getThemeSettings = async (userId: string) => {
  const portfolio = await portfolioForUser(userId);
  return toSnapshot(portfolio.themeSettings);
};

export const updateThemeSettings = async (
  userId: string,
  settings: ThemeSettingsInput,
) => {
  const portfolio = await portfolioForUser(userId);
  const row = await prisma.portfolioThemeSettings.upsert({
    where: { portfolioId: portfolio.id },
    create: {
      portfolioId: portfolio.id,
      ...settingsToRow(settings),
    },
    update: settingsToRow(settings),
  });
  return toSnapshot(row);
};

export const resetThemeSettings = async (userId: string) => {
  const portfolio = await portfolioForUser(userId);
  const row = await prisma.portfolioThemeSettings.upsert({
    where: { portfolioId: portfolio.id },
    create: {
      portfolioId: portfolio.id,
      ...settingsToRow(DEFAULT_THEME_SETTINGS),
    },
    update: settingsToRow(DEFAULT_THEME_SETTINGS),
  });
  return toSnapshot(row);
};

export const publishThemeSettings = async (userId: string) => {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { portfolio: { select: { id: true } } },
  });
  const portfolioId = profile?.portfolio?.id;
  if (!portfolioId) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }

  return prisma.$transaction(async (transaction) => {
    const portfolio = await transaction.portfolio.findUnique({
      where: { id: portfolioId },
      select: { themeSettings: true },
    });
    if (!portfolio) {
      throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
    }

    const current = portfolio.themeSettings;
    const draft = current ? settingsFromRow(current) : DEFAULT_THEME_SETTINGS;
    const timestamp = new Date();
    const saved = await transaction.portfolioThemeSettings.upsert({
      where: { portfolioId },
      create: {
        portfolioId,
        ...settingsToRow(draft),
        publishedSettings: draft,
        publishedAt: timestamp,
      },
      update: {
        publishedSettings: draft,
        publishedAt: timestamp,
      },
    });
    await transaction.portfolio.update({
      where: { id: portfolioId },
      data: { theme: DEVELOPER_WORKSPACE_THEME_ID },
    });
    return toSnapshot(saved);
  });
};
