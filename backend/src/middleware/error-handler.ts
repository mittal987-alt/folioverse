import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../utils/errors.js";

const isMalformedJsonError = (error: unknown): boolean => {
  return (
    error instanceof SyntaxError &&
    "status" in error &&
    (error as { status?: unknown }).status === 400 &&
    "body" in error
  );
};

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.code ? { code: error.code } : {}),
      ...(error.details ? { errors: error.details } : {}),
    });
    return;
  }

  if (error instanceof ZodError) {
    response.status(422).json({
      success: false,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      response.status(409).json({
        success: false,
        message: "A record with that value already exists",
        code: "CONFLICT",
      });
      return;
    }

    if (error.code === "P2025") {
      response.status(404).json({
        success: false,
        message: "Requested record was not found",
        code: "NOT_FOUND",
      });
      return;
    }

    if (error.code === "P2003") {
      response.status(400).json({
        success: false,
        message: "Invalid reference to related record",
        code: "BAD_REQUEST",
      });
      return;
    }
  }

  if (isMalformedJsonError(error)) {
    response.status(400).json({
      success: false,
      message: "Invalid JSON payload",
      code: "INVALID_JSON",
    });
    return;
  }

  console.error("Request failed:", error);
  response.status(500).json({
    success: false,
    message: "Internal server error",
    code: "INTERNAL_SERVER_ERROR",
  });
};
