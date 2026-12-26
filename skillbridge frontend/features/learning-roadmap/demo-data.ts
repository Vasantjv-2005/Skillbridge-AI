import { DEMO_CAREERS } from "@/features/careers/demo-data";
import { getDemoUserSkills } from "@/features/skill-gap/calculation-utils";
import type { Career } from "@/types/career";
import type { DemoSkill } from "@/types/common";
import type { LearningIntensity, LearningScheduleConfig } from "./types";

/**
 * Reuse Phase 6 demo careers and Phase 7 demo user skills without duplication.
 */
export const ROADMAP_CAREERS: Career[] = DEMO_CAREERS;

export const getDefaultRoadmapUserSkills = (): DemoSkill[] =>
  getDemoUserSkills();

export const MIN_ROADMAP_WEEKLY_HOURS = 1;
export const MAX_ROADMAP_WEEKLY_HOURS = 50;
export const MIN_STUDY_DAYS_PER_WEEK = 1;
export const MAX_STUDY_DAYS_PER_WEEK = 7;

export const DEFAULT_SCHEDULE_START_DATE = "2026-12-28";

export const INTENSITY_PRESETS: Record<
  LearningIntensity,
  {
    label: string;
    description: string;
    weeklyHours: number;
    studyDaysPerWeek: number;
  }
> = {
  steady: {
    label: "Steady",
    description: "6 hrs/week across 3 study days",
    weeklyHours: 6,
    studyDaysPerWeek: 3,
  },
  balanced: {
    label: "Balanced",
    description: "10 hrs/week across 4 study days",
    weeklyHours: 10,
    studyDaysPerWeek: 4,
  },
  intensive: {
    label: "Intensive",
    description: "16 hrs/week across 5 study days",
    weeklyHours: 16,
    studyDaysPerWeek: 5,
  },
};

export const DEFAULT_SCHEDULE_CONFIG: LearningScheduleConfig = {
  weeklyHours: INTENSITY_PRESETS.balanced.weeklyHours,
  intensity: "balanced",
  startDate: DEFAULT_SCHEDULE_START_DATE,
  studyDaysPerWeek: INTENSITY_PRESETS.balanced.studyDaysPerWeek,
};
