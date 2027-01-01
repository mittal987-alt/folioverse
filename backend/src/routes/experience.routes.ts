import { Router } from "express";
import {
  createExperienceController,
  deleteExperienceController,
  listExperienceController,
  updateExperienceController,
} from "../controllers/experience.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import { idParamSchema } from "../validators/common.validator.js";
import {
  createExperienceSchema,
  updateExperienceSchema,
} from "../validators/experience.validator.js";

const experienceRoutes = Router();

experienceRoutes.use("/api/experience", authenticate);

experienceRoutes.get("/api/experience", listExperienceController);
experienceRoutes.post(
  "/api/experience",
  validateBody(createExperienceSchema),
  createExperienceController,
);
experienceRoutes.put(
  "/api/experience/:id",
  validateParams(idParamSchema),
  validateBody(updateExperienceSchema),
  updateExperienceController,
);
experienceRoutes.delete(
  "/api/experience/:id",
  validateParams(idParamSchema),
  deleteExperienceController,
);

export default experienceRoutes;
