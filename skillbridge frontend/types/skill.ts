import type { EntityId, ProficiencyLevel } from "./common";

export type SkillCategory =
  | "technical"
  | "analytical"
  | "domain"
  | "soft"
  | "tool"
  | "language";

export type SkillSource = "resume" | "manual" | "inferred";

export interface Skill {
  id: EntityId;
  name: string;
  slug: string;
  category: SkillCategory;
  description?: string;
  proficiency: ProficiencyLevel;
  confidenceScore?: number; // 0 to 100
  source: SkillSource;
  isTransferable?: boolean;
  yearsUsed?: number;
}

export interface ExtractedSkill {
  name: string;
  category: SkillCategory;
  confidenceScore: number; // 0 to 100
  suggestedProficiency: ProficiencyLevel;
  matchedEvidence?: string;
}
