import { api } from "@/services/api";
import type { ApiSuccessResponse } from "@/types/auth";
import type { SocialLink } from "@/types/dashboard";

export interface UpsertSocialLinkPayload {
  platform: string;
  url: string;
}

export const socialLinkService = {
  async list(): Promise<{ socialLinks: SocialLink[]; total: number }> {
    const response = await api.get<
      ApiSuccessResponse<{ socialLinks: SocialLink[]; total: number }>
    >("/social-links");
    return response.data.data;
  },

  async create(payload: UpsertSocialLinkPayload): Promise<SocialLink> {
    const response = await api.post<ApiSuccessResponse<{ socialLink: SocialLink }>>(
      "/social-links",
      payload,
    );
    return response.data.data.socialLink;
  },

  async update(
    id: string,
    payload: Partial<UpsertSocialLinkPayload>,
  ): Promise<SocialLink> {
    const response = await api.put<ApiSuccessResponse<{ socialLink: SocialLink }>>(
      `/social-links/${id}`,
      payload,
    );
    return response.data.data.socialLink;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/social-links/${id}`);
  },
};
