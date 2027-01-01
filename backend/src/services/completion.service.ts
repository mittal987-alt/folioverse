import { prisma } from "../config/prisma.js";
import { NotFoundError } from "../utils/errors.js";

export interface CompletionMetrics {
  name: string | null | undefined;
  username: string | null | undefined;
  headline: string | null | undefined;
  bio: string | null | undefined;
  avatar: string | null | undefined;
  projectCount: number;
  skillCount: number;
  educationCount: number;
  experienceCount: number;
  socialLinkCount: number;
}

export interface ProfileCompletionResult {
  completionPercentage: number;
  completedSections: string[];
  missingSections: string[];
}

const isNonEmpty = (value: string | null | undefined): boolean =>
  typeof value === "string" && value.trim().length > 0;

export const calculateProfileCompletion = (
  metrics: CompletionMetrics,
): ProfileCompletionResult => {
  const checks: Array<{ label: string; weight: number; completed: boolean }> = [
    { label: "Full name", weight: 10, completed: isNonEmpty(metrics.name) },
    { label: "Username", weight: 10, completed: isNonEmpty(metrics.username) },
    {
      label: "Professional headline",
      weight: 10,
      completed: isNonEmpty(metrics.headline),
    },
    { label: "Bio", weight: 10, completed: isNonEmpty(metrics.bio) },
    { label: "Profile image", weight: 10, completed: isNonEmpty(metrics.avatar) },
    { label: "At least one project", weight: 15, completed: metrics.projectCount >= 1 },
    { label: "At least three skills", weight: 10, completed: metrics.skillCount >= 3 },
    { label: "Education", weight: 10, completed: metrics.educationCount >= 1 },
    { label: "Experience", weight: 10, completed: metrics.experienceCount >= 1 },
    { label: "Social link", weight: 5, completed: metrics.socialLinkCount >= 1 },
  ];

  let completionPercentage = 0;
  const completedSections: string[] = [];
  const missingSections: string[] = [];

  for (const check of checks) {
    if (check.completed) {
      completionPercentage += check.weight;
      completedSections.push(check.label);
    } else {
      missingSections.push(check.label);
    }
  }

  return {
    completionPercentage,
    completedSections,
    missingSections,
  };
};

export const getProfileCompletion = async (
  userId: string,
): Promise<ProfileCompletionResult> => {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: {
      username: true,
      headline: true,
      bio: true,
      avatar: true,
      user: {
        select: {
          name: true,
        },
      },
      _count: {
        select: {
          projects: true,
          skills: true,
          education: true,
          experience: true,
          socialLinks: true,
        },
      },
    },
  });

  if (!profile) {
    throw new NotFoundError("Profile not found", "PROFILE_NOT_FOUND");
  }

  return calculateProfileCompletion({
    name: profile.user.name,
    username: profile.username,
    headline: profile.headline,
    bio: profile.bio,
    avatar: profile.avatar,
    projectCount: profile._count.projects,
    skillCount: profile._count.skills,
    educationCount: profile._count.education,
    experienceCount: profile._count.experience,
    socialLinkCount: profile._count.socialLinks,
  });
};
