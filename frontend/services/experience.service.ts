import { api } from "@/services/api";
import type { ApiSuccessResponse } from "@/types/auth";
import type { Experience } from "@/types/dashboard";

export interface UpsertExperiencePayload {
  company: string;
  position: string;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  current: boolean;
}

export const experienceService = {
  async list(): Promise<{ experience: Experience[]; total: number }> {
    const response = await api.get<
      ApiSuccessResponse<{ experience: Experience[]; total: number }>
    >("/experience");
    return response.data.data;
  },

  async create(payload: UpsertExperiencePayload): Promise<Experience> {
    const response = await api.post<ApiSuccessResponse<{ experience: Experience }>>(
      "/experience",
      payload,
    );
    return response.data.data.experience;
  },

  async update(
    id: string,
    payload: Partial<UpsertExperiencePayload>,
  ): Promise<Experience> {
    const response = await api.put<ApiSuccessResponse<{ experience: Experience }>>(
      `/experience/${id}`,
      payload,
    );
    return response.data.data.experience;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/experience/${id}`);
  },
};
