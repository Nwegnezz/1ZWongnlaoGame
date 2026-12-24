import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { FeedbackControls } from "./FeedbackControls";
import { FeedbackProvider } from "../feedback/FeedbackProvider";
import { FEEDBACK_PREFERENCES_STORAGE_KEY } from "../feedback/feedbackPreferences";

describe("FeedbackControls", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Reflect.deleteProperty(navigator, "vibrate");
  });

  it("allows players to toggle sound and saves the preference", () => {
    render(
      <FeedbackProvider>
        <FeedbackControls />
      </FeedbackProvider>,
    );

    const soundButton = screen.getByRole("button", { name: "ปิดเสียงเกม" });
    expect(soundButton.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(soundButton);

    const updatedButton = screen.getByRole("button", { name: "เปิดเสียงเกม" });
    expect(updatedButton.getAttribute("aria-pressed")).toBe("false");
    expect(
      JSON.parse(window.localStorage.getItem(FEEDBACK_PREFERENCES_STORAGE_KEY) ?? "{}"),
    ).toMatchObject({ soundEnabled: false });
  });

  it("allows haptics to be toggled and saved when the browser supports them", () => {
    Object.defineProperty(navigator, "vibrate", {
      configurable: true,
      value: () => true,
    });

    render(
      <FeedbackProvider>
        <FeedbackControls />
      </FeedbackProvider>,
    );

    const enabledButton = screen.getByRole("button", { name: "ปิดแรงสั่น" });
    expect(enabledButton.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(enabledButton);

    const disabledButton = screen.getByRole("button", { name: "เปิดแรงสั่น" });
    expect(disabledButton.getAttribute("aria-pressed")).toBe("false");
    expect(
      JSON.parse(window.localStorage.getItem(FEEDBACK_PREFERENCES_STORAGE_KEY) ?? "{}"),
    ).toMatchObject({ hapticsEnabled: false });
  });

  it("explains that haptics are unavailable instead of pretending to vibrate", () => {
    render(
      <FeedbackProvider>
        <FeedbackControls />
      </FeedbackProvider>,
    );

    const hapticsButton = screen.getByRole("button", {
      name: "แรงสั่นไม่รองรับบนอุปกรณ์นี้",
    });
    expect((hapticsButton as HTMLButtonElement).disabled).toBe(true);
  });
});
