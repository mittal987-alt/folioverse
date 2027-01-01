import { api } from "@/services/api";

export interface ContactMessageInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
  website?: string;
}

export type ContactMessageStatus = "NEW" | "READ" | "ARCHIVED";

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string | null;
  message: string;
  status: ContactMessageStatus;
  readAt: string | null;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface InboxResult {
  messages: ContactMessage[];
  unreadCount: number;
  nextCursor: string | null;
}

export const contactService = {
  async submit(username: string, input: ContactMessageInput): Promise<void> {
    await api.post<ApiResponse<{ accepted: boolean }>>(
      `/contact/${encodeURIComponent(username)}`,
      input,
    );
  },
  async list(
    status: ContactMessageStatus | "ALL",
    cursor?: string,
  ): Promise<InboxResult> {
    const response = await api.get<ApiResponse<InboxResult>>("/contact/inbox", {
      params: { status, ...(cursor ? { cursor } : {}) },
    });
    return response.data.data;
  },
  async updateStatus(
    id: string,
    status: ContactMessageStatus,
  ): Promise<Pick<ContactMessage, "id" | "status" | "readAt">> {
    const response = await api.patch<ApiResponse<{
      message: Pick<ContactMessage, "id" | "status" | "readAt">;
    }>>(`/contact/inbox/${encodeURIComponent(id)}`, { status });
    return response.data.data.message;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/contact/inbox/${encodeURIComponent(id)}`);
  },
};
