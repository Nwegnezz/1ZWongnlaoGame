export const FEEDBACK_PREFERENCES_STORAGE_KEY = "1z.feedback.preferences.v1";

export type FeedbackPreferences = {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
};

export const DEFAULT_FEEDBACK_PREFERENCES: FeedbackPreferences = {
  soundEnabled: true,
  hapticsEnabled: true,
};

export function readFeedbackPreferences(): FeedbackPreferences {
  try {
    if (typeof window === "undefined") {
      return { ...DEFAULT_FEEDBACK_PREFERENCES };
    }

    const stored = window.localStorage.getItem(FEEDBACK_PREFERENCES_STORAGE_KEY);
    if (!stored) {
      return { ...DEFAULT_FEEDBACK_PREFERENCES };
    }

    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) {
      return { ...DEFAULT_FEEDBACK_PREFERENCES };
    }

    const candidate = parsed as Record<string, unknown>;
    return {
      soundEnabled:
        typeof candidate.soundEnabled === "boolean"
          ? candidate.soundEnabled
          : DEFAULT_FEEDBACK_PREFERENCES.soundEnabled,
      hapticsEnabled:
        typeof candidate.hapticsEnabled === "boolean"
          ? candidate.hapticsEnabled
          : DEFAULT_FEEDBACK_PREFERENCES.hapticsEnabled,
    };
  } catch {
    return { ...DEFAULT_FEEDBACK_PREFERENCES };
  }
}

export function writeFeedbackPreferences(preferences: FeedbackPreferences): boolean {
  try {
    if (typeof window === "undefined") {
      return false;
    }

    window.localStorage.setItem(FEEDBACK_PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}
