import crypto from "node:crypto";
import type { CookieOptions, Response } from "express";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { UnauthorizedError } from "./errors.js";

export const ACCESS_COOKIE_NAME = "accessToken";
export const REFRESH_COOKIE_NAME = "refreshToken";

export interface AccessTokenPayload extends JwtPayload {
  sub: string;
  email: string;
  type: "access";
}

export interface RefreshTokenPayload extends JwtPayload {
  sub: string;
  jti: string;
  type: "refresh";
}

export interface GeneratedRefreshToken {
  token: string;
  tokenHash: string;
  expiresAt: Date;
}

export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const signAccessToken = (userId: string, email: string): string => {
  return jwt.sign({ email, type: "access" }, env.JWT_ACCESS_SECRET, {
    subject: userId,
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  });
};

export const signRefreshToken = (userId: string): GeneratedRefreshToken => {
  const jti = crypto.randomUUID();
  const token = jwt.sign({ jti, type: "refresh" }, env.JWT_REFRESH_SECRET, {
    subject: userId,
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  });

  const decoded = jwt.decode(token) as JwtPayload | null;
  if (!decoded?.exp) {
    throw new Error("Failed to read refresh token expiration");
  }

  return {
    token,
    tokenHash: hashToken(token),
    expiresAt: new Date(decoded.exp * 1000),
  };
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      payload.type !== "access"
    ) {
      throw new UnauthorizedError("Invalid access token", "INVALID_TOKEN");
    }

    return payload as AccessTokenPayload;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError("Access token has expired", "TOKEN_EXPIRED");
    }
    throw new UnauthorizedError("Invalid access token", "INVALID_TOKEN");
  }
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;
    if (
      typeof payload.sub !== "string" ||
      typeof payload.jti !== "string" ||
      payload.type !== "refresh"
    ) {
      throw new UnauthorizedError("Invalid refresh token", "INVALID_REFRESH_TOKEN");
    }

    return payload as RefreshTokenPayload;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError("Refresh token has expired", "REFRESH_TOKEN_EXPIRED");
    }
    throw new UnauthorizedError("Invalid refresh token", "INVALID_REFRESH_TOKEN");
  }
};

const baseCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
});

export const setAuthCookies = (
  response: Response,
  accessToken: string,
  refreshToken: string,
  refreshExpiresAt: Date,
): void => {
  const decodedAccess = jwt.decode(accessToken) as JwtPayload | null;
  const accessExpiresAt = decodedAccess?.exp
    ? new Date(decodedAccess.exp * 1000)
    : new Date(Date.now() + 15 * 60 * 1000);

  response.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...baseCookieOptions(),
    path: "/",
    expires: accessExpiresAt,
  });

  response.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...baseCookieOptions(),
    path: "/api/auth",
    expires: refreshExpiresAt,
  });
};

export const clearAuthCookies = (response: Response): void => {
  response.clearCookie(ACCESS_COOKIE_NAME, {
    ...baseCookieOptions(),
    path: "/",
  });
  response.clearCookie(REFRESH_COOKIE_NAME, {
    ...baseCookieOptions(),
    path: "/api/auth",
  });
};
