import { Router } from "express";
import {
  getThemeController,
  getThemeCatalogController,
  getThemeSettingsController,
  publishThemeSettingsController,
  resetThemeSettingsController,
  updateThemeSettingsController,
} from "../controllers/theme.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import { themeSettingsSchema } from "../validators/theme-settings.validator.js";
import { z } from "zod";

const themeRoutes = Router();

themeRoutes.get("/api/themes", getThemeCatalogController);
themeRoutes.get(
  "/api/themes/:themeId",
  validateParams(z.object({ themeId: z.string().trim().min(1) })),
  getThemeController,
);
themeRoutes.get("/api/portfolio/theme-settings", authenticate, getThemeSettingsController);
themeRoutes.put(
  "/api/portfolio/theme-settings",
  authenticate,
  validateBody(themeSettingsSchema),
  updateThemeSettingsController,
);
themeRoutes.post(
  "/api/portfolio/theme-settings/reset",
  authenticate,
  resetThemeSettingsController,
);
themeRoutes.post(
  "/api/portfolio/theme-settings/publish",
  authenticate,
  publishThemeSettingsController,
);

export default themeRoutes;
