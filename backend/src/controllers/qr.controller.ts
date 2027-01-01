import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import { generatePortfolioQR, getPortfolioQR } from "../services/qr.service.js";
import type { QRSettingsInput } from "../validators/analytics.validator.js";

export const getPortfolioQRController: RequestHandler = async (request, response) => {
  const portfolio = await getPortfolioQR(getAuthUserId(request));
  response.setHeader("Cache-Control", "private, no-store");
  response.status(200).json({ success: true, data: { portfolio } });
};

export const generatePortfolioQRController: RequestHandler = async (
  request,
  response,
) => {
  const qr = await generatePortfolioQR(
    getAuthUserId(request),
    request.body as QRSettingsInput,
  );
  response.setHeader("Cache-Control", "private, no-store");
  response.status(200).json({ success: true, data: { qr } });
};
