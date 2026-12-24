import type { EntityId, ISODateString, ProficiencyLevel } from "./common";

export type GapSeverity = "none" | "low" | "medium" | "critical";

export interface SkillGapItem {
  skillId: EntityId;
  skillName: string;
  category: string;
  currentLevel: ProficiencyLevel | null;
  requiredLevel: ProficiencyLevel;
  severity: GapSeverity;
  isMinimumRequired: boolean;
  estimatedLearningHours: number;
  transferableFromSkillIds?: EntityId[];
}

export interface SkillGapReport {
  id: EntityId;
  userId: EntityId;
  targetCareerId: EntityId;
  targetCareerTitle: string;
  readinessScore: number; // 0 to 100
  totalRequiredSkills: number;
  matchedSkillsCount: number;
  transferableSkillsCount: number;
  minimumAdditionalSkillsCount: number;
  estimatedTotalHours: number;
  gaps: SkillGapItem[];
  generatedAt: ISODateString;
}
