import { z } from "zod";

export const analyticsEventSchema = z.object({
  username: z.string().trim().toLowerCase().min(3).max(30),
  eventType: z.enum([
    "PORTFOLIO_VIEW",
    "PROJECT_CLICK",
    "RESUME_DOWNLOAD",
    "CONTACT_CLICK",
    "SOCIAL_LINK_CLICK",
    "QR_VISIT",
  ]),
  projectId: z.string().trim().min(1).max(100).optional(),
  visitorId: z.string().uuid(),
  referrerSource: z.enum(["direct", "linkedin", "github", "search", "other"]).optional(),
}).strict().superRefine((event, context) => {
  if (event.eventType === "PROJECT_CLICK" && !event.projectId) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["projectId"],
      message: "Project clicks require a project ID",
    });
  }
});

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const analyticsRangeSchema = z.object({
  range: z.enum(["7", "30", "90"]).optional(),
  from: dateOnly.optional(),
  to: dateOnly.optional(),
}).strict().superRefine((range, context) => {
  if (Boolean(range.from) !== Boolean(range.to)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["to"],
      message: "Both start and end dates are required for a custom range",
    });
    return;
  }
  if (!range.from || !range.to) return;
  const from = new Date(`${range.from}T00:00:00.000Z`);
  const to = new Date(`${range.to}T00:00:00.000Z`);
  if (
    Number.isNaN(from.getTime()) ||
    Number.isNaN(to.getTime()) ||
    from.toISOString().slice(0, 10) !== range.from ||
    to.toISOString().slice(0, 10) !== range.to
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["from"],
      message: "Dates must be valid calendar dates",
    });
    return;
  }
  const days = (to.getTime() - from.getTime()) / 86_400_000;
  if (days < 0 || days >= 90) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["to"],
      message: "Custom analytics ranges must be between 1 and 90 days",
    });
  }
});

export const qrSettingsSchema = z.object({
  foregroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  size: z.number().int().min(128).max(1024),
}).strict();

export type AnalyticsEventInput = z.infer<typeof analyticsEventSchema>;
export type AnalyticsRangeInput = z.infer<typeof analyticsRangeSchema>;
export type QRSettingsInput = z.infer<typeof qrSettingsSchema>;
