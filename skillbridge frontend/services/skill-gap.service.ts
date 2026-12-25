import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { SkillGapReport } from "@/types/skill-gap";
import { API_ENDPOINTS } from "./api-endpoints";

export const skillGapService = {
  analyze(targetCareerId: string) {
    return apiClient.post<ApiResponse<SkillGapReport>>(
      API_ENDPOINTS.skillGap.analyze,
      { targetCareerId }
    );
  },
  getByCareer(careerId: string) {
    return apiClient.get<ApiResponse<SkillGapReport>>(
      API_ENDPOINTS.skillGap.byCareer(careerId)
    );
  },
  getReport(reportId: string) {
    return apiClient.get<ApiResponse<SkillGapReport>>(
      API_ENDPOINTS.skillGap.report(reportId)
    );
  },
};
