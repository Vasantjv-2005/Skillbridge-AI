import type { EntityId, ProficiencyLevel } from "./common";

export type SkillProficiency = ProficiencyLevel;

export type SkillCategory =
  | "technical"
  | "other"
  | "domain"
  | "soft"
  | "tool"
  | "language";

export type SkillSource = "resume" | "manual" | "assessment" | "import";

export interface Skill {
  id: EntityId;
  user_id: EntityId;
  skill_id: EntityId;
  skill_name: string | null;
  normalized_name: string | null;
  category: SkillCategory | null;
  proficiency: ProficiencyLevel;
  years_of_experience: number;
  confidence: number;
  is_verified: boolean;
  source: SkillSource;
  created_at: string | null;
  updated_at: string | null;
}

export type UserSkill = Skill;

export interface ExtractedSkill {
  raw_text: string;
  normalized_name: string;
  canonical_name: string | null;
  skill_id: EntityId | null;
  category: SkillCategory;
  confidence: number;
  matched_method: string;
  persisted: boolean;
}
