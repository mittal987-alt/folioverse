import { api } from "@/services/api";

export interface ResumeExtraction {
  personal: {
    name: string | null;
    email: string | null;
    phone: string | null;
    location: string | null;
    headline: string | null;
    summary: string | null;
  };
  skills: Array<{ name: string; category: string }>;
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    startDate: string | null;
    endDate: string | null;
    description: string | null;
  }>;
  experience: Array<{
    company: string;
    position: string;
    startDate: string | null;
    endDate: string | null;
    current: boolean;
    description: string | null;
  }>;
  projects: Array<{
    title: string;
    description: string | null;
    technologies: string[];
    githubUrl: string | null;
    liveUrl: string | null;
  }>;
}

export interface ResumeRecord {
  id: string;
  originalFilename: string;
  byteSize: number;
  processingStatus: "UPLOADED" | "PARSING" | "PARSED" | "APPROVED" | "FAILED";
  extractedData: ResumeExtraction | null;
  parseError: string | null;
  parsedAt: string | null;
  approvedAt: string | null;
  createdAt: string;
}

export type ResumeSummary = Pick<
  ResumeRecord,
  | "id"
  | "originalFilename"
  | "byteSize"
  | "processingStatus"
  | "parsedAt"
  | "approvedAt"
  | "createdAt"
>;

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const resumeService = {
  async list(): Promise<ResumeSummary[]> {
    const response = await api.get<ApiResponse<{ resumes: ResumeSummary[] }>>("/resume");
    return response.data.data.resumes;
  },
  async upload(file: File): Promise<Pick<ResumeRecord, "id" | "originalFilename" | "byteSize" | "processingStatus" | "createdAt">> {
    const formData = new FormData();
    formData.append("resume", file);
    const response = await api.post<ApiResponse<{ resume: ResumeRecord }>>(
      "/resume/upload",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data.data.resume;
  },
  async parse(resumeId: string): Promise<ResumeExtraction> {
    const response = await api.post<ApiResponse<{ extraction: ResumeExtraction }>>(
      "/resume/parse",
      { resumeId, consentToAI: true },
    );
    return response.data.data.extraction;
  },
  async get(id: string): Promise<ResumeRecord> {
    const response = await api.get<ApiResponse<{ resume: ResumeRecord }>>(`/resume/${id}`);
    return response.data.data.resume;
  },
  async approve(id: string, extraction: ResumeExtraction): Promise<ResumeRecord> {
    const response = await api.post<ApiResponse<{ resume: ResumeRecord }>>(
      `/resume/${id}/approve`,
      { extraction },
    );
    return response.data.data.resume;
  },
  async applyToProfile(id: string): Promise<{
    profileUpdated: boolean;
    skillsAdded: number;
    educationAdded: number;
    experienceAdded: number;
    projectsAdded: number;
  }> {
    const response = await api.post<
      ApiResponse<{
        profileUpdated: boolean;
        skillsAdded: number;
        educationAdded: number;
        experienceAdded: number;
        projectsAdded: number;
      }>
    >(`/resume/${id}/apply`);
    return response.data.data;
  },
  async downloadPreview(id: string): Promise<Blob> {
    const response = await api.get<Blob>(`/resume/${id}/file`, {
      responseType: "blob",
    });
    return response.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/resume/${id}`);
  },
};
