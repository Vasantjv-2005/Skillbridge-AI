import type { EntityId } from "./common";

export type TransitionDifficulty = "easy" | "moderate" | "challenging";

export interface CareerPathNode {
  id: EntityId;
  careerId: EntityId;
  title: string;
  domain: string;
  readinessScore: number; // 0 to 100
  isCurrent?: boolean;
  isTarget?: boolean;
  position?: { x: number; y: number };
}

export interface TransitionRoute {
  id: EntityId;
  fromCareerId: EntityId;
  toCareerId: EntityId;
  difficulty: TransitionDifficulty;
  matchOverlapPercentage: number; // 0 to 100
  additionalSkillsRequired: number;
  keyBridgeSkillNames: string[];
  estimatedTransitionMonths: number;
}

export interface CareerPathSummary {
  estimatedComplexity: " straightforward" | " moderate" | " significant";
  totalSteps: number;
  intermediateRoles: number;
  currentMatchingSkills: number;
  missingSkillsCount: number;
  totalTransitionMonths: number;
}

export interface CareerPath {
  id: EntityId;
  userId: EntityId;
  originCareerId?: EntityId;
  targetCareerId?: EntityId;
  nodes: CareerPathNode[];
  routes: TransitionRoute[];
  summary: CareerPathSummary;
}
