import { Router } from "express";
import {
  generatePortfolioQRController,
  getPortfolioQRController,
} from "../controllers/qr.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody } from "../middleware/validate.js";
import { qrSettingsSchema } from "../validators/analytics.validator.js";

const qrRoutes = Router();

qrRoutes.get("/api/portfolio/qr", authenticate, getPortfolioQRController);
qrRoutes.post(
  "/api/portfolio/qr",
  authenticate,
  validateBody(qrSettingsSchema),
  generatePortfolioQRController,
);

export default qrRoutes;
