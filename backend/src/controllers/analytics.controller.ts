import type { Request, RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  getAnalyticsDevices,
  getAnalyticsOverview,
  getAnalyticsProjects,
  getAnalyticsSources,
  getAnalyticsViews,
  recordAnalyticsEvent,
} from "../services/analytics.service.js";
import type {
  AnalyticsEventInput,
  AnalyticsRangeInput,
} from "../validators/analytics.validator.js";

const getRange = (request: Request): AnalyticsRangeInput =>
  request.validatedQuery as AnalyticsRangeInput;

export const recordAnalyticsEventController: RequestHandler = async (
  request,
  response,
) => {
  const result = await recordAnalyticsEvent(
    request.body as AnalyticsEventInput,
    {
      userAgent: request.get("user-agent") ?? undefined,
    },
    request.user?.userId,
  );
  response.status(result.recorded ? 201 : 200).json({
    success: true,
    data: result,
  });
};

export const analyticsOverviewController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const result = await getAnalyticsOverview(getAuthUserId(request), getRange(request));
  response.status(200).json({ success: true, data: result });
};

export const analyticsViewsController: RequestHandler = async (request, response) => {
  response.setHeader("Cache-Control", "private, no-store");
  const result = await getAnalyticsViews(getAuthUserId(request), getRange(request));
  response.status(200).json({ success: true, data: result });
};

export const analyticsSourcesController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const result = await getAnalyticsSources(getAuthUserId(request), getRange(request));
  response.status(200).json({ success: true, data: result });
};

export const analyticsProjectsController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const result = await getAnalyticsProjects(getAuthUserId(request), getRange(request));
  response.status(200).json({ success: true, data: result });
};

export const analyticsDevicesController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const result = await getAnalyticsDevices(getAuthUserId(request), getRange(request));
  response.status(200).json({ success: true, data: result });
};
