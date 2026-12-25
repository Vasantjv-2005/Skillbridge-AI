import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { PaginationParams, PaginatedResponse } from "@/types/common";
import type { Skill } from "@/types/skill";
import { API_ENDPOINTS } from "./api-endpoints";

export const skillsService = {
  list(params?: PaginationParams) {
    return apiClient.get<ApiResponse<PaginatedResponse<Skill>>>(
      API_ENDPOINTS.skills.list,
      { params: params ? { ...params } : undefined }
    );
  },
  getById(skillId: string) {
    return apiClient.get<ApiResponse<Skill>>(
      API_ENDPOINTS.skills.detail(skillId)
    );
  },
  add(payload: Pick<Skill, "name" | "category" | "proficiency" | "yearsUsed">) {
    return apiClient.post<ApiResponse<Skill>>(
      API_ENDPOINTS.skills.list,
      payload
    );
  },
  update(skillId: string, payload: Partial<Pick<Skill, "proficiency" | "yearsUsed">>) {
    return apiClient.patch<ApiResponse<Skill>>(
      API_ENDPOINTS.skills.detail(skillId),
      payload
    );
  },
  remove(skillId: string) {
    return apiClient.delete<ApiResponse<null>>(
      API_ENDPOINTS.skills.detail(skillId)
    );
  },
};
