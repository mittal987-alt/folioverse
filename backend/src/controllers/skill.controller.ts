import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  createSkill,
  deleteSkill,
  listSkills,
  updateSkill,
} from "../services/skill.service.js";
import type { CreateSkillInput, UpdateSkillInput } from "../validators/skill.validator.js";

export const listSkillsController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const result = await listSkills(userId);

  response.status(200).json({
    success: true,
    data: result,
  });
};

export const createSkillController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const input = request.body as CreateSkillInput;
  const skill = await createSkill(userId, input);

  response.status(201).json({
    success: true,
    message: "Skill created successfully",
    data: { skill },
  });
};

export const updateSkillController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  const input = request.body as UpdateSkillInput;
  const skill = await updateSkill(userId, id, input);

  response.status(200).json({
    success: true,
    message: "Skill updated successfully",
    data: { skill },
  });
};

export const deleteSkillController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  await deleteSkill(userId, id);

  response.status(200).json({
    success: true,
    message: "Skill deleted successfully",
  });
};
