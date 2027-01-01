import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  aiSuggestionSchema,
  resumeExtractionSchema,
} from "./ai.validator.js";

describe("structured AI output validation", () => {
  it("accepts an explicitly empty resume extraction", () => {
    const result = resumeExtractionSchema.safeParse({
      personal: {
        name: null,
        email: null,
        phone: null,
        location: null,
        headline: null,
        summary: null,
      },
      skills: [],
      education: [],
      experience: [],
      projects: [],
    });
    assert.equal(result.success, true);
  });

  it("rejects malformed personal contact data and unexpected output fields", () => {
    assert.equal(aiSuggestionSchema.safeParse({
      suggestion: "Reworded text",
      notes: [],
      fabricatedMetrics: 10,
    }).success, false);
    assert.equal(resumeExtractionSchema.safeParse({
      personal: {
        name: null,
        email: "not-an-email",
        phone: null,
        location: null,
        headline: null,
        summary: null,
      },
      skills: [],
      education: [],
      experience: [],
      projects: [],
    }).success, false);
  });
});
