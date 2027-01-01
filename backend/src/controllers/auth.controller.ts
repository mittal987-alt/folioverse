import crypto from "node:crypto";
import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import type {
  ChangePasswordInput,
  LoginInput,
  MagicLinkRequestInput,
  MagicLinkVerifyInput,
  RegisterInput,
} from "../schemas/auth.schema.js";
import {
  changePassword,
  getCurrentUser,
  loginUser,
  loginWithGoogleUser,
  logoutUser,
  refreshSession,
  registerUser,
  requestMagicLink,
  verifyMagicLink,
} from "../services/auth.service.js";
import { UnauthorizedError } from "../utils/errors.js";
import {
  REFRESH_COOKIE_NAME,
  clearAuthCookies,
  setAuthCookies,
} from "../utils/tokens.js";

export const registerController: RequestHandler = async (request, response) => {
  const input = request.body as RegisterInput;
  const result = await registerUser(input);

  setAuthCookies(
    response,
    result.accessToken,
    result.refreshToken,
    result.refreshExpiresAt,
  );

  response.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      user: result.user,
    },
  });
};

export const loginController: RequestHandler = async (request, response) => {
  const input = request.body as LoginInput;
  const result = await loginUser(input);

  setAuthCookies(
    response,
    result.accessToken,
    result.refreshToken,
    result.refreshExpiresAt,
  );

  response.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: result.user,
    },
  });
};

export const magicLinkRequestController: RequestHandler = async (request, response) => {
  await requestMagicLink(request.body as MagicLinkRequestInput);
  response.status(200).json({
    success: true,
    message: "If an account exists for this email, a sign-in link has been sent.",
  });
};

export const magicLinkVerifyController: RequestHandler = async (request, response) => {
  const result = await verifyMagicLink(request.body as MagicLinkVerifyInput);
  setAuthCookies(
    response,
    result.accessToken,
    result.refreshToken,
    result.refreshExpiresAt,
  );
  response.status(200).json({
    success: true,
    message: "Signed in successfully",
    data: { user: result.user },
  });
};

export const refreshController: RequestHandler = async (request, response) => {
  const cookies = request.cookies as Record<string, unknown> | undefined;
  const rawRefreshToken =
    typeof cookies?.[REFRESH_COOKIE_NAME] === "string"
      ? cookies[REFRESH_COOKIE_NAME]
      : undefined;

  try {
    const result = await refreshSession(rawRefreshToken);

    setAuthCookies(
      response,
      result.accessToken,
      result.refreshToken,
      result.refreshExpiresAt,
    );

    response.status(200).json({
      success: true,
      message: "Session refreshed",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      clearAuthCookies(response);
    }
    throw error;
  }
};

export const logoutController: RequestHandler = async (request, response) => {
  const cookies = request.cookies as Record<string, unknown> | undefined;
  const rawRefreshToken =
    typeof cookies?.[REFRESH_COOKIE_NAME] === "string"
      ? cookies[REFRESH_COOKIE_NAME]
      : undefined;

  await logoutUser(rawRefreshToken);
  clearAuthCookies(response);

  response.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const meController: RequestHandler = async (request, response) => {
  if (!request.user) {
    throw new UnauthorizedError("Authentication required", "UNAUTHORIZED");
  }

  const user = await getCurrentUser(request.user.userId);

  response.status(200).json({
    success: true,
    data: {
      user,
    },
  });
};

export const changePasswordController: RequestHandler = async (request, response) => {
  if (!request.user) {
    throw new UnauthorizedError("Authentication required", "UNAUTHORIZED");
  }

  const input = request.body as ChangePasswordInput;
  const result = await changePassword(request.user.userId, input);

  setAuthCookies(
    response,
    result.accessToken,
    result.refreshToken,
    result.refreshExpiresAt,
  );

  response.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
};

const GOOGLE_STATE_COOKIE = "google_oauth_state";

const getGoogleCallbackUrl = (): string =>
  env.GOOGLE_CALLBACK_URL ?? `http://localhost:${env.PORT}/api/auth/google/callback`;

const isGoogleOAuthConfigured = (): boolean =>
  Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

export const authProvidersController: RequestHandler = (_request, response) => {
  response.status(200).json({
    success: true,
    data: {
      google: isGoogleOAuthConfigured(),
    },
  });
};

export const googleAuthStartController: RequestHandler = (_request, response) => {
  if (!isGoogleOAuthConfigured()) {
    response.redirect(`${env.FRONTEND_URL}/login?error=google_not_configured`);
    return;
  }

  const state = crypto.randomBytes(24).toString("hex");
  response.cookie(GOOGLE_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/api/auth/google",
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID!,
    redirect_uri: getGoogleCallbackUrl(),
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "offline",
    prompt: "select_account",
  });

  response.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
};

export const googleAuthCallbackController: RequestHandler = async (
  request,
  response,
) => {
  if (!isGoogleOAuthConfigured()) {
    response.redirect(`${env.FRONTEND_URL}/login?error=google_not_configured`);
    return;
  }

  const code = typeof request.query.code === "string" ? request.query.code : "";
  const state = typeof request.query.state === "string" ? request.query.state : "";
  const cookies = request.cookies as Record<string, unknown> | undefined;
  const expectedState =
    typeof cookies?.[GOOGLE_STATE_COOKIE] === "string"
      ? cookies[GOOGLE_STATE_COOKIE]
      : "";

  response.clearCookie(GOOGLE_STATE_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/api/auth/google",
  });

  if (!code || !state || !expectedState || state !== expectedState) {
    response.redirect(`${env.FRONTEND_URL}/login?error=google_auth_failed`);
    return;
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID!,
        client_secret: env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: getGoogleCallbackUrl(),
        grant_type: "authorization_code",
      }),
    });

    if (!tokenResponse.ok) {
      response.redirect(`${env.FRONTEND_URL}/login?error=google_auth_failed`);
      return;
    }

    const tokenJson = (await tokenResponse.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      response.redirect(`${env.FRONTEND_URL}/login?error=google_auth_failed`);
      return;
    }

    const userInfoResponse = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      },
    );

    if (!userInfoResponse.ok) {
      response.redirect(`${env.FRONTEND_URL}/login?error=google_auth_failed`);
      return;
    }

    const profile = (await userInfoResponse.json()) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.email || profile.email_verified === false) {
      response.redirect(`${env.FRONTEND_URL}/login?error=google_email_unverified`);
      return;
    }

    const session = await loginWithGoogleUser({
      email: profile.email,
      name: profile.name ?? profile.email.split("@")[0] ?? "FolioVerse User",
      picture: profile.picture,
    });

    setAuthCookies(
      response,
      session.accessToken,
      session.refreshToken,
      session.refreshExpiresAt,
    );

    response.redirect(`${env.FRONTEND_URL}/dashboard`);
  } catch (error) {
    console.error("Google OAuth callback failed:", error);
    response.redirect(`${env.FRONTEND_URL}/login?error=google_auth_failed`);
  }
};
