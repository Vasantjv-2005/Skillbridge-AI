import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { Resume } from "@/types/resume";
import { API_ENDPOINTS } from "./api-endpoints";

export const resumeService = {
  list() {
    return apiClient.get<ApiResponse<Resume[]>>(API_ENDPOINTS.resumes.list);
  },
  getById(resumeId: string) {
    return apiClient.get<ApiResponse<Resume>>(
      API_ENDPOINTS.resumes.detail(resumeId)
    );
  },
  upload(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post<ApiResponse<Resume>>(
      API_ENDPOINTS.resumes.upload,
      formData
    );
  },
  triggerParse(resumeId: string) {
    return apiClient.post<ApiResponse<Resume>>(
      API_ENDPOINTS.resumes.parse(resumeId)
    );
  },
  remove(resumeId: string) {
    return apiClient.delete<ApiResponse<null>>(
      API_ENDPOINTS.resumes.detail(resumeId)
    );
  },
};
