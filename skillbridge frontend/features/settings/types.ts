export interface NotificationPreferences {
  emailNotifications: boolean;
  careerRecommendationUpdates: boolean;
  learningRoadmapReminders: boolean;
  productAnnouncements: boolean;
}

export type VisibilityLevel = "private" | "connections" | "preview";

export interface PrivacyPreferences {
  profileVisibility: VisibilityLevel;
  careerInterestsVisibility: VisibilityLevel;
  activityVisibility: VisibilityLevel;
}

export type AppearancePreference = "light" | "dark" | "system";

export interface UserPreferences {
  notifications: NotificationPreferences;
  privacy: PrivacyPreferences;
  appearance: AppearancePreference;
}

export interface SettingsStorageSnapshot {
  preferences: UserPreferences;
  corruptedRecovered: boolean;
}
