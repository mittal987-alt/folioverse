import { prisma } from "../config/prisma.js";
import { ValidationError } from "../utils/errors.js";
import type {
  CreateExperienceInput,
  UpdateExperienceInput,
} from "../validators/experience.validator.js";
import { assertRecordOwnership, getProfileIdByUserId } from "../utils/ownership.js";

export const listExperience = async (userId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const experience = await prisma.experience.findMany({
    where: { profileId },
    orderBy: [{ current: "desc" }, { startDate: "desc" }],
  });

  return {
    experience,
    total: experience.length,
  };
};

export const createExperience = async (userId: string, input: CreateExperienceInput) => {
  const profileId = await getProfileIdByUserId(userId);

  return prisma.experience.create({
    data: {
      profileId,
      company: input.company,
      position: input.position,
      description: input.description ?? null,
      startDate: input.startDate,
      endDate: input.current ? null : (input.endDate ?? null),
      current: input.current,
    },
  });
};

export const updateExperience = async (
  userId: string,
  experienceId: string,
  input: UpdateExperienceInput,
) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.experience.findUnique({ where: { id: experienceId } });
  const record = assertRecordOwnership(existing, profileId, "Experience");

  const effectiveCurrent = input.current ?? record.current;
  const effectiveStartDate = input.startDate ?? record.startDate;
  const effectiveEndDate =
    input.current === true && input.endDate === undefined
      ? null
      : input.endDate !== undefined
        ? input.endDate
        : record.endDate;

  if (effectiveCurrent && effectiveEndDate) {
    throw new ValidationError([
      { field: "endDate", message: "Current experience cannot have an end date" },
    ]);
  }

  if (
    effectiveEndDate &&
    effectiveEndDate.getTime() < effectiveStartDate.getTime()
  ) {
    throw new ValidationError([
      { field: "endDate", message: "End date must be on or after start date" },
    ]);
  }

  const data: {
    company?: string;
    position?: string;
    description?: string | null;
    startDate?: Date;
    endDate?: Date | null;
    current?: boolean;
  } = {};

  if (input.company !== undefined) data.company = input.company;
  if (input.position !== undefined) data.position = input.position;
  if (input.description !== undefined) data.description = input.description;
  if (input.startDate !== undefined) data.startDate = input.startDate;
  if (input.current !== undefined) data.current = input.current;
  if (input.current === true && input.endDate === undefined) {
    data.endDate = null;
  } else if (input.endDate !== undefined) {
    data.endDate = input.endDate;
  }

  return prisma.experience.update({
    where: { id: experienceId },
    data,
  });
};

export const deleteExperience = async (userId: string, experienceId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.experience.findUnique({ where: { id: experienceId } });
  assertRecordOwnership(existing, profileId, "Experience");

  await prisma.experience.delete({ where: { id: experienceId } });
};
