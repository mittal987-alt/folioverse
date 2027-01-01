import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/errors.js";
import type { ZodType } from "zod";
import { OpenAICompatibleProvider } from "../providers/openai-compatible.provider.js";
import type { AIProvider } from "../providers/provider.interface.js";

const getProvider = (): AIProvider => {
  if (env.AI_PROVIDER === "disabled") {
    throw new AppError("AI features are not configured", 503, {
      code: "AI_NOT_CONFIGURED",
    });
  }
  return new OpenAICompatibleProvider();
};

export const generateValidatedJson = async <T>(
  userId: string,
  feature: string,
  systemPrompt: string,
  userContent: string,
  schema: ZodType<T>,
  maxCompletionTokens = 1000,
): Promise<T> => {
  if (userContent.length > env.AI_MAX_INPUT_CHARS) {
    throw new AppError("AI input exceeded the configured limit", 413, {
      code: "AI_INPUT_TOO_LARGE",
    });
  }

  const provider = getProvider();
  const generated = await provider.generateJson(
    systemPrompt,
    userContent,
    maxCompletionTokens,
  );
  let decoded: unknown;
  try {
    decoded = JSON.parse(generated.content);
  } catch {
    throw new AppError("AI provider returned malformed structured content", 502, {
      code: "AI_OUTPUT_INVALID",
    });
  }

  const parsed = schema.safeParse(decoded);
  if (!parsed.success) {
    throw new AppError("AI provider returned data in an unexpected format", 502, {
      code: "AI_OUTPUT_INVALID",
    });
  }

  await prisma.aIUsage.create({
    data: {
      userId,
      feature,
      provider: generated.provider,
      tokenUsage: generated.totalTokens,
    },
    select: { id: true },
  });
  return parsed.data;
};
