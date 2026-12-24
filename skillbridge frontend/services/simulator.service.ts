import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { ProficiencyLevel } from "@/types/common";
import type { SkillGapReport } from "@/types/skill-gap";
import { API_ENDPOINTS } from "./api-endpoints";

export interface SimulationRequest {
  targetCareerId: string;
  hypotheticalSkills: {
    skillName: string;
    proficiency: ProficiencyLevel;
  }[];
}

export const simulatorService = {
  runSimulation(payload: SimulationRequest) {
    return apiClient.post<ApiResponse<SkillGapReport>>(
      API_ENDPOINTS.simulator.run,
      payload
    );
  },
};
