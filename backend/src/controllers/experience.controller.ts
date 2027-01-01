import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  createExperience,
  deleteExperience,
  listExperience,
  updateExperience,
} from "../services/experience.service.js";
import type {
  CreateExperienceInput,
  UpdateExperienceInput,
} from "../validators/experience.validator.js";

export const listExperienceController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const result = await listExperience(userId);

  response.status(200).json({
    success: true,
    data: result,
  });
};

export const createExperienceController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const input = request.body as CreateExperienceInput;
  const experience = await createExperience(userId, input);

  response.status(201).json({
    success: true,
    message: "Experience created successfully",
    data: { experience },
  });
};

export const updateExperienceController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  const input = request.body as UpdateExperienceInput;
  const experience = await updateExperience(userId, id, input);

  response.status(200).json({
    success: true,
    message: "Experience updated successfully",
    data: { experience },
  });
};

export const deleteExperienceController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  await deleteExperience(userId, id);

  response.status(200).json({
    success: true,
    message: "Experience deleted successfully",
  });
};
