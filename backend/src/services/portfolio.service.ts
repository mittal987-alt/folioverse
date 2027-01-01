import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { ConflictError, NotFoundError, BadRequestError } from "../utils/errors.js";
import { randomBytes } from "node:crypto";
import { resolveCname, resolveTxt } from "node:dns/promises";
import {
  DEVELOPER_WORKSPACE_THEME_ID,
  themeSettingsSchema,
  type ThemeSettingsInput,
} from "../validators/theme-settings.validator.js";
import type {
  ExplorePortfoliosQuery,
  UpdatePortfolioInput,
} from "../validators/portfolio.validator.js";
import { getProfileIdByUserId } from "../utils/ownership.js";
import { DEFAULT_THEME_SETTINGS } from "./theme-settings.service.js";

const draftThemeSettingsSelect = {
  themeId: true,
  environmentSettings: true,
  lightingSettings: true,
  colorSettings: true,
  objectSettings: true,
  animationSettings: true,
  cameraSettings: true,
  publishedSettings: true,
} as const;

const publicProfilePortfolioSelect = {
  username: true,
  headline: true,
  bio: true,
  location: true,
  avatar: true,
  resumeUrl: true,
  publicContactEmail: true,
  user: {
    select: {
      name: true,
    },
  },
  portfolio: {
    select: {
      slug: true,
      theme: true,
      isPublished: true,
      seoTitle: true,
      seoDescription: true,
      socialImageUrl: true,
      customDomain: true,
      customDomainVerified: true,
      customDomainVerificationToken: true,
      updatedAt: true,
      themeSettings: {
        select: {
          themeId: true,
          publishedSettings: true,
        },
      },
      testimonials: {
        where: { status: "APPROVED" as const },
        orderBy: [
          { featured: "desc" as const },
          { sortOrder: "asc" as const },
          { createdAt: "desc" as const },
        ],
        select: {
          id: true,
          authorName: true,
          authorRole: true,
          authorCompany: true,
          message: true,
          avatarUrl: true,
          featured: true,
        },
      },
    },
  },
  projects: {
    orderBy: [{ featured: "desc" as const }, { createdAt: "desc" as const }],
    select: {
      id: true,
      title: true,
      description: true,
      imageUrl: true,
      githubUrl: true,
      liveUrl: true,
      techStack: true,
      featured: true,
      createdAt: true,
    },
  },
  skills: {
    orderBy: [{ category: "asc" as const }, { proficiency: "desc" as const }],
    select: {
      id: true,
      name: true,
      category: true,
      proficiency: true,
    },
  },
  education: {
    orderBy: [{ startDate: "desc" as const }],
    select: {
      id: true,
      institution: true,
      degree: true,
      field: true,
      startDate: true,
      endDate: true,
      description: true,
    },
  },
  experience: {
    orderBy: [{ current: "desc" as const }, { startDate: "desc" as const }],
    select: {
      id: true,
      company: true,
      position: true,
      description: true,
      startDate: true,
      endDate: true,
      current: true,
    },
  },
  socialLinks: {
    orderBy: [{ platform: "asc" as const }],
    select: {
      id: true,
      platform: true,
      url: true,
    },
  },
};

const previewProfilePortfolioSelect = {
  ...publicProfilePortfolioSelect,
  portfolio: {
    select: {
      ...publicProfilePortfolioSelect.portfolio.select,
      themeSettings: { select: draftThemeSettingsSelect },
    },
  },
};

const themeSettingsFromRow = (settings: {
  themeId: string;
  environmentSettings: unknown;
  lightingSettings: unknown;
  colorSettings: unknown;
  objectSettings: unknown;
  animationSettings: unknown;
  cameraSettings: unknown;
}) =>
  themeSettingsSchema.parse({
    themeId: settings.themeId,
    environment: settings.environmentSettings,
    lighting: settings.lightingSettings,
    colors: settings.colorSettings,
    objects: settings.objectSettings,
    animations: settings.animationSettings,
    camera: settings.cameraSettings,
  });

const publicThemeSettings = (portfolio: {
  theme: string;
  themeSettings: {
    publishedSettings: unknown;
  } | null;
}): ThemeSettingsInput | null => {
  if (portfolio.theme !== DEVELOPER_WORKSPACE_THEME_ID) return null;
  return portfolio.themeSettings?.publishedSettings
    ? themeSettingsSchema.parse(portfolio.themeSettings.publishedSettings)
    : DEFAULT_THEME_SETTINGS;
};

export const getPortfolio = async (userId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const portfolio = await prisma.portfolio.findUnique({
    where: { profileId },
  });

  if (!portfolio) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }

  return portfolio;
};

export const updatePortfolio = async (
  userId: string,
  input: UpdatePortfolioInput,
) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.portfolio.findUnique({
    where: { profileId },
  });

  if (!existing) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }

  if (input.slug && input.slug !== existing.slug) {
    const taken = await prisma.portfolio.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });
    if (taken && taken.id !== existing.id) {
      throw new ConflictError("This portfolio URL slug is already taken", "SLUG_TAKEN");
    }
  }

  const data: {
    slug?: string;
    theme?: string;
    isPublished?: boolean;
    seoTitle?: string | null;
    seoDescription?: string | null;
    socialImageUrl?: string | null;
    customDomain?: string | null;
    customDomainVerified?: boolean;
    customDomainVerificationToken?: string | null;
  } = {};

  if (input.slug !== undefined) data.slug = input.slug;
  if (input.theme !== undefined) data.theme = input.theme;
  if (input.isPublished !== undefined) data.isPublished = input.isPublished;
  if (input.seoTitle !== undefined) data.seoTitle = input.seoTitle || null;
  if (input.seoDescription !== undefined) data.seoDescription = input.seoDescription || null;
  if (input.socialImageUrl !== undefined) data.socialImageUrl = input.socialImageUrl || null;
  if (input.customDomain !== undefined) {
    if (input.customDomain) {
      const taken = await prisma.portfolio.findUnique({
        where: { customDomain: input.customDomain },
        select: { id: true },
      });
      if (taken && taken.id !== existing.id) {
        throw new ConflictError("This custom domain is already in use", "CUSTOM_DOMAIN_TAKEN");
      }
      data.customDomain = input.customDomain;
      data.customDomainVerified = false;
      data.customDomainVerificationToken =
        existing.customDomain === input.customDomain
          ? existing.customDomainVerificationToken
          : `folioverse-${randomBytes(16).toString("hex")}`;
    } else {
      data.customDomain = null;
      data.customDomainVerified = false;
      data.customDomainVerificationToken = null;
    }
  }

  return prisma.portfolio.update({
    where: { id: existing.id },
    data,
  });
};

export const publishPortfolio = async (userId: string) => {
  return updatePortfolio(userId, { isPublished: true });
};

export const unpublishPortfolio = async (userId: string) => {
  return updatePortfolio(userId, { isPublished: false });
};

export const getPortfolioPreview = async (userId: string) => {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: previewProfilePortfolioSelect,
  });

  if (!profile || !profile.portfolio) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }

  return {
    name: profile.user.name,
    username: profile.username,
    headline: profile.headline,
    bio: profile.bio,
    location: profile.location,
    avatar: profile.avatar,
    resumeUrl: profile.resumeUrl,
    publicContactEmail: profile.publicContactEmail,
    portfolio: {
      slug: profile.portfolio.slug,
      theme: profile.portfolio.theme,
      isPublished: profile.portfolio.isPublished,
      seoTitle: profile.portfolio.seoTitle,
      seoDescription: profile.portfolio.seoDescription,
      socialImageUrl: profile.portfolio.socialImageUrl,
      customDomain: profile.portfolio.customDomain,
      customDomainVerified: profile.portfolio.customDomainVerified,
      customDomainVerificationToken: profile.portfolio.customDomainVerificationToken,
      updatedAt: profile.portfolio.updatedAt,
    },
    themeSettings:
      profile.portfolio.themeSettings?.themeId === DEVELOPER_WORKSPACE_THEME_ID
        ? themeSettingsFromRow(profile.portfolio.themeSettings)
        : null,
    projects: profile.projects,
    skills: profile.skills,
    education: profile.education,
    experience: profile.experience,
    socialLinks: profile.socialLinks,
    testimonials: profile.portfolio.testimonials,
  };
};

export const getPublicPortfolioByUsername = async (usernameOrSlug: string) => {
  const normalized = usernameOrSlug.trim().toLowerCase();

  const usernameProfile = await prisma.profile.findUnique({
    where: { username: normalized },
    select: publicProfilePortfolioSelect,
  });
  const profile =
    usernameProfile ??
    (await prisma.profile.findFirst({
      where: { portfolio: { slug: normalized } },
      select: publicProfilePortfolioSelect,
    }));

  if (!profile || !profile.portfolio || !profile.portfolio.isPublished) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }

  return {
    name: profile.user.name,
    username: profile.username,
    headline: profile.headline,
    bio: profile.bio,
    location: profile.location,
    avatar: profile.avatar,
    resumeUrl: profile.resumeUrl,
    publicContactEmail: profile.publicContactEmail,
    portfolio: {
      slug: profile.portfolio.slug,
      theme: profile.portfolio.theme,
      isPublished: profile.portfolio.isPublished,
      seoTitle: profile.portfolio.seoTitle,
      seoDescription: profile.portfolio.seoDescription,
      socialImageUrl: profile.portfolio.socialImageUrl,
      customDomain: profile.portfolio.customDomain,
      customDomainVerified: profile.portfolio.customDomainVerified,
      updatedAt: profile.portfolio.updatedAt,
    },
    themeSettings: publicThemeSettings(profile.portfolio),
    projects: profile.projects,
    skills: profile.skills,
    education: profile.education,
    experience: profile.experience,
    socialLinks: profile.socialLinks,
    testimonials: profile.portfolio.testimonials,
  };
};

export const verifyCustomDomain = async (userId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const portfolio = await prisma.portfolio.findUnique({
    where: { profileId },
    select: {
      id: true,
      customDomain: true,
      customDomainVerificationToken: true,
    },
  });
  if (!portfolio?.customDomain || !portfolio.customDomainVerificationToken) {
    throw new BadRequestError("Add a custom domain before verification", "CUSTOM_DOMAIN_MISSING");
  }

  const targetHost = new URL(env.PUBLIC_SITE_URL).hostname;
  let cnameVerified = false;
  let txtVerified = false;

  try {
    const cnames = await resolveCname(portfolio.customDomain);
    cnameVerified = cnames.some((value) => value.replace(/\.$/, "").toLowerCase() === targetHost.toLowerCase());
  } catch {
    cnameVerified = false;
  }

  try {
    const txtRecords = await resolveTxt(`_folioverse-verification.${portfolio.customDomain}`);
    txtVerified = txtRecords.some((record) =>
      record.join("").trim() === portfolio.customDomainVerificationToken,
    );
  } catch {
    txtVerified = false;
  }

  if (!cnameVerified && !txtVerified) {
    throw new BadRequestError(
      "DNS verification failed. Add the CNAME or TXT record shown in Portfolio Settings.",
      "CUSTOM_DOMAIN_NOT_VERIFIED",
    );
  }

  return prisma.portfolio.update({
    where: { id: portfolio.id },
    data: { customDomainVerified: true },
  });
};

export const getPortfolioByCustomDomain = async (hostname: string) => {
  const domain = hostname.trim().toLowerCase().replace(/\.$/, "");
  const portfolio = await prisma.portfolio.findFirst({
    where: {
      customDomain: domain,
      customDomainVerified: true,
      isPublished: true,
    },
    select: {
      profile: { select: { username: true } },
    },
  });
  if (!portfolio) {
    throw new NotFoundError("Custom domain portfolio not found", "PORTFOLIO_NOT_FOUND");
  }
  return { username: portfolio.profile.username };
};

export const getPublishedPortfolios = async () => {
  const portfolios = await prisma.portfolio.findMany({
    where: { isPublished: true },
    orderBy: { updatedAt: "desc" },
    select: {
      updatedAt: true,
      profile: {
        select: {
          username: true,
        },
      },
    },
  });

  return portfolios.map(({ profile, updatedAt }) => ({
    username: profile.username,
    updatedAt,
  }));
};

export const explorePublishedPortfolios = async (
  query: ExplorePortfoliosQuery,
) => {
  const { page, limit, search } = query;
  const skip = (page - 1) * limit;

  const where = {
    isPublished: true,
    ...(search
      ? {
          profile: {
            OR: [
              { username: { contains: search, mode: "insensitive" as const } },
              { headline: { contains: search, mode: "insensitive" as const } },
              { location: { contains: search, mode: "insensitive" as const } },
              { user: { name: { contains: search, mode: "insensitive" as const } } },
              {
                skills: {
                  some: { name: { contains: search, mode: "insensitive" as const } },
                },
              },
            ],
          },
        }
      : {}),
  };

  const [items, totalItems] = await Promise.all([
    prisma.portfolio.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip,
      take: limit,
      select: {
        slug: true,
        theme: true,
        updatedAt: true,
        profile: {
          select: {
            username: true,
            headline: true,
            location: true,
            avatar: true,
            user: { select: { name: true } },
            skills: {
              take: 4,
              orderBy: { proficiency: "desc" },
              select: { id: true, name: true },
            },
            _count: {
              select: { projects: true },
            },
          },
        },
      },
    }),
    prisma.portfolio.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  return {
    portfolios: items.map((item) => ({
      slug: item.slug,
      theme: item.theme,
      updatedAt: item.updatedAt,
      username: item.profile.username,
      name: item.profile.user.name,
      headline: item.profile.headline,
      location: item.profile.location,
      avatar: item.profile.avatar,
      skills: item.profile.skills,
      projectCount: item.profile._count.projects,
    })),
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};
