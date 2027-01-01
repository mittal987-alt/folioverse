import { Router } from "express";
import {
  checkUsernameController,
  getProfileCompletionController,
  getProfileController,
  updateProfileController,
} from "../controllers/profile.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authRateLimiter } from "../middleware/rate-limit.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import {
  checkUsernameQuerySchema,
  updateProfileSchema,
} from "../validators/profile.validator.js";

const profileRoutes = Router();

profileRoutes.get(
  "/api/profile/check-username",
  authRateLimiter,
  validateQuery(checkUsernameQuerySchema),
  checkUsernameController,
);

profileRoutes.use("/api/profile", authenticate);

profileRoutes.get("/api/profile", getProfileController);
profileRoutes.put("/api/profile", validateBody(updateProfileSchema), updateProfileController);
profileRoutes.get("/api/profile/completion", getProfileCompletionController);

export default profileRoutes;
