export interface PortfolioSummary {
  id: string;
  slug: string;
  theme: string;
  isPublished: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  socialImageUrl?: string | null;
  customDomain?: string | null;
  customDomainVerified?: boolean;
  customDomainVerificationToken?: string | null;
}

export interface ProfileSummary {
  id: string;
  username: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  avatar: string | null;
  resumeUrl: string | null;
  portfolio: PortfolioSummary | null;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  profile: ProfileSummary | null;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code?: string;
  errors?: ApiErrorDetail[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  username: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
