import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import { getProfileCompletion } from "../services/completion.service.js";
import {
  getProfile,
  isUsernameAvailable,
  updateProfile,
} from "../services/profile.service.js";
import type {
  CheckUsernameQuery,
  UpdateProfileInput,
} from "../validators/profile.validator.js";

export const getProfileController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const profile = await getProfile(userId);

  response.status(200).json({
    success: true,
    data: { profile },
  });
};

export const updateProfileController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const input = request.body as UpdateProfileInput;
  const profile = await updateProfile(userId, input);

  response.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: { profile },
  });
};

export const getProfileCompletionController: RequestHandler = async (
  request,
  response,
) => {
  const userId = getAuthUserId(request);
  const completion = await getProfileCompletion(userId);

  response.status(200).json({
    success: true,
    data: completion,
  });
};

export const checkUsernameController: RequestHandler = async (
  request,
  response,
) => {
  const { username } = request.validatedQuery as CheckUsernameQuery;
  const available = await isUsernameAvailable(username);

  response.status(200).json({
    success: true,
    data: { username, available },
  });
};
