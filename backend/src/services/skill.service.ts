import { prisma } from "../config/prisma.js";
import { ConflictError } from "../utils/errors.js";
import type { CreateSkillInput, UpdateSkillInput } from "../validators/skill.validator.js";
import { assertRecordOwnership, getProfileIdByUserId } from "../utils/ownership.js";

export const listSkills = async (userId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const skills = await prisma.skill.findMany({
    where: { profileId },
    orderBy: [{ category: "asc" }, { proficiency: "desc" }, { name: "asc" }],
  });

  return {
    skills,
    total: skills.length,
  };
};

export const createSkill = async (userId: string, input: CreateSkillInput) => {
  const profileId = await getProfileIdByUserId(userId);

  const duplicate = await prisma.skill.findFirst({
    where: {
      profileId,
      name: { equals: input.name, mode: "insensitive" },
    },
    select: { id: true },
  });

  if (duplicate) {
    throw new ConflictError(
      `Skill "${input.name}" already exists in your profile`,
      "DUPLICATE_SKILL",
    );
  }

  return prisma.skill.create({
    data: {
      profileId,
      name: input.name,
      category: input.category,
      proficiency: input.proficiency,
    },
  });
};

export const updateSkill = async (
  userId: string,
  skillId: string,
  input: UpdateSkillInput,
) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.skill.findUnique({ where: { id: skillId } });
  assertRecordOwnership(existing, profileId, "Skill");

  if (input.name !== undefined) {
    const duplicate = await prisma.skill.findFirst({
      where: {
        profileId,
        id: { not: skillId },
        name: { equals: input.name, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictError(
        `Skill "${input.name}" already exists in your profile`,
        "DUPLICATE_SKILL",
      );
    }
  }

  const data: {
    name?: string;
    category?: string;
    proficiency?: number;
  } = {};

  if (input.name !== undefined) data.name = input.name;
  if (input.category !== undefined) data.category = input.category;
  if (input.proficiency !== undefined) data.proficiency = input.proficiency;

  return prisma.skill.update({
    where: { id: skillId },
    data,
  });
};

export const deleteSkill = async (userId: string, skillId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.skill.findUnique({ where: { id: skillId } });
  assertRecordOwnership(existing, profileId, "Skill");

  await prisma.skill.delete({ where: { id: skillId } });
};
