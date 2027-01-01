import type { RequestHandler } from "express";
import { getAuthUserId } from "../middleware/authenticate.js";
import {
  explorePublishedPortfolios,
  getPortfolio,
  getPortfolioPreview,
  getPublishedPortfolios,
  getPublicPortfolioByUsername,
  publishPortfolio,
  unpublishPortfolio,
  updatePortfolio,
  verifyCustomDomain,
  getPortfolioByCustomDomain,
} from "../services/portfolio.service.js";
import type {
  ExplorePortfoliosQuery,
  UpdatePortfolioInput,
} from "../validators/portfolio.validator.js";

export const getPortfolioController: RequestHandler = async (request, response) => {
  response.setHeader("Cache-Control", "private, no-store");
  const userId = getAuthUserId(request);
  const portfolio = await getPortfolio(userId);

  response.status(200).json({
    success: true,
    data: { portfolio },
  });
};

export const updatePortfolioController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const input = request.body as UpdatePortfolioInput;
  const portfolio = await updatePortfolio(userId, input);

  response.status(200).json({
    success: true,
    message: "Portfolio updated successfully",
    data: { portfolio },
  });
};

export const publishPortfolioController: RequestHandler = async (request, response) => {
  const userId = getAuthUserId(request);
  const portfolio = await publishPortfolio(userId);

  response.status(200).json({
    success: true,
    message: "Portfolio published successfully",
    data: { portfolio },
  });
};

export const unpublishPortfolioController: RequestHandler = async (
  request,
  response,
) => {
  const userId = getAuthUserId(request);
  const portfolio = await unpublishPortfolio(userId);

  response.status(200).json({
    success: true,
    message: "Portfolio unpublished successfully",
    data: { portfolio },
  });
};

export const getPortfolioPreviewController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "private, no-store");
  const userId = getAuthUserId(request);
  const data = await getPortfolioPreview(userId);

  response.status(200).json({
    success: true,
    data,
  });
};

export const getPublicPortfolioController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "no-store");
  const { username } = request.params as { username: string };
  const data = await getPublicPortfolioByUsername(username);

  response.status(200).json({
    success: true,
    data,
  });
};

export const verifyCustomDomainController: RequestHandler = async (request, response) => {
  const portfolio = await verifyCustomDomain(getAuthUserId(request));
  response.status(200).json({
    success: true,
    message: "Custom domain verified successfully",
    data: { portfolio },
  });
};

export const getPortfolioByCustomDomainController: RequestHandler = async (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  const hostname = String(request.query.hostname ?? "").trim();
  if (!hostname) {
    response.status(400).json({ success: false, message: "Hostname is required", code: "HOSTNAME_REQUIRED" });
    return;
  }
  const data = await getPortfolioByCustomDomain(hostname);
  response.status(200).json({ success: true, data });
};

export const getPublishedPortfoliosController: RequestHandler = async (
  _request,
  response,
) => {
  response.setHeader("Cache-Control", "no-store");
  const portfolios = await getPublishedPortfolios();

  response.status(200).json({
    success: true,
    data: { portfolios },
  });
};

export const explorePortfoliosController: RequestHandler = async (
  request,
  response,
) => {
  response.setHeader("Cache-Control", "no-store");
  const query = request.validatedQuery as ExplorePortfoliosQuery;
  const data = await explorePublishedPortfolios(query);

  response.status(200).json({
    success: true,
    data,
  });
};
