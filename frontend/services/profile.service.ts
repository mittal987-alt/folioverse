import { api } from "@/services/api";
import type { ApiSuccessResponse } from "@/types/auth";
import type { ProfileCompletion, ProfileDetails } from "@/types/dashboard";

export interface UpdateProfilePayload {
  name?: string;
  username?: string;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  avatar?: string | null;
  resumeUrl?: string | null;
  publicContactEmail?: string | null;
}

export const profileService = {
  async getProfile(): Promise<ProfileDetails> {
    const response = await api.get<ApiSuccessResponse<{ profile: ProfileDetails }>>(
      "/profile",
    );
    return response.data.data.profile;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<ProfileDetails> {
    const response = await api.put<ApiSuccessResponse<{ profile: ProfileDetails }>>(
      "/profile",
      payload,
    );
    return response.data.data.profile;
  },

  async getCompletion(): Promise<ProfileCompletion> {
    const response = await api.get<ApiSuccessResponse<ProfileCompletion>>(
      "/profile/completion",
    );
    return response.data.data;
  },

  async checkUsername(
    username: string,
  ): Promise<{ username: string; available: boolean }> {
    const response = await api.get<
      ApiSuccessResponse<{ username: string; available: boolean }>
    >("/profile/check-username", {
      params: { username },
    });
    return response.data.data;
  },
};
