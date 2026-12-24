import type { EntityId, ExperienceStage, ISODateString } from "./common";

export type UserRole = "learner" | "admin";

export interface UserPreferences {
  preferredWorkMode?: "remote" | "hybrid" | "onsite" | "flexible";
  preferredLocations?: string[];
  targetRoleIds?: EntityId[];
  weeklyLearningHours?: number;
  emailNotifications: boolean;
}

export interface User {
  id: EntityId;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  role: UserRole;
  headline?: string;
  currentRole?: string;
  experienceStage: ExperienceStage;
  yearsOfExperience?: number;
  education?: string;
  onboardingCompleted: boolean;
  preferences: UserPreferences;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface AuthSession {
  user: User;
  accessToken: string;
  expiresAt: ISODateString;
}
