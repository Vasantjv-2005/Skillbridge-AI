/**
 * Shared primitive types and utility contracts used across SkillBridge AI.
 */

export type ISODateString = string;
export type EntityId = string;

export type ProficiencyLevel =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "expert";

export type ExperienceStage =
  | "student"
  | "recent_graduate"
  | "early_career"
  | "mid_career"
  | "senior"
  | "career_switcher";

export type AsyncStatus = "idle" | "loading" | "success" | "error";

export interface AsyncState<T> {
  data: T | null;
  status: AsyncStatus;
  error: string | null;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
