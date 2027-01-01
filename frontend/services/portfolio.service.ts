import { api } from "@/services/api";
import type { ApiSuccessResponse } from "@/types/auth";
import type { Portfolio } from "@/types/dashboard";
import type { PublicPortfolioData } from "@/types/portfolio";

export interface UpdatePortfolioPayload {
  slug?: string;
  theme?: string;
  isPublished?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  socialImageUrl?: string | null;
  customDomain?: string | null;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export interface PublishedPortfolioSummary {
  username: string;
  updatedAt: string;
}

export interface CustomDomainResolution {
  username: string;
}

export const portfolioService = {
  async get(): Promise<Portfolio> {
    const response = await api.get<ApiSuccessResponse<{ portfolio: Portfolio }>>(
      "/portfolio",
    );
    return response.data.data.portfolio;
  },

  async update(payload: UpdatePortfolioPayload): Promise<Portfolio> {
    const response = await api.put<ApiSuccessResponse<{ portfolio: Portfolio }>>(
      "/portfolio",
      payload,
    );
    return response.data.data.portfolio;
  },

  async publish(): Promise<Portfolio> {
    const response = await api.post<ApiSuccessResponse<{ portfolio: Portfolio }>>(
      "/portfolio/publish",
    );
    return response.data.data.portfolio;
  },

  async unpublish(): Promise<Portfolio> {
    const response = await api.post<ApiSuccessResponse<{ portfolio: Portfolio }>>(
      "/portfolio/unpublish",
    );
    return response.data.data.portfolio;
  },

  async verifyCustomDomain(): Promise<Portfolio> {
    const response = await api.post<ApiSuccessResponse<{ portfolio: Portfolio }>>(
      "/portfolio/domain/verify",
    );
    return response.data.data.portfolio;
  },

  async resolveCustomDomain(hostname: string): Promise<CustomDomainResolution | null> {
    const response = await fetch(
      `${API_BASE_URL}/portfolio/domain/resolve?hostname=${encodeURIComponent(hostname)}`,
      { cache: "no-store" },
    );
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Failed to resolve custom domain (${response.status})`);
    const json = (await response.json()) as ApiSuccessResponse<CustomDomainResolution>;
    return json.data;
  },

  async getPreview(): Promise<PublicPortfolioData> {
    const response = await api.get<ApiSuccessResponse<PublicPortfolioData>>(
      "/portfolio/preview",
    );
    return response.data.data;
  },

  async getPublicByUsername(username: string): Promise<PublicPortfolioData | null> {
    const response = await fetch(
      `${API_BASE_URL}/portfolio/${encodeURIComponent(username)}`,
      { cache: "no-store" },
    );

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch public portfolio (${response.status})`);
    }

    const json = (await response.json()) as ApiSuccessResponse<PublicPortfolioData>;
    return json.data;
  },

  async getPublishedPortfolios(): Promise<PublishedPortfolioSummary[]> {
    const response = await fetch(`${API_BASE_URL}/portfolio/published`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch published portfolios (${response.status})`);
    }

    const json = (await response.json()) as ApiSuccessResponse<{
      portfolios: PublishedPortfolioSummary[];
    }>;
    return json.data.portfolios;
  },

  async explorePublic(params: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}): Promise<{
    portfolios: Array<{
      slug: string;
      theme: string;
      updatedAt: string;
      username: string;
      name: string;
      headline: string | null;
      location: string | null;
      avatar: string | null;
      skills: Array<{ id: string; name: string }>;
      projectCount: number;
    }>;
    pagination: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  }> {
    const response = await api.get<
      ApiSuccessResponse<{
        portfolios: Array<{
          slug: string;
          theme: string;
          updatedAt: string;
          username: string;
          name: string;
          headline: string | null;
          location: string | null;
          avatar: string | null;
          skills: Array<{ id: string; name: string }>;
          projectCount: number;
        }>;
        pagination: {
          page: number;
          limit: number;
          totalItems: number;
          totalPages: number;
          hasNextPage: boolean;
          hasPrevPage: boolean;
        };
      }>
    >("/portfolio/public/explore", {
      params: {
        ...(params.page ? { page: params.page } : {}),
        ...(params.limit ? { limit: params.limit } : {}),
        ...(params.search ? { search: params.search } : {}),
      },
    });
    return response.data.data;
  },
};
