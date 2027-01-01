import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  analyticsEventSchema,
  analyticsRangeSchema,
  qrSettingsSchema,
} from "./analytics.validator.js";

describe("analytics request validation", () => {
  it("requires a project identifier for project-click events", () => {
    const result = analyticsEventSchema.safeParse({
      username: "folio_user",
      eventType: "PROJECT_CLICK",
      visitorId: "123e4567-e89b-12d3-a456-426614174000",
    });
    assert.equal(result.success, false);
  });

  it("rejects malformed or oversized custom date ranges", () => {
    assert.equal(analyticsRangeSchema.safeParse({ from: "2025-02-30", to: "2025-03-01" }).success, false);
    assert.equal(analyticsRangeSchema.safeParse({ from: "2025-01-01", to: "2025-04-02" }).success, false);
  });

  it("accepts supported QR sizes and rejects out-of-range values", () => {
    const base = { foregroundColor: "#111827", backgroundColor: "#FFFFFF" };
    assert.equal(qrSettingsSchema.safeParse({ ...base, size: 1024 }).success, true);
    assert.equal(qrSettingsSchema.safeParse({ ...base, size: 1025 }).success, false);
  });
});
