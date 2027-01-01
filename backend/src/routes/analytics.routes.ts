import { rateLimit } from "express-rate-limit";
import { Router } from "express";
import {
  analyticsDevicesController,
  analyticsOverviewController,
  analyticsProjectsController,
  analyticsSourcesController,
  analyticsViewsController,
  recordAnalyticsEventController,
} from "../controllers/analytics.controller.js";
import { authenticate, authenticateIfPresent } from "../middleware/authenticate.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import {
  analyticsEventSchema,
  analyticsRangeSchema,
} from "../validators/analytics.validator.js";

const analyticsRoutes = Router();
const eventLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      success: false,
      message: "Analytics event limit reached",
      code: "ANALYTICS_RATE_LIMITED",
    });
  },
});

analyticsRoutes.post(
  "/api/analytics/events",
  eventLimiter,
  authenticateIfPresent,
  validateBody(analyticsEventSchema),
  recordAnalyticsEventController,
);
analyticsRoutes.use("/api/analytics", authenticate);
analyticsRoutes.get(
  "/api/analytics/overview",
  validateQuery(analyticsRangeSchema),
  analyticsOverviewController,
);
analyticsRoutes.get(
  "/api/analytics/views",
  validateQuery(analyticsRangeSchema),
  analyticsViewsController,
);
analyticsRoutes.get(
  "/api/analytics/sources",
  validateQuery(analyticsRangeSchema),
  analyticsSourcesController,
);
analyticsRoutes.get(
  "/api/analytics/projects",
  validateQuery(analyticsRangeSchema),
  analyticsProjectsController,
);
analyticsRoutes.get(
  "/api/analytics/devices",
  validateQuery(analyticsRangeSchema),
  analyticsDevicesController,
);

export default analyticsRoutes;
