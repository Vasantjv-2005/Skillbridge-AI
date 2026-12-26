import type {
  LearningIntensity,
  LearningScheduleConfig,
  RoadmapTaskStatus,
  SavedRoadmapRecord,
} from "./types";

export const SAVED_ROADMAPS_STORAGE_KEY = "skillbridge_saved_roadmaps_v1";
export const ROADMAP_PROGRESS_STORAGE_KEY =
  "skillbridge_learning_roadmap_progress_v1";

const VALID_STATUSES = new Set<RoadmapTaskStatus>([
  "not_started",
  "in_progress",
  "completed",
]);

const VALID_INTENSITIES = new Set<LearningIntensity>([
  "steady",
  "balanced",
  "intensive",
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidScheduleConfig(value: unknown): value is LearningScheduleConfig {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.weeklyHours === "number" &&
    Number.isFinite(value.weeklyHours) &&
    value.weeklyHours >= 1 &&
    value.weeklyHours <= 50 &&
    typeof value.intensity === "string" &&
    VALID_INTENSITIES.has(value.intensity as LearningIntensity) &&
    typeof value.startDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.startDate) &&
    typeof value.studyDaysPerWeek === "number" &&
    Number.isFinite(value.studyDaysPerWeek) &&
    value.studyDaysPerWeek >= 1 &&
    value.studyDaysPerWeek <= 7
  );
}

function isValidTaskStatusRecord(
  value: unknown
): value is Record<string, RoadmapTaskStatus> {
  if (!isPlainObject(value)) return false;
  return Object.entries(value).every(
    ([k, v]) =>
      typeof k === "string" &&
      k.length > 0 &&
      typeof v === "string" &&
      VALID_STATUSES.has(v as RoadmapTaskStatus)
  );
}

function isValidSavedRoadmapRecord(
  value: unknown
): value is SavedRoadmapRecord {
  if (!isPlainObject(value)) return false;

  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.name === "string" &&
    value.name.length > 0 &&
    typeof value.savedAt === "string" &&
    typeof value.fromCareerId === "string" &&
    typeof value.fromCareerTitle === "string" &&
    typeof value.toCareerId === "string" &&
    typeof value.toCareerTitle === "string" &&
    isValidScheduleConfig(value.scheduleConfig) &&
    isValidTaskStatusRecord(value.taskStatuses) &&
    typeof value.minimumAdditionalCount === "number" &&
    Number.isFinite(value.minimumAdditionalCount) &&
    typeof value.criticalRemainingCount === "number" &&
    Number.isFinite(value.criticalRemainingCount) &&
    typeof value.totalEstimatedHours === "number" &&
    Number.isFinite(value.totalEstimatedHours) &&
    typeof value.overallProgressPercentage === "number" &&
    Number.isFinite(value.overallProgressPercentage)
  );
}

export interface RoadmapStorageSnapshot {
  savedRoadmaps: SavedRoadmapRecord[];
  progressByPair: Record<string, Record<string, RoadmapTaskStatus>>;
  corruptedRecovered: boolean;
}

const EMPTY_SNAPSHOT: RoadmapStorageSnapshot = {
  savedRoadmaps: [],
  progressByPair: {},
  corruptedRecovered: false,
};

let cachedSnapshot: RoadmapStorageSnapshot | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  cachedSnapshot = null;
  listeners.forEach((listener) => listener());
}

export function getRoadmapPairKey(
  fromCareerId: string,
  toCareerId: string
): string {
  return `${fromCareerId}__${toCareerId}`;
}

export function loadRoadmapStorageSnapshot(): RoadmapStorageSnapshot {
  if (typeof window === "undefined") {
    return EMPTY_SNAPSHOT;
  }

  let corruptedRecovered = false;
  let savedRoadmaps: SavedRoadmapRecord[] = [];
  let progressByPair: Record<string, Record<string, RoadmapTaskStatus>> = {};

  // 1. Read saved roadmaps
  try {
    const rawSaved = window.localStorage.getItem(SAVED_ROADMAPS_STORAGE_KEY);
    if (rawSaved) {
      const parsed: unknown = JSON.parse(rawSaved);
      if (Array.isArray(parsed)) {
        savedRoadmaps = parsed.filter(isValidSavedRoadmapRecord);
        if (savedRoadmaps.length !== parsed.length) {
          corruptedRecovered = true;
          window.localStorage.setItem(
            SAVED_ROADMAPS_STORAGE_KEY,
            JSON.stringify(savedRoadmaps)
          );
        }
      } else {
        corruptedRecovered = true;
        window.localStorage.removeItem(SAVED_ROADMAPS_STORAGE_KEY);
      }
    }
  } catch {
    corruptedRecovered = true;
    try {
      window.localStorage.removeItem(SAVED_ROADMAPS_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }

  // 2. Read tracked task progress map
  try {
    const rawProgress = window.localStorage.getItem(
      ROADMAP_PROGRESS_STORAGE_KEY
    );
    if (rawProgress) {
      const parsed: unknown = JSON.parse(rawProgress);
      if (isPlainObject(parsed)) {
        const cleaned: Record<string, Record<string, RoadmapTaskStatus>> = {};
        Object.entries(parsed).forEach(([pairKey, statusMap]) => {
          if (isValidTaskStatusRecord(statusMap)) {
            cleaned[pairKey] = statusMap;
          } else {
            corruptedRecovered = true;
          }
        });
        progressByPair = cleaned;
        if (corruptedRecovered) {
          window.localStorage.setItem(
            ROADMAP_PROGRESS_STORAGE_KEY,
            JSON.stringify(progressByPair)
          );
        }
      } else {
        corruptedRecovered = true;
        window.localStorage.removeItem(ROADMAP_PROGRESS_STORAGE_KEY);
      }
    }
  } catch {
    corruptedRecovered = true;
    try {
      window.localStorage.removeItem(ROADMAP_PROGRESS_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }

  return {
    savedRoadmaps,
    progressByPair,
    corruptedRecovered,
  };
}

export function subscribeRoadmapStorage(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === SAVED_ROADMAPS_STORAGE_KEY ||
        event.key === ROADMAP_PROGRESS_STORAGE_KEY
      ) {
        cachedSnapshot = null;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    listeners.delete(listener);
  };
}

export function getRoadmapStorageSnapshot(): RoadmapStorageSnapshot {
  if (!cachedSnapshot) {
    cachedSnapshot = loadRoadmapStorageSnapshot();
  }
  return cachedSnapshot;
}

export function getRoadmapStorageServerSnapshot(): RoadmapStorageSnapshot {
  return EMPTY_SNAPSHOT;
}

export function updateTaskStatusInStorage(
  pairKey: string,
  taskId: string,
  status: RoadmapTaskStatus
): void {
  if (typeof window === "undefined") return;
  const snapshot = loadRoadmapStorageSnapshot();
  const nextPairMap: Record<string, RoadmapTaskStatus> = {
    ...(snapshot.progressByPair[pairKey] ?? {}),
    [taskId]: status,
  };
  const nextProgressByPair = {
    ...snapshot.progressByPair,
    [pairKey]: nextPairMap,
  };

  try {
    window.localStorage.setItem(
      ROADMAP_PROGRESS_STORAGE_KEY,
      JSON.stringify(nextProgressByPair)
    );
    notifyListeners();
  } catch {
    // Ignore storage quota errors
  }
}

export function setPairTaskStatusesInStorage(
  pairKey: string,
  taskStatuses: Record<string, RoadmapTaskStatus>
): void {
  if (typeof window === "undefined") return;
  const snapshot = loadRoadmapStorageSnapshot();
  const nextProgressByPair = {
    ...snapshot.progressByPair,
    [pairKey]: { ...taskStatuses },
  };

  try {
    window.localStorage.setItem(
      ROADMAP_PROGRESS_STORAGE_KEY,
      JSON.stringify(nextProgressByPair)
    );
    notifyListeners();
  } catch {
    // Ignore storage quota errors
  }
}

export function resetPairProgressInStorage(pairKey: string): void {
  if (typeof window === "undefined") return;
  const snapshot = loadRoadmapStorageSnapshot();
  const rest = { ...snapshot.progressByPair };
  delete rest[pairKey];

  try {
    window.localStorage.setItem(
      ROADMAP_PROGRESS_STORAGE_KEY,
      JSON.stringify(rest)
    );
    notifyListeners();
  } catch {
    // Ignore storage errors
  }
}

export interface SaveRoadmapResult {
  saved: boolean;
  duplicateFound: boolean;
  updatedExisting: boolean;
  reason?: string;
}

/**
 * Saves a roadmap locally while preventing duplicate saved entries for the same
 * career pair + name or career pair + identical schedule settings.
 */
export function saveRoadmapRecord(
  record: SavedRoadmapRecord
): SaveRoadmapResult {
  if (typeof window === "undefined") {
    return {
      saved: false,
      duplicateFound: false,
      updatedExisting: false,
      reason: "Browser storage is unavailable.",
    };
  }

  const snapshot = loadRoadmapStorageSnapshot();
  const normalizedName = record.name.trim().toLowerCase();

  const existingDuplicate = snapshot.savedRoadmaps.find(
    (item) =>
      item.fromCareerId === record.fromCareerId &&
      item.toCareerId === record.toCareerId &&
      (item.name.trim().toLowerCase() === normalizedName ||
        (item.scheduleConfig.weeklyHours ===
          record.scheduleConfig.weeklyHours &&
          item.scheduleConfig.intensity === record.scheduleConfig.intensity &&
          item.scheduleConfig.studyDaysPerWeek ===
            record.scheduleConfig.studyDaysPerWeek))
  );

  let nextList: SavedRoadmapRecord[];
  let updatedExisting = false;

  if (existingDuplicate) {
    // Update the existing saved roadmap in-place instead of creating a duplicate
    updatedExisting = true;
    const updated: SavedRoadmapRecord = {
      ...record,
      id: existingDuplicate.id,
    };
    nextList = [
      updated,
      ...snapshot.savedRoadmaps.filter(
        (item) => item.id !== existingDuplicate.id
      ),
    ];
  } else {
    nextList = [record, ...snapshot.savedRoadmaps];
  }

  try {
    window.localStorage.setItem(
      SAVED_ROADMAPS_STORAGE_KEY,
      JSON.stringify(nextList)
    );
    notifyListeners();
    return {
      saved: true,
      duplicateFound: Boolean(existingDuplicate),
      updatedExisting,
    };
  } catch {
    return {
      saved: false,
      duplicateFound: false,
      updatedExisting: false,
      reason: "Unable to write to browser local storage.",
    };
  }
}

export function deleteSavedRoadmapRecord(id: string): void {
  if (typeof window === "undefined") return;
  const snapshot = loadRoadmapStorageSnapshot();
  const nextList = snapshot.savedRoadmaps.filter((item) => item.id !== id);

  try {
    window.localStorage.setItem(
      SAVED_ROADMAPS_STORAGE_KEY,
      JSON.stringify(nextList)
    );
    notifyListeners();
  } catch {
    // Ignore storage errors
  }
}
