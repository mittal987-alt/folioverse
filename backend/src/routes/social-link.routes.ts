import { Router } from "express";
import {
  createSocialLinkController,
  deleteSocialLinkController,
  listSocialLinksController,
  updateSocialLinkController,
} from "../controllers/social-link.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import { idParamSchema } from "../validators/common.validator.js";
import {
  createSocialLinkSchema,
  updateSocialLinkSchema,
} from "../validators/social-link.validator.js";

const socialLinkRoutes = Router();

socialLinkRoutes.use("/api/social-links", authenticate);

socialLinkRoutes.get("/api/social-links", listSocialLinksController);
socialLinkRoutes.post(
  "/api/social-links",
  validateBody(createSocialLinkSchema),
  createSocialLinkController,
);
socialLinkRoutes.put(
  "/api/social-links/:id",
  validateParams(idParamSchema),
  validateBody(updateSocialLinkSchema),
  updateSocialLinkController,
);
socialLinkRoutes.delete(
  "/api/social-links/:id",
  validateParams(idParamSchema),
  deleteSocialLinkController,
);

export default socialLinkRoutes;
