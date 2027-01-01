import { rateLimit } from "express-rate-limit";
import { Router } from "express";
import {
  generateHeadlineController,
  improveBioController,
  improveExperienceController,
  improveProjectController,
  portfolioContentController,
  suggestSkillsController,
} from "../controllers/ai.controller.js";
import { authenticate, getAuthUserId } from "../middleware/authenticate.js";
import { validateBody } from "../middleware/validate.js";
import {
  contentAssistantRequestSchema,
  generateHeadlineRequestSchema,
  improveBioRequestSchema,
  improveExperienceRequestSchema,
  improveProjectRequestSchema,
  suggestSkillsRequestSchema,
} from "../ai/validators/ai.validator.js";

const aiRoutes = Router();
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  keyGenerator: (request) => getAuthUserId(request),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      success: false,
      message: "AI request limit reached; try again later",
      code: "AI_RATE_LIMITED",
    });
  },
});

aiRoutes.use("/api/ai", authenticate, aiLimiter);
aiRoutes.post(
  "/api/ai/improve-bio",
  validateBody(improveBioRequestSchema),
  improveBioController,
);
aiRoutes.post(
  "/api/ai/improve-experience",
  validateBody(improveExperienceRequestSchema),
  improveExperienceController,
);
aiRoutes.post(
  "/api/ai/improve-project",
  validateBody(improveProjectRequestSchema),
  improveProjectController,
);
aiRoutes.post(
  "/api/ai/generate-headline",
  validateBody(generateHeadlineRequestSchema),
  generateHeadlineController,
);
aiRoutes.post(
  "/api/ai/suggest-skills",
  validateBody(suggestSkillsRequestSchema),
  suggestSkillsController,
);
aiRoutes.post(
  "/api/ai/content-assistant",
  validateBody(contentAssistantRequestSchema),
  portfolioContentController,
);

export default aiRoutes;
