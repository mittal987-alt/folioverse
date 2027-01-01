import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  createSocialLink,
  deleteSocialLink,
  listSocialLinks,
  updateSocialLink,
} from "../services/social-link.service.js";
import type {
  CreateSocialLinkInput,
  UpdateSocialLinkInput,
} from "../validators/social-link.validator.js";

export const listSocialLinksController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const result = await listSocialLinks(userId);

  response.status(200).json({
    success: true,
    data: result,
  });
};

export const createSocialLinkController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const input = request.body as CreateSocialLinkInput;
  const socialLink = await createSocialLink(userId, input);

  response.status(201).json({
    success: true,
    message: "Social link created successfully",
    data: { socialLink },
  });
};

export const updateSocialLinkController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  const input = request.body as UpdateSocialLinkInput;
  const socialLink = await updateSocialLink(userId, id, input);

  response.status(200).json({
    success: true,
    message: "Social link updated successfully",
    data: { socialLink },
  });
};

export const deleteSocialLinkController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const { id } = request.params as { id: string };
  await deleteSocialLink(userId, id);

  response.status(200).json({
    success: true,
    message: "Social link deleted successfully",
  });
};
