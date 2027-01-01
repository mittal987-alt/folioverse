export const hasValidPdfSignature = (
  mimeType: string,
  buffer: Uint8Array,
): boolean =>
  mimeType === "application/pdf" &&
  Buffer.from(buffer).subarray(0, 5).toString("ascii") === "%PDF-";
