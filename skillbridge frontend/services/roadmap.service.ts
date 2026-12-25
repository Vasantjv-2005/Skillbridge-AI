import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { LearningProgress, LearningRoadmap } from "@/types/roadmap";
import { API_ENDPOINTS } from "./api-endpoints";

export const roadmapService = {
  list() {
    return apiClient.get<ApiResponse<LearningRoadmap[]>>(
      API_ENDPOINTS.roadmap.list
    );
  },
  generate(targetCareerId: string) {
    return apiClient.post<ApiResponse<LearningRoadmap>>(
      API_ENDPOINTS.roadmap.generate,
      { targetCareerId }
    );
  },
  getById(roadmapId: string) {
    return apiClient.get<ApiResponse<LearningRoadmap>>(
      API_ENDPOINTS.roadmap.detail(roadmapId)
    );
  },
  getProgress(roadmapId: string) {
    return apiClient.get<ApiResponse<LearningProgress>>(
      API_ENDPOINTS.roadmap.progress(roadmapId)
    );
  },
  updateProgress(
    roadmapId: string,
    payload: Partial<
      Pick<LearningProgress, "completedMilestoneIds" | "completedResourceIds" | "activeMilestoneId" | "hoursLogged">
    >
  ) {
    return apiClient.patch<ApiResponse<LearningProgress>>(
      API_ENDPOINTS.roadmap.progress(roadmapId),
      payload
    );
  },
};
