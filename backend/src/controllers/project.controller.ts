import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  updateProject,
} from "../services/project.service.js";
import type {
  CreateProjectInput,
  ListProjectsQuery,
  UpdateProjectInput,
} from "../validators/project.validator.js";

export const listProjectsController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const query = request.validatedQuery as ListProjectsQuery;
  const result = await listProjects(userId, query);

  response.status(200).json({
    success: true,
    data: result,
  });
};

export const createProjectController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const input = request.body as CreateProjectInput;
  const project = await createProject(userId, input);

  response.status(201).json({
    success: true,
    message: "Project created successfully",
    data: { project },
  });
};

export const getProjectByIdController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  const project = await getProjectById(userId, id);

  response.status(200).json({
    success: true,
    data: { project },
  });
};

export const updateProjectController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  const input = request.body as UpdateProjectInput;
  const project = await updateProject(userId, id, input);

  response.status(200).json({
    success: true,
    message: "Project updated successfully",
    data: { project },
  });
};

export const deleteProjectController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  await deleteProject(userId, id);

  response.status(200).json({
    success: true,
    message: "Project deleted successfully",
  });
};
