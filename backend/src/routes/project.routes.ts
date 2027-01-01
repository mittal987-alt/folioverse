import { Router } from "express";
import {
  createProjectController,
  deleteProjectController,
  getProjectByIdController,
  listProjectsController,
  updateProjectController,
} from "../controllers/project.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.js";
import { idParamSchema } from "../validators/common.validator.js";
import {
  createProjectSchema,
  listProjectsQuerySchema,
  updateProjectSchema,
} from "../validators/project.validator.js";

const projectRoutes = Router();

projectRoutes.use("/api/projects", authenticate);

projectRoutes.get(
  "/api/projects",
  validateQuery(listProjectsQuerySchema),
  listProjectsController,
);
projectRoutes.post(
  "/api/projects",
  validateBody(createProjectSchema),
  createProjectController,
);
projectRoutes.get(
  "/api/projects/:id",
  validateParams(idParamSchema),
  getProjectByIdController,
);
projectRoutes.put(
  "/api/projects/:id",
  validateParams(idParamSchema),
  validateBody(updateProjectSchema),
  updateProjectController,
);
projectRoutes.delete(
  "/api/projects/:id",
  validateParams(idParamSchema),
  deleteProjectController,
);

export default projectRoutes;
