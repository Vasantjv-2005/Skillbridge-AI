import type { EntityId, ISODateString } from "./common";

export type RoadmapResourceType =
  | "course"
  | "article"
  | "project"
  | "documentation"
  | "video";

export type MilestoneStatus = "not_started" | "in_progress" | "completed";

export interface LearningResource {
  id: EntityId;
  title: string;
  provider: string;
  type: RoadmapResourceType;
  url: string;
  estimatedHours: number;
  isFree?: boolean;
}

export interface RoadmapMilestone {
  id: EntityId;
  order: number;
  title: string;
  description: string;
  skillId: EntityId;
  skillName: string;
  estimatedWeeks: number;
  estimatedHours: number;
  status: MilestoneStatus;
  resources: LearningResource[];
}

export interface LearningRoadmap {
  id: EntityId;
  userId: EntityId;
  targetCareerId: EntityId;
  targetCareerTitle: string;
  title: string;
  summary: string;
  totalEstimatedWeeks: number;
  totalEstimatedHours: number;
  milestones: RoadmapMilestone[];
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface LearningProgress {
  roadmapId: EntityId;
  userId: EntityId;
  completionPercentage: number; // 0 to 100
  completedMilestoneIds: EntityId[];
  completedResourceIds: EntityId[];
  activeMilestoneId?: EntityId | null;
  hoursLogged: number;
  streakDays: number;
  lastActivityAt?: ISODateString | null;
}
