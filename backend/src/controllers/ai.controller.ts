import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  generateHeadline,
  generatePortfolioContent,
  generateProjectDescription,
  improveBio,
  improveExperience,
  suggestSkills,
} from "../ai/services/profile-assistant.service.js";
import type {
  ContentAssistantRequest,
  GenerateHeadlineRequest,
  ImproveBioRequest,
  ImproveExperienceRequest,
  ImproveProjectRequest,
  SuggestSkillsRequest,
} from "../ai/validators/ai.validator.js";

export const improveBioController: RequestHandler = async (request, response) => {
  const suggestion = await improveBio(
    getAuthUserId(request),
    request.body as ImproveBioRequest,
  );
  response.status(200).json({ success: true, data: { suggestion } });
};

export const improveExperienceController: RequestHandler = async (
  request,
  response,
) => {
  const suggestion = await improveExperience(
    getAuthUserId(request),
    request.body as ImproveExperienceRequest,
  );
  response.status(200).json({ success: true, data: { suggestion } });
};

export const improveProjectController: RequestHandler = async (request, response) => {
  const suggestion = await generateProjectDescription(
    getAuthUserId(request),
    request.body as ImproveProjectRequest,
  );
  response.status(200).json({ success: true, data: { suggestion } });
};

export const generateHeadlineController: RequestHandler = async (
  request,
  response,
) => {
  const suggestion = await generateHeadline(
    getAuthUserId(request),
    request.body as GenerateHeadlineRequest,
  );
  response.status(200).json({ success: true, data: { suggestion } });
};

export const suggestSkillsController: RequestHandler = async (request, response) => {
  const suggestion = await suggestSkills(
    getAuthUserId(request),
    request.body as SuggestSkillsRequest,
  );
  response.status(200).json({ success: true, data: { suggestion } });
};

export const portfolioContentController: RequestHandler = async (
  request,
  response,
) => {
  const suggestion = await generatePortfolioContent(
    getAuthUserId(request),
    request.body as ContentAssistantRequest,
  );
  response.status(200).json({ success: true, data: { suggestion } });
};
