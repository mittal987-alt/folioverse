import { api } from "@/services/api";

export type AnalyticsRange = "7" | "30" | "90";
export type AnalyticsEventType =
  | "PORTFOLIO_VIEW"
  | "PROJECT_CLICK"
  | "RESUME_DOWNLOAD"
  | "CONTACT_CLICK"
  | "SOCIAL_LINK_CLICK"
  | "QR_VISIT";
type ReferrerSource = "direct" | "linkedin" | "github" | "search" | "other";
export type AnalyticsFilter =
  | { range: AnalyticsRange }
  | { from: string; to: string };

export interface AnalyticsOverview {
  range: { from: string; to: string };
  metrics: {
    totalViews: number;
    uniqueVisitors: number;
    dailyVisitors: number;
    monthlyVisitors: number;
    projectClicks: number;
    resumeDownloads: number;
    contactClicks: number;
    qrVisits: number;
  };
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

const getWithFilter = async <T>(path: string, filter: AnalyticsFilter): Promise<T> => {
  const response = await api.get<ApiResponse<T>>(`/analytics/${path}`, {
    params: filter,
  });
  return response.data.data;
};

const consentKey = "folioverse-analytics-consent";
const visitorKey = "folioverse-analytics-visitor";

const getReferrerSource = (): ReferrerSource => {
  if (!document.referrer) return "direct";
  let hostname: string;
  try {
    hostname = new URL(document.referrer).hostname.toLowerCase();
  } catch {
    return "other";
  }
  if (hostname === "linkedin.com" || hostname.endsWith(".linkedin.com")) return "linkedin";
  if (hostname === "github.com" || hostname.endsWith(".github.com")) return "github";
  if (
    /(^|\.)google\./.test(hostname) ||
    /(^|\.)bing\.com$/.test(hostname) ||
    /(^|\.)duckduckgo\.com$/.test(hostname) ||
    /(^|\.)search\.yahoo\.com$/.test(hostname)
  ) {
    return "search";
  }
  return "other";
};

export const trackPortfolioEvent = async (
  username: string,
  eventType: AnalyticsEventType,
  projectId?: string,
): Promise<void> => {
  if (typeof window === "undefined") {
    return;
  }
  let visitorId: string | null;
  try {
    if (window.localStorage.getItem(consentKey) !== "accepted") return;
    visitorId = window.localStorage.getItem(visitorKey);
    if (!visitorId) {
      if (!window.crypto?.randomUUID) return;
      visitorId = window.crypto.randomUUID();
      window.localStorage.setItem(visitorKey, visitorId);
    }
  } catch {
    console.warn("Portfolio analytics consent or browser ID could not be accessed.");
    return;
  }
  try {
    await api.post("/analytics/events", {
      username,
      eventType,
      visitorId,
      referrerSource: getReferrerSource(),
      ...(projectId ? { projectId } : {}),
    });
  } catch {
    console.warn("Portfolio analytics event could not be recorded.");
  }
};

export const analyticsService = {
  getOverview: (filter: AnalyticsFilter) => getWithFilter<AnalyticsOverview>("overview", filter),
  getViews: (filter: AnalyticsFilter) =>
    getWithFilter<{ views: Array<{ date: string; views: number }> }>("views", filter),
  getSources: (filter: AnalyticsFilter) =>
    getWithFilter<{ sources: Array<{ source: string; visits: number }> }>("sources", filter),
  getProjects: (filter: AnalyticsFilter) =>
    getWithFilter<{ projects: Array<{ projectId: string | null; title: string; clicks: number }> }>(
      "projects",
      filter,
    ),
  getDevices: (filter: AnalyticsFilter) =>
    getWithFilter<{ devices: Array<{ device: string; visits: number }> }>("devices", filter),
};
