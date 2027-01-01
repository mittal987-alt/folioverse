import { api } from "@/services/api";
import type { ApiSuccessResponse } from "@/types/auth";
import type { PaginatedProjectsData, Project } from "@/types/dashboard";

export interface ListProjectsParams {
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "updatedAt" | "title" | "featured";
  sortOrder?: "asc" | "desc";
  featured?: boolean;
  search?: string;
}

export interface UpsertProjectPayload {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  githubUrl?: string | null;
  liveUrl?: string | null;
  techStack?: string[];
  featured?: boolean;
}

export const projectService = {
  async list(params: ListProjectsParams = {}): Promise<PaginatedProjectsData> {
    const response = await api.get<ApiSuccessResponse<PaginatedProjectsData>>(
      "/projects",
      {
        params: {
          ...params,
          ...(params.featured !== undefined
            ? { featured: String(params.featured) }
            : {}),
          ...(params.search ? { search: params.search } : {}),
        },
      },
    );
    return response.data.data;
  },

  async getById(id: string): Promise<Project> {
    const response = await api.get<ApiSuccessResponse<{ project: Project }>>(
      `/projects/${id}`,
    );
    return response.data.data.project;
  },

  async create(payload: UpsertProjectPayload): Promise<Project> {
    const response = await api.post<ApiSuccessResponse<{ project: Project }>>(
      "/projects",
      payload,
    );
    return response.data.data.project;
  },

  async update(id: string, payload: Partial<UpsertProjectPayload>): Promise<Project> {
    const response = await api.put<ApiSuccessResponse<{ project: Project }>>(
      `/projects/${id}`,
      payload,
    );
    return response.data.data.project;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },
};
