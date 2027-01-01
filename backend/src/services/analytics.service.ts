import { createHmac } from "node:crypto";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { BadRequestError, NotFoundError } from "../utils/errors.js";
import type {
  AnalyticsEventInput,
  AnalyticsRangeInput,
} from "../validators/analytics.validator.js";

type DateRange = { from: Date; to: Date };

const getDateRange = (input: AnalyticsRangeInput): DateRange => {
  if (input.from && input.to) {
    const from = new Date(`${input.from}T00:00:00.000Z`);
    const to = new Date(`${input.to}T00:00:00.000Z`);
    to.setUTCDate(to.getUTCDate() + 1);
    return { from, to };
  }

  const to = new Date();
  const from = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate()));
  from.setUTCDate(from.getUTCDate() - (Number(input.range ?? "30") - 1));
  return { from, to };
};

const getOwnerPortfolio = async (userId: string) => {
  const portfolio = await prisma.portfolio.findFirst({
    where: { profile: { userId } },
    select: { id: true, profileId: true },
  });
  if (!portfolio) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }
  return portfolio;
};

const classifyDevice = (userAgent: string | undefined): string => {
  if (!userAgent) return "desktop";
  if (/ipad|tablet|kindle|silk/i.test(userAgent)) return "tablet";
  if (/mobile|iphone|ipod|android/i.test(userAgent)) return "mobile";
  return "desktop";
};

export const recordAnalyticsEvent = async (
  input: AnalyticsEventInput,
  headers: { userAgent: string | undefined },
  authenticatedUserId?: string,
) => {
  const portfolio = await prisma.portfolio.findFirst({
    where: {
      isPublished: true,
      profile: { username: input.username },
    },
    select: {
      id: true,
      profileId: true,
      profile: { select: { userId: true } },
    },
  });
  if (!portfolio) {
    throw new NotFoundError("Published portfolio not found", "PORTFOLIO_NOT_FOUND");
  }
  if (authenticatedUserId && authenticatedUserId === portfolio.profile.userId) {
    return { recorded: false, skippedReason: "owner" as const };
  }

  let projectId: string | null = null;
  if (input.eventType === "PROJECT_CLICK") {
    if (!input.projectId) {
      throw new BadRequestError("Project clicks require a project ID", "INVALID_PROJECT");
    }
    const project = await prisma.project.findFirst({
      where: { id: input.projectId, profileId: portfolio.profileId },
      select: { id: true },
    });
    if (!project) {
      throw new BadRequestError("Project does not belong to this portfolio", "INVALID_PROJECT");
    }
    projectId = project.id;
  }

  const visitorHash = createHmac(
    "sha256",
    env.ANALYTICS_HASH_SECRET ?? env.JWT_ACCESS_SECRET,
  ).update(`${portfolio.id}:${input.visitorId}`).digest("hex");
  const minuteBucket = Math.floor(Date.now() / 60_000);
  const dedupeKey = createHmac(
    "sha256",
    env.ANALYTICS_HASH_SECRET ?? env.JWT_ACCESS_SECRET,
  ).update([
    portfolio.id,
    input.eventType,
    input.projectId ?? "",
    visitorHash,
    minuteBucket,
  ].join(":")).digest("hex");

  const result = await prisma.analyticsEvent.createMany({
    data: [{
      portfolioId: portfolio.id,
      projectId,
      eventType: input.eventType,
      referrerSource: input.referrerSource ?? "direct",
      deviceType: classifyDevice(headers.userAgent),
      visitorHash,
      dedupeKey,
    }],
    skipDuplicates: true,
  });

  return { recorded: result.count === 1, skippedReason: null };
};

export const getAnalyticsOverview = async (
  userId: string,
  input: AnalyticsRangeInput,
) => {
  const portfolio = await getOwnerPortfolio(userId);
  const { from, to } = getDateRange(input);
  const now = new Date();
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [rows] = await prisma.$queryRaw<Array<{
    totalViews: number;
    uniqueVisitors: number;
    dailyVisitors: number;
    monthlyVisitors: number;
    projectClicks: number;
    resumeDownloads: number;
    contactClicks: number;
    qrVisits: number;
  }>>`
    SELECT
      COUNT(*) FILTER (WHERE "eventType" = 'PORTFOLIO_VIEW')::int AS "totalViews",
      COUNT(DISTINCT "visitorHash") FILTER (WHERE "eventType" IN ('PORTFOLIO_VIEW', 'QR_VISIT'))::int AS "uniqueVisitors",
      (
        SELECT COUNT(DISTINCT "visitorHash")::int
        FROM "AnalyticsEvent"
        WHERE "portfolioId" = ${portfolio.id}
          AND "eventType" IN ('PORTFOLIO_VIEW', 'QR_VISIT')
          AND "createdAt" >= ${todayStart}
          AND "createdAt" < ${now}
      ) AS "dailyVisitors",
      (
        SELECT COUNT(DISTINCT "visitorHash")::int
        FROM "AnalyticsEvent"
        WHERE "portfolioId" = ${portfolio.id}
          AND "eventType" IN ('PORTFOLIO_VIEW', 'QR_VISIT')
          AND "createdAt" >= ${monthStart}
          AND "createdAt" < ${now}
      ) AS "monthlyVisitors",
      COUNT(*) FILTER (WHERE "eventType" = 'PROJECT_CLICK')::int AS "projectClicks",
      COUNT(*) FILTER (WHERE "eventType" = 'RESUME_DOWNLOAD')::int AS "resumeDownloads",
      COUNT(*) FILTER (WHERE "eventType" = 'CONTACT_CLICK')::int AS "contactClicks",
      COUNT(*) FILTER (WHERE "eventType" = 'QR_VISIT')::int AS "qrVisits"
    FROM "AnalyticsEvent"
    WHERE "portfolioId" = ${portfolio.id}
      AND "createdAt" >= ${from}
      AND "createdAt" < ${to}
  `;

  return { range: { from, to }, metrics: rows };
};

export const getAnalyticsViews = async (
  userId: string,
  input: AnalyticsRangeInput,
) => {
  const portfolio = await getOwnerPortfolio(userId);
  const { from, to } = getDateRange(input);
  const rows = await prisma.$queryRaw<Array<{ date: string; views: number }>>`
    SELECT
      TO_CHAR(DATE_TRUNC('day', "createdAt" AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS date,
      COUNT(*)::int AS views
    FROM "AnalyticsEvent"
    WHERE "portfolioId" = ${portfolio.id}
      AND "eventType" = 'PORTFOLIO_VIEW'
      AND "createdAt" >= ${from}
      AND "createdAt" < ${to}
    GROUP BY DATE_TRUNC('day', "createdAt" AT TIME ZONE 'UTC')
    ORDER BY DATE_TRUNC('day', "createdAt" AT TIME ZONE 'UTC')
  `;

  const counts = new Map(rows.map((row) => [row.date, row.views]));
  const firstDay = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  const lastDay = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate()));
  if (to.getUTCHours() || to.getUTCMinutes() || to.getUTCSeconds()) {
    lastDay.setUTCDate(lastDay.getUTCDate() + 1);
  }

  const views: Array<{ date: string; views: number }> = [];
  for (const day = new Date(firstDay); day < lastDay; day.setUTCDate(day.getUTCDate() + 1)) {
    const date = day.toISOString().slice(0, 10);
    views.push({ date, views: counts.get(date) ?? 0 });
  }
  return { views };
};

export const getAnalyticsSources = async (
  userId: string,
  input: AnalyticsRangeInput,
) => {
  const portfolio = await getOwnerPortfolio(userId);
  const { from, to } = getDateRange(input);
  const sources = await prisma.analyticsEvent.groupBy({
    by: ["referrerSource"],
    where: {
      portfolioId: portfolio.id,
      eventType: { in: ["PORTFOLIO_VIEW", "QR_VISIT"] },
      createdAt: { gte: from, lt: to },
    },
    _count: { _all: true },
  });
  return {
    sources: sources.map((source) => ({
      source: source.referrerSource,
      visits: source._count._all,
    })),
  };
};

export const getAnalyticsProjects = async (
  userId: string,
  input: AnalyticsRangeInput,
) => {
  const portfolio = await getOwnerPortfolio(userId);
  const { from, to } = getDateRange(input);
  const projects = await prisma.analyticsEvent.groupBy({
    by: ["projectId"],
    where: {
      portfolioId: portfolio.id,
      eventType: "PROJECT_CLICK",
      projectId: { not: null },
      createdAt: { gte: from, lt: to },
    },
    _count: { _all: true },
    orderBy: { _count: { projectId: "desc" } },
  });
  const projectIds = projects.flatMap((entry) => entry.projectId ? [entry.projectId] : []);
  const projectDetails = await prisma.project.findMany({
    where: { id: { in: projectIds }, profileId: portfolio.profileId },
    select: { id: true, title: true },
  });
  const titles = new Map(projectDetails.map((project) => [project.id, project.title]));
  return {
    projects: projects.map((project) => ({
      projectId: project.projectId,
      title: project.projectId ? titles.get(project.projectId) ?? "Removed project" : "Removed project",
      clicks: project._count._all,
    })),
  };
};

export const getAnalyticsDevices = async (
  userId: string,
  input: AnalyticsRangeInput,
) => {
  const portfolio = await getOwnerPortfolio(userId);
  const { from, to } = getDateRange(input);
  const devices = await prisma.analyticsEvent.groupBy({
    by: ["deviceType"],
    where: {
      portfolioId: portfolio.id,
      eventType: { in: ["PORTFOLIO_VIEW", "QR_VISIT"] },
      createdAt: { gte: from, lt: to },
    },
    _count: { _all: true },
  });
  return {
    devices: devices.map((device) => ({
      device: device.deviceType,
      visits: device._count._all,
    })),
  };
};
