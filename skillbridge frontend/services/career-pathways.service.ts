import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { CareerPath, TransitionRoute } from "@/types/pathway";
import { API_ENDPOINTS } from "./api-endpoints";

export const careerPathwaysService = {
  getGraph(params?: { originCareerId?: string; targetCareerId?: string }) {
    return apiClient.get<ApiResponse<CareerPath>>(
      API_ENDPOINTS.pathways.graph,
      { params: params ? { ...params } : undefined }
    );
  },
  getRoutes(fromCareerId: string, toCareerId: string) {
    return apiClient.get<ApiResponse<TransitionRoute[]>>(
      API_ENDPOINTS.pathways.routes,
      { params: { fromCareerId, toCareerId } }
    );
  },
};
