import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_FEEDBACK_PREFERENCES,
  FEEDBACK_PREFERENCES_STORAGE_KEY,
  readFeedbackPreferences,
  writeFeedbackPreferences,
} from "./feedbackPreferences";

describe("feedback preferences", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("uses enabled defaults when no preference has been saved", () => {
    expect(readFeedbackPreferences()).toEqual(DEFAULT_FEEDBACK_PREFERENCES);
  });

  it("persists independent sound and haptics preferences", () => {
    const preferences = { soundEnabled: false, hapticsEnabled: true };

    expect(writeFeedbackPreferences(preferences)).toBe(true);
    expect(window.localStorage.getItem(FEEDBACK_PREFERENCES_STORAGE_KEY)).toBe(
      JSON.stringify(preferences),
    );
    expect(readFeedbackPreferences()).toEqual(preferences);
  });

  it("falls back safely when stored preferences are malformed", () => {
    window.localStorage.setItem(FEEDBACK_PREFERENCES_STORAGE_KEY, "{not-json");

    expect(readFeedbackPreferences()).toEqual(DEFAULT_FEEDBACK_PREFERENCES);
  });

  it("repairs missing preference fields using defaults", () => {
    window.localStorage.setItem(
      FEEDBACK_PREFERENCES_STORAGE_KEY,
      JSON.stringify({ soundEnabled: false }),
    );

    expect(readFeedbackPreferences()).toEqual({
      soundEnabled: false,
      hapticsEnabled: DEFAULT_FEEDBACK_PREFERENCES.hapticsEnabled,
    });
  });
});
