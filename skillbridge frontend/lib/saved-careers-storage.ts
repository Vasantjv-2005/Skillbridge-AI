export const SAVED_CAREERS_STORAGE_KEY = "saved_career_ids";

const EMPTY_IDS: string[] = [];
let cachedIds: string[] | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  cachedIds = null;
  listeners.forEach((listener) => listener());
}

export function loadSavedCareerIds(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(SAVED_CAREERS_STORAGE_KEY);
    if (!raw) return EMPTY_IDS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      window.localStorage.removeItem(SAVED_CAREERS_STORAGE_KEY);
      return EMPTY_IDS;
    }
    const valid = parsed.filter(
      (item): item is string => typeof item === "string" && item.length > 0
    );
    if (valid.length !== parsed.length) {
      window.localStorage.setItem(
        SAVED_CAREERS_STORAGE_KEY,
        JSON.stringify(valid)
      );
    }
    return valid;
  } catch {
    try {
      window.localStorage.removeItem(SAVED_CAREERS_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    return EMPTY_IDS;
  }
}

export function subscribeSavedCareers(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === SAVED_CAREERS_STORAGE_KEY) {
        cachedIds = null;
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

export function getSavedCareersSnapshot(): string[] {
  if (!cachedIds) {
    cachedIds = loadSavedCareerIds();
  }
  return cachedIds;
}

export function getSavedCareersServerSnapshot(): string[] {
  return EMPTY_IDS;
}

export function toggleSavedCareerId(careerId: string): void {
  if (typeof window === "undefined") return;
  const current = loadSavedCareerIds();
  const exists = current.includes(careerId);
  const next = exists
    ? current.filter((id) => id !== careerId)
    : [...current, careerId];

  try {
    window.localStorage.setItem(
      SAVED_CAREERS_STORAGE_KEY,
      JSON.stringify(next)
    );
    notifyListeners();
  } catch {
    // Ignore storage quota errors
  }
}
