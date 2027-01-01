import { prisma } from "../config/prisma.js";
import { NotFoundError } from "../utils/errors.js";
import type {
  TestimonialCreateInput,
  TestimonialPublicInput,
  TestimonialUpdateInput,
} from "../validators/testimonial.validator.js";

const getOwnerPortfolioId = async (userId: string): Promise<string> => {
  const portfolio = await prisma.portfolio.findFirst({
    where: { profile: { userId } },
    select: { id: true },
  });
  if (!portfolio) throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  return portfolio.id;
};

export const submitPublicTestimonial = async (
  username: string,
  input: TestimonialPublicInput,
) => {
  const portfolio = await prisma.portfolio.findFirst({
    where: { isPublished: true, profile: { username } },
    select: { id: true },
  });
  if (!portfolio) throw new NotFoundError("Published portfolio not found", "PORTFOLIO_NOT_FOUND");

  return prisma.testimonial.create({
    data: {
      portfolioId: portfolio.id,
      authorName: input.authorName,
      authorRole: input.authorRole || null,
      authorCompany: input.authorCompany || null,
      message: input.message,
      avatarUrl: input.avatarUrl || null,
      status: "PENDING",
    },
    select: { id: true },
  });
};

export const listTestimonials = async (userId: string) => {
  const portfolioId = await getOwnerPortfolioId(userId);
  return prisma.testimonial.findMany({
    where: { portfolioId },
    orderBy: [{ status: "asc" }, { featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });
};

export const createTestimonial = async (userId: string, input: TestimonialCreateInput) => {
  const portfolioId = await getOwnerPortfolioId(userId);
  return prisma.testimonial.create({
    data: {
      portfolioId,
      authorName: input.authorName,
      authorRole: input.authorRole || null,
      authorCompany: input.authorCompany || null,
      message: input.message,
      avatarUrl: input.avatarUrl || null,
      status: "APPROVED",
      featured: input.featured ?? false,
    },
  });
};

export const updateTestimonial = async (
  userId: string,
  id: string,
  input: TestimonialUpdateInput,
) => {
  const portfolioId = await getOwnerPortfolioId(userId);
  const result = await prisma.testimonial.updateMany({
    where: { id, portfolioId },
    data: {
      ...(input.authorName !== undefined ? { authorName: input.authorName } : {}),
      ...(input.authorRole !== undefined ? { authorRole: input.authorRole } : {}),
      ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
      ...(input.authorCompany !== undefined ? { authorCompany: input.authorCompany } : {}),
      ...(input.message !== undefined ? { message: input.message } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.featured !== undefined ? { featured: input.featured } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
  });
  if (result.count !== 1) throw new NotFoundError("Testimonial not found", "TESTIMONIAL_NOT_FOUND");
  return prisma.testimonial.findFirstOrThrow({ where: { id, portfolioId } });
};

export const deleteTestimonial = async (userId: string, id: string) => {
  const portfolioId = await getOwnerPortfolioId(userId);
  const result = await prisma.testimonial.deleteMany({ where: { id, portfolioId } });
  if (result.count !== 1) throw new NotFoundError("Testimonial not found", "TESTIMONIAL_NOT_FOUND");
};
