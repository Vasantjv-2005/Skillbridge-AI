import type { DemoSkill, ProficiencyLevel } from "@/types/common";
import type { TransitionDifficulty } from "@/types/pathway";
import type {
  SavedSimulationRecord,
  SimulationCostBreakdown,
} from "./simulation-types";

export const SAVED_SIMULATIONS_STORAGE_KEY =
  "skillbridge_career_simulations_v1";

const VALID_PROFICIENCIES = new Set<ProficiencyLevel>([
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

const VALID_DIFFICULTIES = new Set<TransitionDifficulty>([
  "easy",
  "moderate",
  "challenging",
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidCostBreakdown(value: unknown): value is SimulationCostBreakdown {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.learningResources === "number" &&
    Number.isFinite(value.learningResources) &&
    value.learningResources >= 0 &&
    typeof value.courses === "number" &&
    Number.isFinite(value.courses) &&
    value.courses >= 0 &&
    typeof value.certifications === "number" &&
    Number.isFinite(value.certifications) &&
    value.certifications >= 0 &&
    typeof value.other === "number" &&
    Number.isFinite(value.other) &&
    value.other >= 0
  );
}

function isValidDemoSkill(value: unknown): value is DemoSkill {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.category === "string" &&
    typeof value.proficiency === "string" &&
    VALID_PROFICIENCIES.has(value.proficiency as ProficiencyLevel)
  );
}

function isValidSavedSimulationRecord(
  value: unknown
): value is SavedSimulationRecord {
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
    typeof value.weeklyHours === "number" &&
    Number.isFinite(value.weeklyHours) &&
    value.weeklyHours > 0 &&
    isValidCostBreakdown(value.costBreakdown) &&
    Array.isArray(value.skills) &&
    value.skills.every(isValidDemoSkill) &&
    typeof value.readinessScore === "number" &&
    Number.isFinite(value.readinessScore) &&
    typeof value.difficulty === "string" &&
    VALID_DIFFICULTIES.has(value.difficulty as TransitionDifficulty) &&
    typeof value.totalLearningHours === "number" &&
    Number.isFinite(value.totalLearningHours) &&
    typeof value.estimatedWeeks === "number" &&
    Number.isFinite(value.estimatedWeeks) &&
    typeof value.estimatedMonths === "number" &&
    Number.isFinite(value.estimatedMonths) &&
    typeof value.totalBudget === "number" &&
    Number.isFinite(value.totalBudget)
  );
}

export interface LoadSavedSimulationsResult {
  records: SavedSimulationRecord[];
  corruptedRecovered: boolean;
}

const EMPTY_STORAGE_RESULT: LoadSavedSimulationsResult = {
  records: [],
  corruptedRecovered: false,
};

let cachedSnapshot: LoadSavedSimulationsResult | null = null;
const storageListeners = new Set<() => void>();

function notifyStorageListeners() {
  cachedSnapshot = null;
  storageListeners.forEach((listener) => listener());
}

export function subscribeSavedSimulations(listener: () => void): () => void {
  storageListeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === SAVED_SIMULATIONS_STORAGE_KEY) {
        cachedSnapshot = null;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      storageListeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    storageListeners.delete(listener);
  };
}

export function getSavedSimulationsSnapshot(): LoadSavedSimulationsResult {
  if (!cachedSnapshot) {
    cachedSnapshot = loadSavedSimulations();
  }
  return cachedSnapshot;
}

export function getSavedSimulationsServerSnapshot(): LoadSavedSimulationsResult {
  return EMPTY_STORAGE_RESULT;
}

/**
 * Safely reads saved simulations from localStorage, handling empty or corrupted entries.
 * Only non-sensitive simulation inputs and summary metrics are stored.
 */
export function loadSavedSimulations(): LoadSavedSimulationsResult {
  if (typeof window === "undefined") {
    return { records: [], corruptedRecovered: false };
  }

  try {
    const raw = window.localStorage.getItem(SAVED_SIMULATIONS_STORAGE_KEY);
    if (!raw) {
      return { records: [], corruptedRecovered: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      window.localStorage.removeItem(SAVED_SIMULATIONS_STORAGE_KEY);
      return { records: [], corruptedRecovered: true };
    }

    const validRecords = parsed.filter(isValidSavedSimulationRecord);
    const corruptedRecovered = validRecords.length !== parsed.length;

    if (corruptedRecovered) {
      window.localStorage.setItem(
        SAVED_SIMULATIONS_STORAGE_KEY,
        JSON.stringify(validRecords)
      );
    }

    return { records: validRecords, corruptedRecovered };
  } catch {
    try {
      window.localStorage.removeItem(SAVED_SIMULATIONS_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted environments
    }
    return { records: [], corruptedRecovered: true };
  }
}

export function persistSavedSimulations(
  records: SavedSimulationRecord[]
): boolean {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(
      SAVED_SIMULATIONS_STORAGE_KEY,
      JSON.stringify(records)
    );
    return true;
  } catch {
    return false;
  }
}

export function addSavedSimulation(
  record: SavedSimulationRecord
): SavedSimulationRecord[] {
  const { records } = loadSavedSimulations();
  const next = [record, ...records.filter((item) => item.id !== record.id)];
  persistSavedSimulations(next);
  notifyStorageListeners();
  return next;
}

export function removeSavedSimulation(id: string): SavedSimulationRecord[] {
  const { records } = loadSavedSimulations();
  const next = records.filter((item) => item.id !== id);
  persistSavedSimulations(next);
  notifyStorageListeners();
  return next;
}
