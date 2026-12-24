import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DrinkingDicePage } from "./DrinkingDicePage";

const originalMatchMediaDescriptor = Object.getOwnPropertyDescriptor(window, "matchMedia");

const mocks = vi.hoisted(() => ({
  feedback: {
    unlockAudio: vi.fn(() => Promise.resolve(true)),
    playDrinkingDiceRattle: vi.fn(),
    playDrinkingDiceSettle: vi.fn(),
    playDrinkingDiceTriple: vi.fn(),
  },
  shake: {
    status: "idle" as "idle" | "granted" | "denied" | "unsupported",
    enableShake: vi.fn(),
    disableShake: vi.fn(),
    onShake: null as null | (() => void),
  },
}));

vi.mock("../../feedback/FeedbackProvider", () => ({
  useGameFeedback: () => mocks.feedback,
}));

vi.mock("./useShakeToRoll", () => ({
  useShakeToRoll: ({ onShake }: { onShake: () => void }) => {
    mocks.shake.onShake = onShake;
    return {
      shakeStatus: mocks.shake.status,
      enableShake: mocks.shake.enableShake,
      disableShake: mocks.shake.disableShake,
    };
  },
}));

describe("DrinkingDicePage", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.clearAllMocks();
    mocks.shake.status = "idle";
    mocks.shake.onShake = null;
    if (originalMatchMediaDescriptor) {
      Object.defineProperty(window, "matchMedia", originalMatchMediaDescriptor);
    } else {
      Reflect.deleteProperty(window, "matchMedia");
    }
  });

  it("plays the roll and settle cues, then adds the triple accent after a triple result", () => {
    vi.useFakeTimers();
    const randomSpy = vi
      .spyOn(Math, "random")
      .mockReturnValueOnce(0.1) // 1
      .mockReturnValueOnce(0.1) // 1
      .mockReturnValueOnce(0.1); // 1 -> triple

    render(<DrinkingDicePage onBack={vi.fn()} />);
    expect(screen.getByText("แตะถาดเริ่มเกมได้เลย")).toBeTruthy();

    const tray = screen.getByRole("button", { name: "แตะเพื่อทอยลูกเต๋า 3 ลูก" });
    fireEvent.click(tray);

    expect(mocks.feedback.unlockAudio).toHaveBeenCalledOnce();
    expect(mocks.feedback.playDrinkingDiceRattle).toHaveBeenCalledWith(false);
    const diceScenes = tray.querySelectorAll(".die-scene");
    expect((diceScenes[0] as HTMLElement).style.getPropertyValue("--die-bounce-duration")).toBe(
      "5000ms",
    );
    expect((diceScenes[1] as HTMLElement).style.getPropertyValue("--die-bounce-duration")).toBe(
      "4920ms",
    );
    expect((diceScenes[2] as HTMLElement).style.getPropertyValue("--die-bounce-duration")).toBe(
      "4840ms",
    );
    const diceCubes = tray.querySelectorAll(".die-cube");
    expect((diceCubes[0] as HTMLElement).style.transitionDuration).toBe("5000ms");
    expect((diceCubes[1] as HTMLElement).style.transitionDuration).toBe("4920ms");
    expect((diceCubes[2] as HTMLElement).style.transitionDuration).toBe("4840ms");
    expect((diceCubes[0] as HTMLElement).style.transitionDelay).toBe("0ms");
    expect((diceCubes[1] as HTMLElement).style.transitionDelay).toBe("80ms");
    expect((diceCubes[2] as HTMLElement).style.transitionDelay).toBe("160ms");
    expect(mocks.feedback.unlockAudio.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.feedback.playDrinkingDiceRattle.mock.invocationCallOrder[0],
    );
    expect(screen.getByText("รอลุ้นลูกสุดท้าย…")).toBeTruthy();
    expect((tray as HTMLButtonElement).disabled).toBe(true);

    // A second activation during the roll is ignored and does not schedule another sound.
    fireEvent.click(tray);
    expect(randomSpy).toHaveBeenCalledTimes(3);
    expect(mocks.feedback.playDrinkingDiceRattle).toHaveBeenCalledOnce();

    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.getByText("รอลุ้นลูกสุดท้าย…")).toBeTruthy();
    expect(mocks.feedback.playDrinkingDiceSettle).not.toHaveBeenCalled();
    expect((tray as HTMLButtonElement).disabled).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.getByText("ตองเอี่ยว 1-1-1")).toBeTruthy();
    expect(screen.getByText("ซวยรับจบ")).toBeTruthy();
    expect(mocks.feedback.playDrinkingDiceSettle).toHaveBeenCalledOnce();
    expect(mocks.feedback.playDrinkingDiceTriple).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "แตะเพื่อทอยลูกเต๋าอีกครั้ง" })).toBeTruthy();
  });

  it("does not play the triple accent for a non-triple result", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random")
      .mockReturnValueOnce(0.0) // 1
      .mockReturnValueOnce(0.2) // 2
      .mockReturnValueOnce(0.4); // 3 -> total 6, no triple

    render(<DrinkingDicePage onBack={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "แตะเพื่อทอยลูกเต๋า 3 ลูก" }));

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(mocks.feedback.playDrinkingDiceSettle).toHaveBeenCalledOnce();
    expect(mocks.feedback.playDrinkingDiceTriple).not.toHaveBeenCalled();
  });

  it("uses a compact rattle that settles within the reduced-motion duration", () => {
    vi.useFakeTimers();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: true }),
    });

    render(<DrinkingDicePage onBack={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "แตะเพื่อทอยลูกเต๋า 3 ลูก" }));

    expect(mocks.feedback.playDrinkingDiceRattle).toHaveBeenCalledWith(true);
    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(mocks.feedback.playDrinkingDiceSettle).toHaveBeenCalledOnce();
  });

  it("silently unlocks audio from the explicit shake-mode gesture and shares the roll path", () => {
    render(<DrinkingDicePage onBack={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "เปิดโหมดเขย่า" }));

    expect(mocks.feedback.unlockAudio).toHaveBeenCalledOnce();
    expect(mocks.feedback.playDrinkingDiceRattle).not.toHaveBeenCalled();
    expect(mocks.shake.enableShake).toHaveBeenCalledOnce();

    act(() => {
      mocks.shake.onShake?.();
    });
    expect(mocks.feedback.playDrinkingDiceRattle).toHaveBeenCalledWith(false);
  });

  it("invokes onBack when the back button is clicked", () => {
    const onBack = vi.fn();
    render(<DrinkingDicePage onBack={onBack} />);

    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
