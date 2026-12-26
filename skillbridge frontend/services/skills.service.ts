import { apiClient } from "@/lib/api-client";
import type { ApiResponse, PaginatedApiResponse } from "@/types/api";
import type { Skill, SkillProficiency } from "@/types/skill";
import { API_ENDPOINTS } from "./api-endpoints";

export const skillsService = {
  listMine(params: { page: number; page_size: number }) {
    return apiClient.get<PaginatedApiResponse<Skill>>(
      API_ENDPOINTS.skills.mine,
      { params }
    );
  },
  addMine(payload: {
    skill_name: string;
    proficiency: SkillProficiency;
    years_of_experience: number;
    source: "manual";
  }) {
    return apiClient.post<ApiResponse<Skill>>(
      API_ENDPOINTS.skills.mine,
      payload
    );
  },
  updateMine(
    skillId: string,
    payload: Partial<
      Pick<Skill, "proficiency" | "years_of_experience">
    >
  ) {
    return apiClient.patch<ApiResponse<Skill>>(
      API_ENDPOINTS.skills.mineDetail(skillId),
      payload
    );
  },
  removeMine(skillId: string) {
    return apiClient.delete<ApiResponse<{ message: string }>>(
      API_ENDPOINTS.skills.mineDetail(skillId)
    );
  },
};
