import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { Career, CareerRecommendation } from "@/types/career";
import type { PaginatedResponse, PaginationParams } from "@/types/common";
import { API_ENDPOINTS } from "./api-endpoints";

export const careersService = {
  list(params?: PaginationParams & { domain?: string }) {
    return apiClient.get<ApiResponse<PaginatedResponse<Career>>>(
      API_ENDPOINTS.careers.list,
      { params: params ? { ...params } : undefined }
    );
  },
  getById(careerId: string) {
    return apiClient.get<ApiResponse<Career>>(
      API_ENDPOINTS.careers.detail(careerId)
    );
  },
  getRecommendations() {
    return apiClient.get<ApiResponse<CareerRecommendation[]>>(
      API_ENDPOINTS.careers.recommendations
    );
  },
};
