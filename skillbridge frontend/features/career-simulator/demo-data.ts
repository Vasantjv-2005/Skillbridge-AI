import { DEMO_CAREERS } from "@/features/careers/demo-data";
import { getDemoUserSkills } from "@/features/skill-gap/calculation-utils";
import type { Career } from "@/types/career";
import type { DemoSkill, ProficiencyLevel } from "@/types/common";
import type { SimulationCostBreakdown } from "./simulation-types";

/**
 * Re-export Phase 6 career demo dataset and Phase 7 user skills without duplication.
 */
export const SIMULATOR_CAREERS: Career[] = DEMO_CAREERS;

export const getDefaultSimulatorSkills = (): DemoSkill[] => getDemoUserSkills();

export const PROFICIENCY_OPTIONS: readonly ProficiencyLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
  "expert",
];

export const DEFAULT_WEEKLY_HOURS = 10;
export const MIN_WEEKLY_HOURS = 1;
export const MAX_WEEKLY_HOURS = 50;

export const SCENARIO_PRESET_HOURS: readonly number[] = [5, 10, 15];

/**
 * Editable illustrative budget defaults (not verified market prices).
 */
export const DEFAULT_COST_BREAKDOWN: SimulationCostBreakdown = {
  learningResources: 120,
  courses: 250,
  certifications: 180,
  other: 50,
};
