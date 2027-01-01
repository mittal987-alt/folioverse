import { prisma } from "../config/prisma.js";
import { ForbiddenError, NotFoundError } from "./errors.js";

/**
 * Resolves the Profile ID owned by the authenticated user.
 */
export const getProfileIdByUserId = async (userId: string): Promise<string> => {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    throw new NotFoundError("Profile not found", "PROFILE_NOT_FOUND");
  }

  return profile.id;
};

/**
 * Verifies a fetched record exists and belongs to the given profile.
 */
export const assertRecordOwnership = <T extends { profileId: string }>(
  record: T | null,
  profileId: string,
  resourceName: string,
): T => {
  if (!record) {
    throw new NotFoundError(`${resourceName} not found`, "NOT_FOUND");
  }

  if (record.profileId !== profileId) {
    throw new ForbiddenError(
      `You do not have permission to access this ${resourceName.toLowerCase()}`,
      "FORBIDDEN",
    );
  }

  return record;
};
