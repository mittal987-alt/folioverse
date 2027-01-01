import { prisma } from "../config/prisma.js";
import { ConflictError, NotFoundError } from "../utils/errors.js";
import type { UpdateProfileInput } from "../validators/profile.validator.js";
import { calculateProfileCompletion } from "./completion.service.js";

const profileDetailsSelect = {
  id: true,
  userId: true,
  username: true,
  headline: true,
  bio: true,
  location: true,
  avatar: true,
  resumeUrl: true,
  publicContactEmail: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      updatedAt: true,
    },
  },
  portfolio: {
    select: {
      id: true,
      slug: true,
      theme: true,
      isPublished: true,
    },
  },
  projects: {
    orderBy: [{ featured: "desc" as const }, { createdAt: "desc" as const }],
  },
  skills: {
    orderBy: [{ category: "asc" as const }, { proficiency: "desc" as const }],
  },
  education: {
    orderBy: [{ startDate: "desc" as const }],
  },
  experience: {
    orderBy: [{ current: "desc" as const }, { startDate: "desc" as const }],
  },
  socialLinks: {
    orderBy: [{ platform: "asc" as const }],
  },
};

export const getProfile = async (userId: string) => {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: profileDetailsSelect,
  });

  if (!profile) {
    throw new NotFoundError("Profile not found", "PROFILE_NOT_FOUND");
  }

  const completion = calculateProfileCompletion({
    name: profile.user.name,
    username: profile.username,
    headline: profile.headline,
    bio: profile.bio,
    avatar: profile.avatar,
    projectCount: profile.projects.length,
    skillCount: profile.skills.length,
    educationCount: profile.education.length,
    experienceCount: profile.experience.length,
    socialLinkCount: profile.socialLinks.length,
  });

  return {
    ...profile,
    completion,
  };
};

export const updateProfile = async (userId: string, input: UpdateProfileInput) => {
  const existingProfile = await prisma.profile.findUnique({
    where: { userId },
    select: { id: true, username: true },
  });

  if (!existingProfile) {
    throw new NotFoundError("Profile not found", "PROFILE_NOT_FOUND");
  }

  if (input.username && input.username !== existingProfile.username) {
    const taken = await prisma.profile.findUnique({
      where: { username: input.username },
      select: { id: true },
    });
    if (taken && taken.id !== existingProfile.id) {
      throw new ConflictError("This username is already taken", "USERNAME_TAKEN");
    }
  }

  const profileData: {
    username?: string;
    headline?: string | null;
    bio?: string | null;
    location?: string | null;
    avatar?: string | null;
    resumeUrl?: string | null;
    publicContactEmail?: string | null;
  } = {};

  if (input.username !== undefined) profileData.username = input.username;
  if (input.headline !== undefined) profileData.headline = input.headline;
  if (input.bio !== undefined) profileData.bio = input.bio;
  if (input.location !== undefined) profileData.location = input.location;
  if (input.avatar !== undefined) profileData.avatar = input.avatar;
  if (input.resumeUrl !== undefined) profileData.resumeUrl = input.resumeUrl;
  if (input.publicContactEmail !== undefined) {
    profileData.publicContactEmail = input.publicContactEmail;
  }

  await prisma.$transaction(async (tx) => {
    if (input.name !== undefined) {
      await tx.user.update({
        where: { id: userId },
        data: { name: input.name },
      });
    }

    if (Object.keys(profileData).length > 0) {
      await tx.profile.update({
        where: { id: existingProfile.id },
        data: profileData,
      });
    }
  });

  return getProfile(userId);
};

export const isUsernameAvailable = async (username: string): Promise<boolean> => {
  const normalized = username.trim().toLowerCase();
  const [existingProfile, existingPortfolio] = await Promise.all([
    prisma.profile.findUnique({
      where: { username: normalized },
      select: { id: true },
    }),
    prisma.portfolio.findUnique({
      where: { slug: normalized },
      select: { id: true },
    }),
  ]);

  return !existingProfile && !existingPortfolio;
};
