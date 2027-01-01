import { api } from "@/services/api";

export interface QRSettings {
  foregroundColor: string;
  backgroundColor: string;
  size: number;
}

export interface PortfolioQRCode {
  username: string;
  url: string;
  svg: string;
  pngDataUrl: string;
  size: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const qrService = {
  async getPortfolio(): Promise<{ username: string; url: string }> {
    const response = await api.get<ApiResponse<{ portfolio: { username: string; url: string } }>>(
      "/portfolio/qr",
    );
    return response.data.data.portfolio;
  },
  async generate(settings: QRSettings): Promise<PortfolioQRCode> {
    const response = await api.post<ApiResponse<{ qr: PortfolioQRCode }>>(
      "/portfolio/qr",
      settings,
    );
    return response.data.data.qr;
  },
};
