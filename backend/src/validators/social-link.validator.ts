import { z } from "zod";
import { hasAtLeastOneDefinedField, httpUrlSchema } from "./common.validator.js";

export const SOCIAL_PLATFORMS = [
  "GitHub",
  "LinkedIn",
  "Portfolio",
  "Twitter/X",
  "Other",
] as const;

export const createSocialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS, {
    error: `Platform must be one of: ${SOCIAL_PLATFORMS.join(", ")}`,
  }),
  url: httpUrlSchema,
});

export const updateSocialLinkSchema = z
  .object({
    platform: z
      .enum(SOCIAL_PLATFORMS, {
        error: `Platform must be one of: ${SOCIAL_PLATFORMS.join(", ")}`,
      })
      .optional(),
    url: httpUrlSchema.optional(),
  })
  .refine(hasAtLeastOneDefinedField, {
    message: "At least one social link field must be provided for update",
  });

export type CreateSocialLinkInput = z.infer<typeof createSocialLinkSchema>;
export type UpdateSocialLinkInput = z.infer<typeof updateSocialLinkSchema>;
