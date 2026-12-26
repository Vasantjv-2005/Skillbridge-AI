import type {
  AppearancePreference,
  NotificationPreferences,
  PrivacyPreferences,
  SettingsStorageSnapshot,
  UserPreferences,
  VisibilityLevel,
} from "./types";

export const USER_PREFERENCES_STORAGE_KEY = "skillbridge_user_preferences_v1";

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  notifications: {
    emailNotifications: true,
    careerRecommendationUpdates: true,
    learningRoadmapReminders: true,
    productAnnouncements: false,
  },
  privacy: {
    profileVisibility: "private",
    careerInterestsVisibility: "private",
    activityVisibility: "private",
  },
  appearance: "light",
};

const VALID_VISIBILITY = new Set<VisibilityLevel>([
  "private",
  "connections",
  "preview",
]);

const VALID_APPEARANCE = new Set<AppearancePreference>([
  "light",
  "dark",
  "system",
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidNotifications(value: unknown): value is NotificationPreferences {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.emailNotifications === "boolean" &&
    typeof value.careerRecommendationUpdates === "boolean" &&
    typeof value.learningRoadmapReminders === "boolean" &&
    typeof value.productAnnouncements === "boolean"
  );
}

function isValidPrivacy(value: unknown): value is PrivacyPreferences {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.profileVisibility === "string" &&
    VALID_VISIBILITY.has(value.profileVisibility as VisibilityLevel) &&
    typeof value.careerInterestsVisibility === "string" &&
    VALID_VISIBILITY.has(value.careerInterestsVisibility as VisibilityLevel) &&
    typeof value.activityVisibility === "string" &&
    VALID_VISIBILITY.has(value.activityVisibility as VisibilityLevel)
  );
}

export function isValidUserPreferences(value: unknown): value is UserPreferences {
  if (!isPlainObject(value)) return false;
  return (
    isValidNotifications(value.notifications) &&
    isValidPrivacy(value.privacy) &&
    typeof value.appearance === "string" &&
    VALID_APPEARANCE.has(value.appearance as AppearancePreference)
  );
}

const DEFAULT_SNAPSHOT: SettingsStorageSnapshot = {
  preferences: DEFAULT_USER_PREFERENCES,
  corruptedRecovered: false,
};

let cachedSnapshot: SettingsStorageSnapshot | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  cachedSnapshot = null;
  listeners.forEach((listener) => listener());
}

/**
 * Loads user preferences safely from localStorage, recovering from malformed JSON.
 */
export function loadUserPreferences(): SettingsStorageSnapshot {
  if (typeof window === "undefined") {
    return DEFAULT_SNAPSHOT;
  }

  try {
    const raw = window.localStorage.getItem(USER_PREFERENCES_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SNAPSHOT;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidUserPreferences(parsed)) {
      window.localStorage.removeItem(USER_PREFERENCES_STORAGE_KEY);
      return {
        preferences: DEFAULT_USER_PREFERENCES,
        corruptedRecovered: true,
      };
    }

    return {
      preferences: parsed,
      corruptedRecovered: false,
    };
  } catch {
    try {
      window.localStorage.removeItem(USER_PREFERENCES_STORAGE_KEY);
    } catch {
      // Ignore restricted storage errors
    }
    return {
      preferences: DEFAULT_USER_PREFERENCES,
      corruptedRecovered: true,
    };
  }
}

export function subscribeUserPreferences(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === USER_PREFERENCES_STORAGE_KEY) {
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

export function getUserPreferencesSnapshot(): SettingsStorageSnapshot {
  if (!cachedSnapshot) {
    cachedSnapshot = loadUserPreferences();
  }
  return cachedSnapshot;
}

export function getUserPreferencesServerSnapshot(): SettingsStorageSnapshot {
  return DEFAULT_SNAPSHOT;
}

/**
 * Persists user preferences locally. Returns true only when storage write succeeds.
 */
export function saveUserPreferences(preferences: UserPreferences): boolean {
  if (typeof window === "undefined") return false;
  if (!isValidUserPreferences(preferences)) return false;

  try {
    window.localStorage.setItem(
      USER_PREFERENCES_STORAGE_KEY,
      JSON.stringify(preferences)
    );
    notifyListeners();
    return true;
  } catch {
    return false;
  }
}

/**
 * Resets preferences to defaults in localStorage. Returns true only on success.
 */
export function resetUserPreferences(): boolean {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(
      USER_PREFERENCES_STORAGE_KEY,
      JSON.stringify(DEFAULT_USER_PREFERENCES)
    );
    notifyListeners();
    return true;
  } catch {
    return false;
  }
}
