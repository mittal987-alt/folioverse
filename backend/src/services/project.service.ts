import { prisma } from "../config/prisma.js";
import type {
  CreateProjectInput,
  ListProjectsQuery,
  UpdateProjectInput,
} from "../validators/project.validator.js";
import { assertRecordOwnership, getProfileIdByUserId } from "../utils/ownership.js";

export const listProjects = async (userId: string, query: ListProjectsQuery) => {
  const profileId = await getProfileIdByUserId(userId);
  const { page, limit, sortBy, sortOrder, featured, search } = query;
  const skip = (page - 1) * limit;

  const where = {
    profileId,
    ...(featured !== undefined ? { featured } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [projects, filteredCount, totalCount, featuredCount] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.project.count({ where }),
    prisma.project.count({ where: { profileId } }),
    prisma.project.count({ where: { profileId, featured: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredCount / limit));

  return {
    projects,
    counts: {
      total: totalCount,
      featured: featuredCount,
      filtered: filteredCount,
    },
    pagination: {
      page,
      limit,
      totalItems: filteredCount,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

export const createProject = async (userId: string, input: CreateProjectInput) => {
  const profileId = await getProfileIdByUserId(userId);

  return prisma.project.create({
    data: {
      profileId,
      title: input.title,
      description: input.description ?? null,
      imageUrl: input.imageUrl ?? null,
      githubUrl: input.githubUrl ?? null,
      liveUrl: input.liveUrl ?? null,
      techStack: input.techStack,
      featured: input.featured,
    },
  });
};

export const getProjectById = async (userId: string, projectId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  return assertRecordOwnership(project, profileId, "Project");
};

export const updateProject = async (
  userId: string,
  projectId: string,
  input: UpdateProjectInput,
) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.project.findUnique({ where: { id: projectId } });
  assertRecordOwnership(existing, profileId, "Project");

  const data: {
    title?: string;
    description?: string | null;
    imageUrl?: string | null;
    githubUrl?: string | null;
    liveUrl?: string | null;
    techStack?: string[];
    featured?: boolean;
  } = {};

  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;
  if (input.githubUrl !== undefined) data.githubUrl = input.githubUrl;
  if (input.liveUrl !== undefined) data.liveUrl = input.liveUrl;
  if (input.techStack !== undefined) data.techStack = input.techStack;
  if (input.featured !== undefined) data.featured = input.featured;

  return prisma.project.update({
    where: { id: projectId },
    data,
  });
};

export const deleteProject = async (userId: string, projectId: string) => {
  const profileId = await getProfileIdByUserId(userId);
  const existing = await prisma.project.findUnique({ where: { id: projectId } });
  assertRecordOwnership(existing, profileId, "Project");

  await prisma.project.delete({ where: { id: projectId } });
};
