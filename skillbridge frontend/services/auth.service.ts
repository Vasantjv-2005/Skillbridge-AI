import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { AuthSession, User } from "@/types/user";
import { API_ENDPOINTS } from "./api-endpoints";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export const authService = {
  login(payload: LoginPayload) {
    return apiClient.post<ApiResponse<AuthSession>>(
      API_ENDPOINTS.auth.login,
      payload,
      { requiresAuth: false }
    );
  },
  register(payload: RegisterPayload) {
    return apiClient.post<ApiResponse<AuthSession>>(
      API_ENDPOINTS.auth.register,
      payload,
      { requiresAuth: false }
    );
  },
  forgotPassword(email: string) {
    return apiClient.post<ApiResponse<{ message: string }>>(
      API_ENDPOINTS.auth.forgotPassword,
      { email },
      { requiresAuth: false }
    );
  },
  getCurrentUser() {
    return apiClient.get<ApiResponse<User>>(API_ENDPOINTS.auth.me);
  },
  logout() {
    return apiClient.post<ApiResponse<null>>(API_ENDPOINTS.auth.logout);
  },
};
