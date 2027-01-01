import { z } from "zod";
import { hasAtLeastOneDefinedField, nullableHttpUrlSchema } from "./common.validator.js";

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be at most 100 characters")
      .optional(),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must be at most 30 characters")
      .regex(
        /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/,
        "Username may only contain lowercase letters, numbers, hyphens, and underscores, and cannot start or end with a hyphen or underscore",
      )
      .optional(),
    headline: z
      .string()
      .trim()
      .max(160, "Headline must be at most 160 characters")
      .nullable()
      .optional(),
    bio: z
      .string()
      .trim()
      .max(2000, "Bio must be at most 2000 characters")
      .nullable()
      .optional(),
    location: z
      .string()
      .trim()
      .max(120, "Location must be at most 120 characters")
      .nullable()
      .optional(),
    avatar: nullableHttpUrlSchema.optional(),
    resumeUrl: nullableHttpUrlSchema.optional(),
    publicContactEmail: z
      .string()
      .trim()
      .email("Enter a valid public contact email")
      .nullable()
      .optional(),
  })
  .refine(hasAtLeastOneDefinedField, {
    message: "At least one profile field must be provided for update",
  });

export const checkUsernameQuerySchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/,
      "Username may only contain lowercase letters, numbers, hyphens, and underscores",
    ),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CheckUsernameQuery = z.infer<typeof checkUsernameQuerySchema>;
