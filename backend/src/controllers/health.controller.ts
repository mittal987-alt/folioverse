import type { RequestHandler } from "express";
import { prisma } from "../config/prisma.js";

export const rootHealthController: RequestHandler = (_request, response) => {
  response.json({ success: true, message: "FolioVerse API is running" });
};

export const databaseHealthController: RequestHandler = async (_request, response) => {
  await prisma.$queryRaw`SELECT 1`;
  response.json({
    success: true,
    message: "FolioVerse API and PostgreSQL are connected",
    database: "connected",
  });
};
