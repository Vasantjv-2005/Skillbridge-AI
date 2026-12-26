import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { Resume, ResumeSummary } from "@/types/resume";
import { API_ENDPOINTS } from "./api-endpoints";

export const resumeService = {
  list() {
    return apiClient.get<ApiResponse<ResumeSummary[]>>(
      API_ENDPOINTS.resumes.list
    );
  },
  getById(resumeId: string) {
    return apiClient.get<ApiResponse<Resume>>(
      API_ENDPOINTS.resumes.detail(resumeId)
    );
  },
  upload(file: File, onUploadProgress?: (percentage: number) => void) {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post<ApiResponse<Resume>>(
      API_ENDPOINTS.resumes.upload,
      formData,
      { onUploadProgress }
    );
  },
  remove(resumeId: string) {
    return apiClient.delete<ApiResponse<{ message: string }>>(
      API_ENDPOINTS.resumes.detail(resumeId)
    );
  },
};
