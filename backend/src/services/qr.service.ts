import QRCode from "qrcode";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { ConflictError, NotFoundError, ValidationError } from "../utils/errors.js";
import type { QRSettingsInput } from "../validators/analytics.validator.js";

const getPublishedPortfolio = async (userId: string) => {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: {
      username: true,
      portfolio: { select: { isPublished: true } },
    },
  });
  if (!profile?.portfolio) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }
  if (!profile.portfolio.isPublished) {
    throw new ConflictError("Publish your portfolio before generating a public QR code", "PORTFOLIO_NOT_PUBLISHED");
  }

  const url = new URL(`/u/${encodeURIComponent(profile.username)}`, env.PUBLIC_SITE_URL);
  url.searchParams.set("source", "qr");
  return { username: profile.username, url: url.toString() };
};

const relativeLuminance = (hexColor: string): number => {
  const channels = hexColor.slice(1).match(/.{2}/g);
  if (!channels || channels.length !== 3) return 0;
  const rgb = channels.map((channel) => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0]! + 0.7152 * rgb[1]! + 0.0722 * rgb[2]!;
};

const assertContrast = (foreground: string, background: string) => {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);
  const contrast =
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
  if (contrast < 4.5) {
    throw new ValidationError(
      [{ field: "foregroundColor", message: "Choose colors with at least 4.5:1 contrast for reliable scanning" }],
    );
  }
};

export const getPortfolioQR = async (userId: string) =>
  getPublishedPortfolio(userId);

export const generatePortfolioQR = async (
  userId: string,
  settings: QRSettingsInput,
) => {
  assertContrast(settings.foregroundColor, settings.backgroundColor);
  const { username, url } = await getPublishedPortfolio(userId);
  const qrOptions = {
    errorCorrectionLevel: "H" as const,
    margin: 4,
    width: settings.size,
    color: {
      dark: settings.foregroundColor.toUpperCase(),
      light: settings.backgroundColor.toUpperCase(),
    },
  };
  const [svg, pngDataUrl] = await Promise.all([
    QRCode.toString(url, { ...qrOptions, type: "svg" }),
    QRCode.toDataURL(url, qrOptions),
  ]);
  return { username, url, svg, pngDataUrl, size: settings.size };
};
