import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  createEducation,
  deleteEducation,
  listEducation,
  updateEducation,
} from "../services/education.service.js";
import type {
  CreateEducationInput,
  UpdateEducationInput,
} from "../validators/education.validator.js";

export const listEducationController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const result = await listEducation(userId);

  response.status(200).json({
    success: true,
    data: result,
  });
};

export const createEducationController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const input = request.body as CreateEducationInput;
  const education = await createEducation(userId, input);

  response.status(201).json({
    success: true,
    message: "Education created successfully",
    data: { education },
  });
};

export const updateEducationController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  const input = request.body as UpdateEducationInput;
  const education = await updateEducation(userId, id, input);

  response.status(200).json({
    success: true,
    message: "Education updated successfully",
    data: { education },
  });
};

export const deleteEducationController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  await deleteEducation(userId, id);

  response.status(200).json({
    success: true,
    message: "Education deleted successfully",
  });
};
