import type { Career } from "@/types/career";
import type { ProficiencyLevel } from "@/types/common";
import type {
  SkillPriority,
  TransferableSkill,
} from "@/features/skill-gap/analysis-types";

export type LearningIntensity = "steady" | "balanced" | "intensive";

export type RoadmapTaskStatus = "not_started" | "in_progress" | "completed";

export type RoadmapPhaseId =
  | "foundation"
  | "core_technical"
  | "advanced"
  | "practical_projects"
  | "career_readiness";

export interface CurrentSkillComparisonItem {
  skillName: string;
  category: string;
  currentProficiency: ProficiencyLevel | null;
  requiredProficiency: ProficiencyLevel;
  importance: "core" | "recommended" | "optional";
  isSufficient: boolean;
  requiresImprovement: boolean;
  isMissing: boolean;
  estimatedHours: number;
}

export interface MinimumAdditionalSkillItem {
  skillName: string;
  category: string;
  currentProficiency: ProficiencyLevel | null;
  requiredProficiency: ProficiencyLevel;
  importance: "core" | "recommended" | "optional";
  priority: SkillPriority;
  status: "needs_improvement" | "missing";
  gapSteps: number;
  estimatedHours: number;
  priorityReason: string;
}

export interface MinimumSkillSetSummary {
  totalRequiredSkills: number;
  skillsSatisfied: number;
  skillsRequiringImprovement: number;
  missingSkills: number;
  minimumAdditionalCount: number;
  criticalSkillsRemaining: number;
  overallSkillCoverage: number;
  directSatisfactionRate: number;
  calculationExplanation: string;
}

export interface RoadmapTask {
  id: string;
  phaseId: RoadmapPhaseId;
  phaseNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  associatedSkill: string;
  priority: SkillPriority;
  estimatedHours: number;
  description: string;
  requiredProficiency: ProficiencyLevel;
  defaultStatus: RoadmapTaskStatus;
}

export interface RoadmapPhase {
  id: RoadmapPhaseId;
  phaseNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
  tasks: RoadmapTask[];
  totalHours: number;
}

export interface LearningScheduleConfig {
  weeklyHours: number;
  intensity: LearningIntensity;
  startDate: string;
  studyDaysPerWeek: number;
}

export interface WeeklyScheduleTaskAllocation {
  taskId: string;
  title: string;
  skill: string;
  allocatedHours: number;
  priority: SkillPriority;
  isContinuation: boolean;
}

export interface WeeklyScheduleEntry {
  weekNumber: number;
  weekLabel: string;
  tasks: WeeklyScheduleTaskAllocation[];
  estimatedHours: number;
  hoursPerStudyDay: number;
  skillsCovered: string[];
  milestones: string[];
}

export interface PracticalProjectSuggestion {
  id: string;
  title: string;
  skillsPracticed: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  expectedOutcome: string;
  estimatedHours: number;
}

export interface RoadmapPhaseProgress {
  phaseId: RoadmapPhaseId;
  phaseNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  completedTasks: number;
  totalTasks: number;
  percentage: number;
}

export interface RoadmapProgressSummary {
  totalTasks: number;
  notStartedCount: number;
  inProgressCount: number;
  completedCount: number;
  overallProgressPercentage: number;
  completedPhasesCount: number;
  totalPhasesCount: number;
  phaseProgress: RoadmapPhaseProgress[];
  nextRecommendedTask: RoadmapTask | null;
}

export interface GeneratedLearningRoadmap {
  id: string;
  fromCareer: Career;
  toCareer: Career;
  currentSkillComparisons: CurrentSkillComparisonItem[];
  minimumAdditionalSkills: MinimumAdditionalSkillItem[];
  groupedAdditionalSkills: {
    critical: MinimumAdditionalSkillItem[];
    important: MinimumAdditionalSkillItem[];
    additional: MinimumAdditionalSkillItem[];
  };
  transferableSkills: TransferableSkill[];
  summary: MinimumSkillSetSummary;
  phases: RoadmapPhase[];
  allTasks: RoadmapTask[];
  projects: PracticalProjectSuggestion[];
  totalEstimatedHours: number;
}

export interface SavedRoadmapRecord {
  id: string;
  name: string;
  savedAt: string;
  fromCareerId: string;
  fromCareerTitle: string;
  toCareerId: string;
  toCareerTitle: string;
  scheduleConfig: LearningScheduleConfig;
  taskStatuses: Record<string, RoadmapTaskStatus>;
  minimumAdditionalCount: number;
  criticalRemainingCount: number;
  totalEstimatedHours: number;
  overallProgressPercentage: number;
}
