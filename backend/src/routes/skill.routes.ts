import { Router } from "express";
import {
  createSkillController,
  deleteSkillController,
  listSkillsController,
  updateSkillController,
} from "../controllers/skill.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import { idParamSchema } from "../validators/common.validator.js";
import { createSkillSchema, updateSkillSchema } from "../validators/skill.validator.js";

const skillRoutes = Router();

skillRoutes.use("/api/skills", authenticate);

skillRoutes.get("/api/skills", listSkillsController);
skillRoutes.post("/api/skills", validateBody(createSkillSchema), createSkillController);
skillRoutes.put(
  "/api/skills/:id",
  validateParams(idParamSchema),
  validateBody(updateSkillSchema),
  updateSkillController,
);
skillRoutes.delete(
  "/api/skills/:id",
  validateParams(idParamSchema),
  deleteSkillController,
);

export default skillRoutes;
