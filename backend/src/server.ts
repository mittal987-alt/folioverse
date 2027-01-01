import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";
import { errorHandler } from "./middleware/error-handler.js";
import aiRoutes from "./routes/ai.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import authRoutes from "./routes/auth.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import educationRoutes from "./routes/education.routes.js";
import experienceRoutes from "./routes/experience.routes.js";
import healthRoutes from "./routes/health.routes.js";
import portfolioRoutes from "./routes/portfolio.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import projectRoutes from "./routes/project.routes.js";
import qrRoutes from "./routes/qr.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import skillRoutes from "./routes/skill.routes.js";
import socialLinkRoutes from "./routes/social-link.routes.js";
import themeRoutes from "./routes/theme.routes.js";
import testimonialRoutes from "./routes/testimonial.routes.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(healthRoutes);
app.use(authRoutes);
app.use(resumeRoutes);
app.use(aiRoutes);
app.use(analyticsRoutes);
app.use(contactRoutes);
app.use(qrRoutes);
app.use(themeRoutes);
app.use(profileRoutes);
app.use(portfolioRoutes);
app.use(projectRoutes);
app.use(skillRoutes);
app.use(educationRoutes);
app.use(experienceRoutes);
app.use(socialLinkRoutes);
app.use(testimonialRoutes);

app.use((_request, response) => {
  response.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

const startServer = async (): Promise<void> => {
  await prisma.$connect();

  const server = app.listen(env.PORT);

  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  console.info(`FolioVerse API listening on port ${env.PORT}`);

  let shuttingDown = false;
  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    console.info(`${signal} received; closing server`);

    server.close(async (error) => {
      if (error) {
        console.error("Error while closing HTTP server:", error);
        process.exitCode = 1;
      }

      try {
        await prisma.$disconnect();
      } catch (disconnectError) {
        console.error("Error while disconnecting Prisma:", disconnectError);
        process.exitCode = 1;
      }
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
};

void startServer().catch(async (error: unknown) => {
  console.error("Failed to start FolioVerse API:", error);
  try {
    await prisma.$disconnect();
  } catch (disconnectError) {
    console.error("Error while disconnecting Prisma:", disconnectError);
  }
  process.exitCode = 1;
});
