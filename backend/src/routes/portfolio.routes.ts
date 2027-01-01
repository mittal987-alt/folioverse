import { Router } from "express";
import { z } from "zod";
import {
  explorePortfoliosController,
  getPortfolioController,
  getPortfolioPreviewController,
  getPublishedPortfoliosController,
  getPublicPortfolioController,
  publishPortfolioController,
  unpublishPortfolioController,
  updatePortfolioController,
  verifyCustomDomainController,
  getPortfolioByCustomDomainController,
} from "../controllers/portfolio.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.js";
import {
  explorePortfoliosQuerySchema,
  updatePortfolioSchema,
} from "../validators/portfolio.validator.js";

const portfolioRoutes = Router();

const usernameParamSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
});

portfolioRoutes.get("/api/portfolio", authenticate, getPortfolioController);
portfolioRoutes.put(
  "/api/portfolio",
  authenticate,
  validateBody(updatePortfolioSchema),
  updatePortfolioController,
);
portfolioRoutes.get("/api/portfolio/preview", authenticate, getPortfolioPreviewController);
portfolioRoutes.post("/api/portfolio/publish", authenticate, publishPortfolioController);
portfolioRoutes.post(
  "/api/portfolio/unpublish",
  authenticate,
  unpublishPortfolioController,
);
portfolioRoutes.post(
  "/api/portfolio/domain/verify",
  authenticate,
  verifyCustomDomainController,
);
portfolioRoutes.get(
  "/api/portfolio/domain/resolve",
  getPortfolioByCustomDomainController,
);
portfolioRoutes.get("/api/portfolio/published", getPublishedPortfoliosController);
portfolioRoutes.get(
  "/api/portfolio/public/explore",
  validateQuery(explorePortfoliosQuerySchema),
  explorePortfoliosController,
);
portfolioRoutes.get(
  "/api/portfolio/:username",
  validateParams(usernameParamSchema),
  getPublicPortfolioController,
);

export default portfolioRoutes;
