import { z } from "zod";

export const httpUrlSchema = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine((value) => /^https?:\/\//i.test(value), {
    message: "URL must start with http:// or https://",
  });

export const nullableHttpUrlSchema = httpUrlSchema.nullable();

export const dateInputSchema = z.coerce.date({
  error: "Invalid date format",
});

export const idParamSchema = z.object({
  id: z.string().trim().min(1, "Resource ID is required"),
});

export const hasAtLeastOneDefinedField = (obj: Record<string, unknown>): boolean =>
  Object.values(obj).some((value) => value !== undefined);
