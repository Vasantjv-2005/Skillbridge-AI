import type { EntityId, ISODateString, ProficiencyLevel } from "./common";
import type { CareerPath } from "./pathway";

export interface CareerSalaryRange {
  currency: string;
  minAnnual: number;
  maxAnnual: number;
  region?: string;
}

export interface CareerSkillRequirement {
  skillId: EntityId;
  skillName: string;
  requiredLevel: ProficiencyLevel;
  importance: "core" | "recommended" | "optional";
}

export interface Career {
  id: EntityId;
  title: string;
  slug: string;
  domain: string;
  summary: string;
  demandOutlook: "high" | "moderate" | "emerging" | "stable";
  salaryRange?: CareerSalaryRange;
  typicalExperienceYears?: {
    min: number;
    max?: number;
  };
  requiredSkills: CareerSkillRequirement[];
  relatedCareerIds: EntityId[];
}

export type { CareerPath };

export interface CareerRecommendation {
  id: EntityId;
  career: Career;
  matchScore: number; // 0 to 100
  transferableSkillCount: number;
  missingSkillCount: number;
  minimumAdditionalSkills: number;
  estimatedTransitionWeeks?: number;
  rationale: string;
  matchedSkillNames: string[];
  generatedAt: ISODateString;
}
