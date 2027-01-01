import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hasValidPdfSignature } from "./resume-upload.validator.js";

describe("resume PDF validation", () => {
  it("accepts a PDF MIME type with a PDF file signature", () => {
    assert.equal(
      hasValidPdfSignature("application/pdf", Buffer.from("%PDF-1.7\n")),
      true,
    );
  });

  it("rejects a spoofed MIME type and malformed PDF bytes", () => {
    assert.equal(
      hasValidPdfSignature("application/pdf", Buffer.from("not a PDF")),
      false,
    );
    assert.equal(
      hasValidPdfSignature("text/plain", Buffer.from("%PDF-1.7\n")),
      false,
    );
  });
});
