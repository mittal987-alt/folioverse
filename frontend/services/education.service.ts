import { api } from "@/services/api";
import type { ApiSuccessResponse } from "@/types/auth";
import type { Education } from "@/types/dashboard";

export interface UpsertEducationPayload {
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
}

export const educationService = {
  async list(): Promise<{ education: Education[]; total: number }> {
    const response = await api.get<
      ApiSuccessResponse<{ education: Education[]; total: number }>
    >("/education");
    return response.data.data;
  },

  async create(payload: UpsertEducationPayload): Promise<Education> {
    const response = await api.post<ApiSuccessResponse<{ education: Education }>>(
      "/education",
      payload,
    );
    return response.data.data.education;
  },

  async update(
    id: string,
    payload: Partial<UpsertEducationPayload>,
  ): Promise<Education> {
    const response = await api.put<ApiSuccessResponse<{ education: Education }>>(
      `/education/${id}`,
      payload,
    );
    return response.data.data.education;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/education/${id}`);
  },
};
