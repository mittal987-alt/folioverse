import { api } from "@/services/api";
import type { ApiSuccessResponse } from "@/types/auth";
import type { Skill } from "@/types/dashboard";

export interface UpsertSkillPayload {
  name: string;
  category: string;
  proficiency: number;
}

export const skillService = {
  async list(): Promise<{ skills: Skill[]; total: number }> {
    const response = await api.get<
      ApiSuccessResponse<{ skills: Skill[]; total: number }>
    >("/skills");
    return response.data.data;
  },

  async create(payload: UpsertSkillPayload): Promise<Skill> {
    const response = await api.post<ApiSuccessResponse<{ skill: Skill }>>(
      "/skills",
      payload,
    );
    return response.data.data.skill;
  },

  async update(id: string, payload: Partial<UpsertSkillPayload>): Promise<Skill> {
    const response = await api.put<ApiSuccessResponse<{ skill: Skill }>>(
      `/skills/${id}`,
      payload,
    );
    return response.data.data.skill;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/skills/${id}`);
  },
};
