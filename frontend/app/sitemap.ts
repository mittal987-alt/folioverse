import type { MetadataRoute } from "next";
import { portfolioService } from "@/services/portfolio.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const portfolios = await portfolioService.getPublishedPortfolios();
  const siteUrl = new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  );

  return portfolios.map(({ username, updatedAt }) => ({
    url: new URL(`/u/${encodeURIComponent(username)}`, siteUrl).toString(),
    lastModified: new Date(updatedAt),
    changeFrequency: "weekly",
    priority: 0.7,
  }));
}
