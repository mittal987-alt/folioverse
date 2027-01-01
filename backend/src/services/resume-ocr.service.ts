import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";

const ocrResponseSchema = z.object({
  text: z.string().max(60000),
}).strict();

export const extractTextWithConfiguredOcr = async (
  buffer: Buffer,
): Promise<string | null> => {
  if (!env.RESUME_OCR_URL) return null;

  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(buffer)], { type: "application/pdf" }),
    "resume.pdf",
  );
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.AI_TIMEOUT_MS);
  try {
    const response = await fetch(env.RESUME_OCR_URL, {
      method: "POST",
      ...(env.RESUME_OCR_API_KEY
        ? { headers: { Authorization: `Bearer ${env.RESUME_OCR_API_KEY}` } }
        : {}),
      body: form,
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new AppError("Configured OCR service failed", 502, {
        code: "OCR_PROVIDER_ERROR",
      });
    }
    const responseText = await response.text();
    if (responseText.length > 120_000) {
      throw new AppError("Configured OCR response exceeded the size limit", 502, {
        code: "OCR_RESPONSE_TOO_LARGE",
      });
    }
    let responsePayload: unknown;
    try {
      responsePayload = JSON.parse(responseText);
    } catch {
      throw new AppError("Configured OCR service returned invalid data", 502, {
        code: "OCR_RESPONSE_INVALID",
      });
    }
    const payload = ocrResponseSchema.safeParse(responsePayload);
    if (!payload.success) {
      throw new AppError("Configured OCR service returned invalid data", 502, {
        code: "OCR_RESPONSE_INVALID",
      });
    }
    return payload.data.text;
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new AppError("Configured OCR service timed out", 504, {
        code: "OCR_PROVIDER_TIMEOUT",
      });
    }
    throw new AppError("Configured OCR service is unavailable", 502, {
      code: "OCR_PROVIDER_UNAVAILABLE",
    });
  } finally {
    clearTimeout(timeout);
  }
};
