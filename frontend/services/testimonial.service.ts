import { api } from "@/services/api";

export type TestimonialStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Testimonial {
  id: string;
  authorName: string;
  authorRole: string | null;
  authorCompany: string | null;
  message: string;
  avatarUrl: string | null;
  status: TestimonialStatus;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialCreateInput {
  authorName: string;
  authorRole?: string;
  authorCompany?: string;
  message: string;
  avatarUrl?: string;
  featured?: boolean;
}

export interface TestimonialUpdateInput {
  authorName?: string;
  authorRole?: string | null;
  authorCompany?: string | null;
  message?: string;
  avatarUrl?: string | null;
  status?: TestimonialStatus;
  featured?: boolean;
  sortOrder?: number;
}

export interface PublicTestimonialInput {
  authorName: string;
  authorRole?: string;
  authorCompany?: string;
  message: string;
  avatarUrl?: string;
  website?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const testimonialService = {
  async submit(username: string, input: PublicTestimonialInput): Promise<void> {
    await api.post<ApiResponse<{ accepted: boolean }>>(
      `/testimonials/${encodeURIComponent(username)}`,
      input,
    );
  },
  async list(): Promise<Testimonial[]> {
    const response = await api.get<ApiResponse<{ testimonials: Testimonial[] }>>("/testimonials");
    return response.data.data.testimonials;
  },
  async create(input: TestimonialCreateInput): Promise<Testimonial> {
    const response = await api.post<ApiResponse<{ testimonial: Testimonial }>>("/testimonials", input);
    return response.data.data.testimonial;
  },
  async update(id: string, input: TestimonialUpdateInput): Promise<Testimonial> {
    const response = await api.patch<ApiResponse<{ testimonial: Testimonial }>>(
      `/testimonials/${encodeURIComponent(id)}`,
      input,
    );
    return response.data.data.testimonial;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/testimonials/${encodeURIComponent(id)}`);
  },
};
