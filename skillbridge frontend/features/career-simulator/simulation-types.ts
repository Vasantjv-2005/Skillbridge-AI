import type { Career } from "@/types/career";
import type { DemoSkill, ProficiencyLevel } from "@/types/common";
import type { CareerPathSummary, TransitionDifficulty } from "@/types/pathway";
import type { TransferableSkill } from "@/features/skill-gap/analysis-types";

export interface SimulationCostBreakdown {
  learningResources: number;
  courses: number;
  certifications: number;
  other: number;
}

export type SkillAssessmentStatus =
  | "matching"
  | "needs_improvement"
  | "missing";

export interface SkillAssessmentItem {
  skillName: string;
  category: string;
  userProficiency: ProficiencyLevel | null;
  requiredProficiency: ProficiencyLevel;
  importance: "core" | "recommended" | "optional";
  status: SkillAssessmentStatus;
  gapSteps: number;
  estimatedHours: number;
  transferability: "strong" | "moderate" | "foundational" | "none";
  explanation: string;
}

export interface ReadinessRuleWeight {
  importance: "core" | "recommended" | "optional";
  weight: number;
}

export interface ReadinessScoreBreakdown {
  overallScore: number;
  earnedPoints: number;
  maxPoints: number;
  formulaExplanation: string;
  ruleWeights: ReadinessRuleWeight[];
}

export interface LearningMilestone {
  id: string;
  phase: number;
  title: string;
  description: string;
  targetSkills: string[];
  estimatedHours: number;
  startWeek: number;
  endWeek: number;
}

export interface SimulationScenario {
  id: string;
  label: string;
  weeklyHours: number;
  totalLearningHours: number;
  estimatedWeeks: number;
  estimatedMonths: number;
  readinessScore: number;
  totalBudget: number;
  isPreset?: boolean;
}

export interface CareerSimulationInput {
  fromCareer: Career;
  toCareer: Career;
  userSkills: DemoSkill[];
  weeklyHours: number;
  costBreakdown: SimulationCostBreakdown;
}

export interface CareerSimulationResult {
  id: string;
  fromCareer: Career;
  toCareer: Career;
  readiness: ReadinessScoreBreakdown;
  difficulty: TransitionDifficulty;
  skillAssessments: SkillAssessmentItem[];
  matchingSkills: SkillAssessmentItem[];
  skillsRequiringImprovement: SkillAssessmentItem[];
  missingSkills: SkillAssessmentItem[];
  transferableSkills: TransferableSkill[];
  totalLearningHours: number;
  weeklyHours: number;
  estimatedWeeks: number;
  estimatedMonths: number;
  milestones: LearningMilestone[];
  costBreakdown: SimulationCostBreakdown;
  totalBudget: number;
  recommendedPriorities: string[];
  transitionConsiderations: string[];
  pathwaySummary: CareerPathSummary;
  generatedAt: string;
}

export interface SavedSimulationRecord {
  id: string;
  name: string;
  savedAt: string;
  fromCareerId: string;
  fromCareerTitle: string;
  toCareerId: string;
  toCareerTitle: string;
  weeklyHours: number;
  costBreakdown: SimulationCostBreakdown;
  skills: DemoSkill[];
  readinessScore: number;
  difficulty: TransitionDifficulty;
  totalLearningHours: number;
  estimatedWeeks: number;
  estimatedMonths: number;
  totalBudget: number;
}
