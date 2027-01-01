import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export const validateBody = <T>(schema: ZodType<T>): RequestHandler => {
  return (request, _response, next) => {
    request.body = schema.parse(request.body ?? {});
    next();
  };
};

export const validateQuery = <T>(schema: ZodType<T>): RequestHandler => {
  return (request, _response, next) => {
    request.validatedQuery = schema.parse(request.query);
    next();
  };
};

export const validateParams = <T extends Record<string, string>>(
  schema: ZodType<T>,
): RequestHandler => {
  return (request, _response, next) => {
    request.params = schema.parse(request.params);
    next();
  };
};
