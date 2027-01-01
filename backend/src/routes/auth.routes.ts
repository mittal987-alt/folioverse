import { Router } from "express";
import {
  authProvidersController,
  changePasswordController,
  googleAuthCallbackController,
  googleAuthStartController,
  loginController,
  logoutController,
  meController,
  refreshController,
  registerController,
  magicLinkRequestController,
  magicLinkVerifyController,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authRateLimiter } from "../middleware/rate-limit.js";
import { validateBody } from "../middleware/validate.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  magicLinkRequestSchema,
  magicLinkVerifySchema,
} from "../schemas/auth.schema.js";

const authRoutes = Router();

authRoutes.post(
  "/api/auth/register",
  authRateLimiter,
  validateBody(registerSchema),
  registerController,
);
authRoutes.post(
  "/api/auth/login",
  authRateLimiter,
  validateBody(loginSchema),
  loginController,
);
authRoutes.post(
  "/api/auth/magic-link/request",
  authRateLimiter,
  validateBody(magicLinkRequestSchema),
  magicLinkRequestController,
);
authRoutes.post(
  "/api/auth/magic-link/verify",
  authRateLimiter,
  validateBody(magicLinkVerifySchema),
  magicLinkVerifyController,
);
authRoutes.get("/api/auth/providers", authProvidersController);
authRoutes.get("/api/auth/google", authRateLimiter, googleAuthStartController);
authRoutes.get(
  "/api/auth/google/callback",
  authRateLimiter,
  googleAuthCallbackController,
);
authRoutes.post("/api/auth/refresh", authRateLimiter, refreshController);
authRoutes.post("/api/auth/logout", logoutController);
authRoutes.get("/api/auth/me", authenticate, meController);
authRoutes.patch(
  "/api/auth/password",
  authenticate,
  authRateLimiter,
  validateBody(changePasswordSchema),
  changePasswordController,
);
authRoutes.put(
  "/api/auth/change-password",
  authenticate,
  authRateLimiter,
  validateBody(changePasswordSchema),
  changePasswordController,
);

export default authRoutes;
