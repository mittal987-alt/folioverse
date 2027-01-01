import { Router } from "express";
import {
  createEducationController,
  deleteEducationController,
  listEducationController,
  updateEducationController,
} from "../controllers/education.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import { idParamSchema } from "../validators/common.validator.js";
import {
  createEducationSchema,
  updateEducationSchema,
} from "../validators/education.validator.js";

const educationRoutes = Router();

educationRoutes.use("/api/education", authenticate);

educationRoutes.get("/api/education", listEducationController);
educationRoutes.post(
  "/api/education",
  validateBody(createEducationSchema),
  createEducationController,
);
educationRoutes.put(
  "/api/education/:id",
  validateParams(idParamSchema),
  validateBody(updateEducationSchema),
  updateEducationController,
);
educationRoutes.delete(
  "/api/education/:id",
  validateParams(idParamSchema),
  deleteEducationController,
);

export default educationRoutes;
