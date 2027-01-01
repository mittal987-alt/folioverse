import { prisma } from "../config/prisma.js";
import { ConflictError } from "../utils/errors.js";
import type {
  CreateSocialLinkInput,
  UpdateSocialLinkInput,
} from "../validators/social-link.validator.js";
import { assertRecordOwnership, getProfileIdByUserId } from "../utils/ownership.js";

export const listSocialLinks = async (userId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const socialLinks = await prisma.socialLink.findMany({
    where: { profileId },
    orderBy: [{ platform: "asc" }],
  });

  return {
    socialLinks,
    total: socialLinks.length,
  };
};

export const createSocialLink = async (userId: string, input: CreateSocialLinkInput) => {
  const profileId = await getProfileIdByUserId(userId);

  const duplicate = await prisma.socialLink.findFirst({
    where: {
      profileId,
      platform: { equals: input.platform, mode: "insensitive" },
    },
    select: { id: true },
  });

  if (duplicate) {
    throw new ConflictError(
      `A social link for "${input.platform}" already exists in your profile`,
      "DUPLICATE_SOCIAL_PLATFORM",
    );
  }

  return prisma.socialLink.create({
    data: {
      profileId,
      platform: input.platform,
      url: input.url,
    },
  });
};

export const updateSocialLink = async (
  userId: string,
  socialLinkId: string,
  input: UpdateSocialLinkInput,
) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.socialLink.findUnique({ where: { id: socialLinkId } });
  assertRecordOwnership(existing, profileId, "Social link");

  if (input.platform !== undefined) {
    const duplicate = await prisma.socialLink.findFirst({
      where: {
        profileId,
        id: { not: socialLinkId },
        platform: { equals: input.platform, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictError(
        `A social link for "${input.platform}" already exists in your profile`,
        "DUPLICATE_SOCIAL_PLATFORM",
      );
    }
  }

  const data: {
    platform?: string;
    url?: string;
  } = {};

  if (input.platform !== undefined) data.platform = input.platform;
  if (input.url !== undefined) data.url = input.url;

  return prisma.socialLink.update({
    where: { id: socialLinkId },
    data,
  });
};

export const deleteSocialLink = async (userId: string, socialLinkId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.socialLink.findUnique({ where: { id: socialLinkId } });
  assertRecordOwnership(existing, profileId, "Social link");

  await prisma.socialLink.delete({ where: { id: socialLinkId } });
};
