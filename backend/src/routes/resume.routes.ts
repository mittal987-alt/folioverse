import multer from "multer";
import { rateLimit } from "express-rate-limit";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import {
  applyResumeController,
  approveResumeController,
  deleteResumeController,
  getResumeController,
  getResumeFileController,
  listResumesController,
  parseResumeController,
  uploadResumeController,
} from "../controllers/resume.controller.js";
import { env } from "../config/env.js";
import { getAuthUserId, authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import { approveResumeRequestSchema, parseResumeRequestSchema } from "../ai/validators/ai.validator.js";
import { AppError, BadRequestError } from "../utils/errors.js";

const resumeRoutes = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.RESUME_MAX_FILE_BYTES,
    files: 1,
    fields: 0,
    parts: 1,
  },
});

const uploadPdf: RequestHandler = (request, response, next) => {
  upload.single("resume")(request, response, (error: unknown) => {
    if (!error) {
      next();
      return;
    }
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        next(new AppError("Resume exceeds the file size limit", 413, {
          code: "RESUME_TOO_LARGE",
        }));
        return;
      }
      next(new BadRequestError("Upload one PDF file using the resume field", "INVALID_RESUME_UPLOAD"));
      return;
    }
    next(error);
  });
};

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 6,
  keyGenerator: (request) => getAuthUserId(request),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      success: false,
      message: "Resume upload limit reached; try again later",
      code: "RESUME_RATE_LIMITED",
    });
  },
});

const parseLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  keyGenerator: (request) => getAuthUserId(request),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      success: false,
      message: "Resume parsing limit reached; try again later",
      code: "AI_RATE_LIMITED",
    });
  },
});

const resumeIdParams = z.object({ id: z.string().trim().min(1).max(100) });

resumeRoutes.use("/api/resume", authenticate);
resumeRoutes.get("/api/resume", listResumesController);
resumeRoutes.post("/api/resume/upload", uploadLimiter, uploadPdf, uploadResumeController);
resumeRoutes.post(
  "/api/resume/parse",
  parseLimiter,
  validateBody(parseResumeRequestSchema),
  parseResumeController,
);
resumeRoutes.get(
  "/api/resume/:id/file",
  validateParams(resumeIdParams),
  getResumeFileController,
);
resumeRoutes.get(
  "/api/resume/:id",
  validateParams(resumeIdParams),
  getResumeController,
);
resumeRoutes.post(
  "/api/resume/:id/approve",
  validateParams(resumeIdParams),
  validateBody(approveResumeRequestSchema),
  approveResumeController,
);
resumeRoutes.post(
  "/api/resume/:id/apply",
  validateParams(resumeIdParams),
  applyResumeController,
);
resumeRoutes.delete(
  "/api/resume/:id",
  validateParams(resumeIdParams),
  deleteResumeController,
);

export default resumeRoutes;
