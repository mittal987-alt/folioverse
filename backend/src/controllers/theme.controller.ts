import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  getThemeSettings,
  publishThemeSettings,
  resetThemeSettings,
  updateThemeSettings,
} from "../services/theme-settings.service.js";
import {
  getThemeCatalog,
  getThemeCatalogEntry,
} from "../services/theme-catalog.service.js";
import type { ThemeSettingsInput } from "../validators/theme-settings.validator.js";

export const getThemeCatalogController: RequestHandler = (_request, response) => {
  response.setHeader("Cache-Control", "public, max-age=300");
  response.status(200).json({ success: true, data: { themes: getThemeCatalog() } });
};

export const getThemeController: RequestHandler = (request, response) => {
  response.setHeader("Cache-Control", "public, max-age=300");
  const { themeId } = request.params as { themeId: string };
  response.status(200).json({
    success: true,
    data: { theme: getThemeCatalogEntry(themeId) },
  });
};

export const getThemeSettingsController: RequestHandler = async (request, response) => {
  response.setHeader("Cache-Control", "private, no-store");
  const settings = await getThemeSettings(getAuthUserId(request));
  response.status(200).json({ success: true, data: { settings } });
};

export const updateThemeSettingsController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const settings = await updateThemeSettings(
    getAuthUserId(request),
    request.body as ThemeSettingsInput,
  );
  response.status(200).json({
    success: true,
    message: "Theme settings saved",
    data: { settings },
  });
};

export const resetThemeSettingsController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const settings = await resetThemeSettings(getAuthUserId(request));
  response.status(200).json({
    success: true,
    message: "Theme settings reset",
    data: { settings },
  });
};

export const publishThemeSettingsController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const settings = await publishThemeSettings(getAuthUserId(request));
  response.status(200).json({
    success: true,
    message: "Theme settings published",
    data: { settings },
  });
};
