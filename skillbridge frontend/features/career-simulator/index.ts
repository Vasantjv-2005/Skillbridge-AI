export type {
  CareerSimulationInput,
  CareerSimulationResult,
  LearningMilestone,
  ReadinessRuleWeight,
  ReadinessScoreBreakdown,
  SavedSimulationRecord,
  SkillAssessmentItem,
  SkillAssessmentStatus,
  SimulationCostBreakdown,
  SimulationScenario,
} from "./simulation-types";

export {
  DEFAULT_COST_BREAKDOWN,
  DEFAULT_WEEKLY_HOURS,
  getDefaultSimulatorSkills,
  MAX_WEEKLY_HOURS,
  MIN_WEEKLY_HOURS,
  PROFICIENCY_OPTIONS,
  SCENARIO_PRESET_HOURS,
  SIMULATOR_CAREERS,
} from "./demo-data";

export {
  buildComparisonScenario,
  calculateTimelineMetrics,
  calculateTotalBudget,
  clampWeeklyHours,
  classifyTransitionDifficulty,
  evaluateSkillReadiness,
  IMPORTANCE_WEIGHT_MAP,
  PROFICIENCY_SCORE_MAP,
  READINESS_RULE_WEIGHTS,
  runCareerTransitionSimulation,
  sanitizeCostAmount,
  sanitizeCostBreakdown,
} from "./calculation-utils";

export {
  addSavedSimulation,
  getSavedSimulationsServerSnapshot,
  getSavedSimulationsSnapshot,
  loadSavedSimulations,
  persistSavedSimulations,
  removeSavedSimulation,
  SAVED_SIMULATIONS_STORAGE_KEY,
  subscribeSavedSimulations,
} from "./storage-utils";
