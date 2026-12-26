export type {
  CurrentSkillComparisonItem,
  GeneratedLearningRoadmap,
  LearningIntensity,
  LearningScheduleConfig,
  MinimumAdditionalSkillItem,
  MinimumSkillSetSummary,
  PracticalProjectSuggestion,
  RoadmapPhase,
  RoadmapPhaseId,
  RoadmapPhaseProgress,
  RoadmapProgressSummary,
  RoadmapTask,
  RoadmapTaskStatus,
  SavedRoadmapRecord,
  WeeklyScheduleEntry,
  WeeklyScheduleTaskAllocation,
} from "./types";

export {
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_SCHEDULE_START_DATE,
  getDefaultRoadmapUserSkills,
  INTENSITY_PRESETS,
  MAX_ROADMAP_WEEKLY_HOURS,
  MAX_STUDY_DAYS_PER_WEEK,
  MIN_ROADMAP_WEEKLY_HOURS,
  MIN_STUDY_DAYS_PER_WEEK,
  ROADMAP_CAREERS,
} from "./demo-data";

export {
  analyzeMinimumAdditionalSkills,
  calculateRoadmapProgress,
  clampStudyDaysPerWeek,
  generateWeeklySchedule,
  sanitizeStartDate,
} from "./calculation-utils";

export { generateLearningRoadmap } from "./roadmap-generator";

export {
  deleteSavedRoadmapRecord,
  getRoadmapPairKey,
  getRoadmapStorageServerSnapshot,
  getRoadmapStorageSnapshot,
  loadRoadmapStorageSnapshot,
  resetPairProgressInStorage,
  ROADMAP_PROGRESS_STORAGE_KEY,
  SAVED_ROADMAPS_STORAGE_KEY,
  saveRoadmapRecord,
  setPairTaskStatusesInStorage,
  subscribeRoadmapStorage,
  updateTaskStatusInStorage,
} from "./storage-utils";
