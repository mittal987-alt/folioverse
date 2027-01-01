import { prisma } from "../config/prisma.js";
import { BadRequestError, NotFoundError } from "../utils/errors.js";
import type {
  ContactMessageInput,
  ContactMessageStatusInput,
  InboxQuery,
} from "../validators/contact.validator.js";

export const createPublicContactMessage = async (
  username: string,
  input: ContactMessageInput,
) => {
  const portfolio = await prisma.portfolio.findFirst({
    where: {
      isPublished: true,
      profile: { username },
    },
    select: { id: true },
  });
  if (!portfolio) {
    throw new NotFoundError("Published portfolio not found", "PORTFOLIO_NOT_FOUND");
  }

  return prisma.contactMessage.create({
    data: {
      portfolioId: portfolio.id,
      senderName: input.name,
      senderEmail: input.email.toLowerCase(),
      subject: input.subject || null,
      message: input.message,
    },
    select: { id: true },
  });
};

const getOwnerPortfolioId = async (userId: string): Promise<string> => {
  const portfolio = await prisma.portfolio.findFirst({
    where: { profile: { userId } },
    select: { id: true },
  });
  if (!portfolio) {
    throw new NotFoundError("Portfolio not found", "PORTFOLIO_NOT_FOUND");
  }
  return portfolio.id;
};

export const listContactMessages = async (userId: string, query: InboxQuery) => {
  const portfolioId = await getOwnerPortfolioId(userId);
  const where = {
    portfolioId,
    ...(query.status === "ALL" ? {} : { status: query.status }),
  };
  if (query.cursor) {
    const cursorExists = await prisma.contactMessage.findFirst({
      where: { id: query.cursor, ...where },
      select: { id: true },
    });
    if (!cursorExists) {
      throw new BadRequestError("Inbox cursor is invalid", "INVALID_INBOX_CURSOR");
    }
  }

  const [unreadCount, items] = await Promise.all([
    prisma.contactMessage.count({ where: { portfolioId, status: "NEW" } }),
    prisma.contactMessage.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: query.limit + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
      select: {
        id: true,
        senderName: true,
        senderEmail: true,
        subject: true,
        message: true,
        status: true,
        readAt: true,
        createdAt: true,
      },
    }),
  ]);
  const hasMore = items.length > query.limit;
  const messages = hasMore ? items.slice(0, query.limit) : items;
  return {
    messages,
    unreadCount,
    nextCursor: hasMore ? messages[messages.length - 1]?.id ?? null : null,
  };
};

export const updateContactMessage = async (
  userId: string,
  id: string,
  input: ContactMessageStatusInput,
) => {
  const portfolioId = await getOwnerPortfolioId(userId);
  const result = await prisma.contactMessage.updateMany({
    where: { id, portfolioId },
    data: {
      status: input.status,
      readAt: input.status === "READ" ? new Date() : null,
    },
  });
  if (result.count !== 1) {
    throw new NotFoundError("Contact message not found", "CONTACT_MESSAGE_NOT_FOUND");
  }
  return prisma.contactMessage.findFirstOrThrow({
    where: { id, portfolioId },
    select: {
      id: true,
      status: true,
      readAt: true,
    },
  });
};

export const deleteContactMessage = async (userId: string, id: string) => {
  const portfolioId = await getOwnerPortfolioId(userId);
  const result = await prisma.contactMessage.deleteMany({
    where: { id, portfolioId },
  });
  if (result.count !== 1) {
    throw new NotFoundError("Contact message not found", "CONTACT_MESSAGE_NOT_FOUND");
  }
};
