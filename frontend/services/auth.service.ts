import { api } from "@/services/api";
import type {
  ApiSuccessResponse,
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
} from "@/types/auth";

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthUser> {
    const response = await api.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/register",
      payload,
    );
    return response.data.data.user;
  },

  async login(payload: LoginPayload): Promise<AuthUser> {
    const response = await api.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/login",
      payload,
    );
    return response.data.data.user;
  },

  async requestMagicLink(email: string): Promise<void> {
    await api.post<ApiSuccessResponse<undefined>>("/auth/magic-link/request", { email });
  },

  async verifyMagicLink(token: string): Promise<AuthUser> {
    const response = await api.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/magic-link/verify",
      { token },
    );
    return response.data.data.user;
  },

  async logout(): Promise<void> {
    await api.post<ApiSuccessResponse<undefined>>("/auth/logout");
  },

  async refreshSession(): Promise<AuthUser> {
    const response = await api.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/refresh",
    );
    return response.data.data.user;
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await api.get<ApiSuccessResponse<{ user: AuthUser }>>("/auth/me");
    return response.data.data.user;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await api.patch<ApiSuccessResponse<undefined>>("/auth/password", payload);
  },
};
