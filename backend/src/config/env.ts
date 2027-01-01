import "dotenv/config";
import path from "node:path";
import { z } from "zod";

const optionalString = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().min(1).optional(),
);

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),
  JWT_ACCESS_EXPIRES_IN: z.string().min(1).default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1).default("7d"),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  AI_PROVIDER: z.enum(["disabled", "openai-compatible"]).default("disabled"),
  AI_API_KEY: optionalString,
  AI_BASE_URL: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().url().optional(),
  ),
  AI_MODEL: optionalString,
  AI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(90000).default(30000),
  AI_MAX_INPUT_CHARS: z.coerce.number().int().min(1000).max(60000).default(40000),
  AI_MAX_COMPLETION_TOKENS: z.coerce.number().int().min(100).max(4000).default(1600),
  RESUME_MAX_FILE_BYTES: z.coerce
    .number()
    .int()
    .min(1024 * 1024)
    .max(25 * 1024 * 1024)
    .default(10 * 1024 * 1024),
  RESUME_STORAGE_DIR: z.string().min(1).default("./private-uploads/resumes"),
  RESUME_OCR_URL: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().url().optional(),
  ),
  RESUME_OCR_API_KEY: optionalString,
  PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  ANALYTICS_HASH_SECRET: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().min(32).optional(),
  ),
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: z.enum(["true", "false"]).default("false"),
  SMTP_USER: optionalString,
  SMTP_PASSWORD: optionalString,
  SMTP_FROM: optionalString,
  MAGIC_LINK_EXPIRES_MINUTES: z.coerce.number().int().min(5).max(60).default(15),
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  GOOGLE_CALLBACK_URL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().url().optional(),
  ),
}).superRefine((config, context) => {
  if (
    config.AI_PROVIDER === "openai-compatible" &&
    (!config.AI_API_KEY || !config.AI_BASE_URL || !config.AI_MODEL)
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["AI_PROVIDER"],
      message: "AI_API_KEY, AI_BASE_URL, and AI_MODEL are required when AI is enabled",
    });
  }
  if (config.RESUME_OCR_API_KEY && !config.RESUME_OCR_URL) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["RESUME_OCR_URL"],
      message: "RESUME_OCR_URL is required when an OCR API key is configured",
    });
  }
});

const parsedEnv = envSchema.parse(process.env);
const resumeStoragePath = path.resolve(process.cwd(), parsedEnv.RESUME_STORAGE_DIR);
const publicDirectories = [
  path.resolve(process.cwd(), "public"),
  path.resolve(process.cwd(), "..", "frontend", "public"),
];

for (const publicDirectory of publicDirectories) {
  const relativePath = path.relative(publicDirectory, resumeStoragePath);
  if (
    relativePath === "" ||
    (!relativePath.startsWith(`..${path.sep}`) &&
      relativePath !== ".." &&
      !path.isAbsolute(relativePath))
  ) {
    throw new Error("RESUME_STORAGE_DIR must not be inside a public web directory");
  }
}

export const env = parsedEnv;
