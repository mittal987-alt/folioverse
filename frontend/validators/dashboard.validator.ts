import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^https?:\/\/.+/i.test(value),
    "Must be a valid http:// or https:// URL",
  );

export const SKILL_CATEGORIES = [
  "Programming Languages",
  "Frontend",
  "Backend",
  "Databases",
  "DevOps",
  "AI/ML",
  "Tools",
] as const;

export const SOCIAL_PLATFORMS = [
  "GitHub",
  "LinkedIn",
  "Portfolio",
  "Twitter/X",
  "Other",
] as const;

export const PORTFOLIO_THEMES = [
  {
    id: "default",
    name: "Midnight Nebula",
    description: "Deep navy canvas with clean violet accents and glass surfaces.",
    accent: "#8B5CF6",
  },
  {
    id: "cosmic-violet",
    name: "Cosmic Violet",
    description: "Rich ultraviolet gradients tuned for 3D hero showcases.",
    accent: "#A78BFA",
  },
  {
    id: "cyber-grid",
    name: "Cyber Grid",
    description: "Sharp cyan highlights with high-contrast technical typography.",
    accent: "#38BDF8",
  },
  {
    id: "minimal-slate",
    name: "Minimal Slate",
    description: "Restrained monochrome slate for distraction-free reading.",
    accent: "#94A3B8",
  },
] as const;

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be at most 100 characters"),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/,
      "Use lowercase letters, numbers, hyphens, or underscores",
    ),
  headline: z.string().trim().max(160, "Headline must be at most 160 characters"),
  bio: z.string().trim().max(2000, "Bio must be at most 2000 characters"),
  location: z.string().trim().max(120, "Location must be at most 120 characters"),
  avatar: optionalUrlSchema,
  resumeUrl: optionalUrlSchema,
  publicContactEmail: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid public contact email",
    ),
});

export const projectFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Project title is required")
    .max(120, "Title must be at most 120 characters"),
  description: z.string().trim().max(3000, "Description must be at most 3000 characters"),
  imageUrl: optionalUrlSchema,
  githubUrl: optionalUrlSchema,
  liveUrl: optionalUrlSchema,
  techStackText: z.string().trim(),
  featured: z.boolean(),
});

export const skillFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Skill name is required")
    .max(60, "Skill name must be at most 60 characters"),
  category: z.enum(SKILL_CATEGORIES),
  proficiency: z.number().int().min(1).max(100),
});

export const educationFormSchema = z
  .object({
    institution: z.string().trim().min(1, "Institution is required").max(150),
    degree: z.string().trim().min(1, "Degree is required").max(120),
    field: z.string().trim().min(1, "Field of study is required").max(120),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string(),
    description: z.string().trim().max(2000),
  })
  .refine(
    (data) => !data.endDate || new Date(data.endDate) >= new Date(data.startDate),
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    },
  );

export const experienceFormSchema = z
  .object({
    company: z.string().trim().min(1, "Company is required").max(150),
    position: z.string().trim().min(1, "Position is required").max(120),
    description: z.string().trim().max(3000),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string(),
    current: z.boolean(),
  })
  .refine((data) => !(data.current && data.endDate), {
    message: "Current role cannot have an end date",
    path: ["endDate"],
  })
  .refine(
    (data) => !data.endDate || new Date(data.endDate) >= new Date(data.startDate),
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    },
  );

export const socialLinkFormSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  url: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .refine((value) => /^https?:\/\//i.test(value), {
      message: "URL must start with http:// or https://",
    }),
});

export const changePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required").max(128),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must be at most 128 characters")
      .regex(/[a-z]/, "Include at least one lowercase letter")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmNewPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must differ from current password",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type SkillFormValues = z.infer<typeof skillFormSchema>;
export type EducationFormValues = z.infer<typeof educationFormSchema>;
export type ExperienceFormValues = z.infer<typeof experienceFormSchema>;
export type SocialLinkFormValues = z.infer<typeof socialLinkFormSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;
