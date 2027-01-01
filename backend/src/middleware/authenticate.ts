import type { Request, RequestHandler } from "express";
import { UnauthorizedError } from "../utils/errors.js";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "../utils/tokens.js";

export const getAuthUserId = (request: Request): string => {
  if (!request.user) {
    throw new UnauthorizedError("Authentication required", "UNAUTHORIZED");
  }
  return request.user.userId;
};

const extractAccessToken = (
  cookies: Record<string, unknown> | undefined,
  authorizationHeader: string | undefined,
): string | undefined => {
  const cookieToken = cookies?.[ACCESS_COOKIE_NAME];
  if (typeof cookieToken === "string" && cookieToken.length > 0) {
    return cookieToken;
  }

  if (authorizationHeader && authorizationHeader.startsWith("Bearer ")) {
    const bearerToken = authorizationHeader.slice(7).trim();
    if (bearerToken.length > 0) {
      return bearerToken;
    }
  }

  return undefined;
};

export const authenticate: RequestHandler = (request, _response, next) => {
  const token = extractAccessToken(
    request.cookies as Record<string, unknown> | undefined,
    request.headers.authorization,
  );

  if (!token) {
    throw new UnauthorizedError("Authentication required", "UNAUTHORIZED");
  }

  const payload = verifyAccessToken(token);
  request.user = {
    userId: payload.sub,
    email: payload.email,
  };

  next();
};

export const authenticateIfPresent: RequestHandler = (request, _response, next) => {
  const token = extractAccessToken(
    request.cookies as Record<string, unknown> | undefined,
    request.headers.authorization,
  );
  if (!token) {
    next();
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    request.user = { userId: payload.sub, email: payload.email };
  } catch (error) {
    if (!(error instanceof UnauthorizedError)) {
      next(error);
      return;
    }
  }
  next();
};
