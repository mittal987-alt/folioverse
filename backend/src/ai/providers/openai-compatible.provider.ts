import { env } from "../../config/env.js";
import { AppError } from "../../utils/errors.js";
import { z } from "zod";
import type {
  AIProvider,
  StructuredGenerationResult,
} from "./provider.interface.js";

const providerResponseSchema = z.object({
  choices: z.array(z.object({
    message: z.object({ content: z.string().max(100_000) }),
  })).min(1),
  usage: z.object({
    total_tokens: z.number().int().min(0).max(2_147_483_647).optional(),
  }).optional(),
}).passthrough();

export class OpenAICompatibleProvider implements AIProvider {
  readonly id = "openai-compatible";

  async generateJson(
    systemPrompt: string,
    userContent: string,
    maxCompletionTokens: number,
  ): Promise<StructuredGenerationResult> {
    const url = new URL("chat/completions", `${env.AI_BASE_URL!.replace(/\/+$/, "")}/`);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), env.AI_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: env.AI_MODEL,
          temperature: 0.2,
          max_tokens: Math.min(maxCompletionTokens, env.AI_MAX_COMPLETION_TOKENS),
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userContent },
          ],
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new AppError("AI provider is rate limited; try again shortly", 503, {
            code: "AI_PROVIDER_RATE_LIMITED",
          });
        }
        throw new AppError("AI provider request failed", 502, {
          code: "AI_PROVIDER_ERROR",
        });
      }

      const responseText = await response.text();
      if (responseText.length > 1_000_000) {
        throw new AppError("AI provider response exceeded the size limit", 502, {
          code: "AI_RESPONSE_TOO_LARGE",
        });
      }

      let payload: unknown;
      try {
        payload = JSON.parse(responseText);
      } catch {
        throw new AppError("AI provider returned invalid JSON", 502, {
          code: "AI_RESPONSE_INVALID",
        });
      }
      if (!payload || typeof payload !== "object") {
        throw new AppError("AI provider returned an invalid response", 502, {
          code: "AI_RESPONSE_INVALID",
        });
      }

      const candidate = providerResponseSchema.safeParse(payload);
      if (!candidate.success) {
        throw new AppError("AI provider returned no structured content", 502, {
          code: "AI_RESPONSE_INVALID",
        });
      }

      return {
        content: candidate.data.choices[0]!.message.content,
        provider: this.id,
        totalTokens: candidate.data.usage?.total_tokens ?? null,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (error instanceof Error && error.name === "AbortError") {
        throw new AppError("AI provider request timed out", 504, {
          code: "AI_PROVIDER_TIMEOUT",
        });
      }
      throw new AppError("AI provider is unavailable", 502, {
        code: "AI_PROVIDER_UNAVAILABLE",
      });
    } finally {
      clearTimeout(timeout);
    }
  }
}
