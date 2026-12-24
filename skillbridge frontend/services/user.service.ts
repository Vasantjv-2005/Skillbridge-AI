import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { User, UserPreferences } from "@/types/user";
import { API_ENDPOINTS } from "./api-endpoints";

export const userService = {
  getProfile() {
    return apiClient.get<ApiResponse<User>>(API_ENDPOINTS.users.profile);
  },
  updateProfile(payload: Partial<Pick<User, "fullName" | "headline" | "currentRole" | "experienceStage" | "yearsOfExperience" | "education">>) {
    return apiClient.patch<ApiResponse<User>>(
      API_ENDPOINTS.users.profile,
      payload
    );
  },
  updatePreferences(payload: Partial<UserPreferences>) {
    return apiClient.patch<ApiResponse<UserPreferences>>(
      API_ENDPOINTS.users.preferences,
      payload
    );
  },
};
