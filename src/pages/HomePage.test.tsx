import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HomePage } from "./HomePage";

const feedbackMocks = vi.hoisted(() => ({
  unlockAudio: vi.fn(),
}));

vi.mock("../feedback/FeedbackProvider", () => ({
  useGameFeedback: () => feedbackMocks,
}));

function getGameSection() {
  return document.querySelector(".games-section") as HTMLElement;
}

describe("HomePage Finger Picker audio activation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("silently requests audio unlock before launching Finger Picker from the Game Grid", () => {
    const eventOrder: string[] = [];
    feedbackMocks.unlockAudio.mockImplementation(() => {
      eventOrder.push("unlock");
      return Promise.resolve(true);
    });
    const onOpenGame = vi.fn(() => eventOrder.push("navigate"));

    render(<HomePage onOpenGame={onOpenGame} onOpenMusicPlayer={vi.fn()} />);

    expect(feedbackMocks.unlockAudio).not.toHaveBeenCalled();

    fireEvent.click(within(getGameSection()).getByRole("button", { name: "เปิดเกม Finger Picker" }));

    expect(eventOrder).toEqual(["unlock", "navigate"]);
    expect(feedbackMocks.unlockAudio).toHaveBeenCalledOnce();
    expect(onOpenGame).toHaveBeenCalledWith("finger-picker");
  });

  it("silently requests audio unlock before launching Finger Picker from the Hero Carousel", () => {
    const eventOrder: string[] = [];
    feedbackMocks.unlockAudio.mockImplementation(() => {
      eventOrder.push("unlock");
      return Promise.resolve(true);
    });
    const onOpenGame = vi.fn(() => eventOrder.push("navigate"));

    render(<HomePage onOpenGame={onOpenGame} onOpenMusicPlayer={vi.fn()} />);
    const hero = screen.getByRole("region", { name: "เลือกเกม" });
    const launchButton = within(hero).getByRole("button", { name: "เปิดเกม Finger Picker" });

    fireEvent.click(launchButton);

    expect(eventOrder).toEqual(["unlock", "navigate"]);
    expect(feedbackMocks.unlockAudio).toHaveBeenCalledOnce();
    expect(onOpenGame).toHaveBeenCalledWith("finger-picker");
  });

  it("does not request audio unlock when launching a different game", () => {
    const onOpenGame = vi.fn();

    render(<HomePage onOpenGame={onOpenGame} onOpenMusicPlayer={vi.fn()} />);
    fireEvent.click(within(getGameSection()).getByRole("button", { name: "เปิดเกม Spin Wheel" }));

    expect(feedbackMocks.unlockAudio).not.toHaveBeenCalled();
    expect(onOpenGame).toHaveBeenCalledWith("spin-wheel");
  });
});
