import { prisma } from "../config/prisma.js";
import { ValidationError } from "../utils/errors.js";
import type {
  CreateEducationInput,
  UpdateEducationInput,
} from "../validators/education.validator.js";
import { assertRecordOwnership, getProfileIdByUserId } from "../utils/ownership.js";

export const listEducation = async (userId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const education = await prisma.education.findMany({
    where: { profileId },
    orderBy: [{ startDate: "desc" }],
  });

  return {
    education,
    total: education.length,
  };
};

export const createEducation = async (userId: string, input: CreateEducationInput) => {
  const profileId = await getProfileIdByUserId(userId);

  return prisma.education.create({
    data: {
      profileId,
      institution: input.institution,
      degree: input.degree,
      field: input.field,
      startDate: input.startDate,
      endDate: input.endDate ?? null,
      description: input.description ?? null,
    },
  });
};

export const updateEducation = async (
  userId: string,
  educationId: string,
  input: UpdateEducationInput,
) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.education.findUnique({ where: { id: educationId } });
  const record = assertRecordOwnership(existing, profileId, "Education");

  const effectiveStartDate = input.startDate ?? record.startDate;
  const effectiveEndDate =
    input.endDate !== undefined ? input.endDate : record.endDate;

  if (
    effectiveEndDate &&
    effectiveEndDate.getTime() < effectiveStartDate.getTime()
  ) {
    throw new ValidationError([
      { field: "endDate", message: "End date must be on or after start date" },
    ]);
  }

  const data: {
    institution?: string;
    degree?: string;
    field?: string;
    startDate?: Date;
    endDate?: Date | null;
    description?: string | null;
  } = {};

  if (input.institution !== undefined) data.institution = input.institution;
  if (input.degree !== undefined) data.degree = input.degree;
  if (input.field !== undefined) data.field = input.field;
  if (input.startDate !== undefined) data.startDate = input.startDate;
  if (input.endDate !== undefined) data.endDate = input.endDate;
  if (input.description !== undefined) data.description = input.description;

  return prisma.education.update({
    where: { id: educationId },
    data,
  });
};

export const deleteEducation = async (userId: string, educationId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.education.findUnique({ where: { id: educationId } });
  assertRecordOwnership(existing, profileId, "Education");

  await prisma.education.delete({ where: { id: educationId } });
};
