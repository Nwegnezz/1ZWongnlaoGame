import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const soundMocks = vi.hoisted(() => ({
  unlockAudio: vi.fn(() => Promise.resolve(true)),
  playFingerPickerCountdownStart: vi.fn(),
  playFingerPickerCountdownTick: vi.fn(),
  playFingerPickerSelectionLock: vi.fn(),
}));

vi.mock("../../feedback/FeedbackProvider", () => ({
  useGameFeedback: () => soundMocks,
}));

import { FingerPickerPage } from "./FingerPickerPage";

const surfaceBounds = {
  left: 100,
  top: 100,
  right: 500,
  bottom: 500,
  width: 400,
  height: 400,
  x: 100,
  y: 100,
  toJSON: () => ({}),
} as DOMRect;

function setSurfaceBounds(surface: HTMLElement): void {
  vi.spyOn(surface, "getBoundingClientRect").mockReturnValue(surfaceBounds);
}

function dispatchPointer(
  target: EventTarget,
  type: "pointerdown" | "pointermove" | "pointerup" | "pointercancel" | "lostpointercapture",
  values: {
    pointerId: number;
    pointerType: "touch" | "mouse";
    clientX: number;
    clientY: number;
    button?: number;
  },
): void {
  const event = new Event(type, { bubbles: true, cancelable: true });

  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(event, key, { configurable: true, value });
  }

  target.dispatchEvent(event);
}

function getMobileStatusText(): string | null {
  const status = document.querySelector(".finger-picker-mobile-status .finger-picker-status-copy");
  return status?.textContent ?? null;
}

function getMobileCountdown(): Element | null {
  return document.querySelector(".finger-picker-mobile-status .finger-picker-countdown");
}

function getDesktopStatusText(): string | null {
  const status = document.querySelector(".finger-picker-side-status .finger-picker-status-copy");
  return status?.textContent ?? null;
}

function addTwoTouchContacts(surface: HTMLElement): void {
  dispatchPointer(surface, "pointerdown", {
    pointerId: 1,
    pointerType: "touch",
    clientX: 200,
    clientY: 200,
    button: 0,
  });
  dispatchPointer(surface, "pointerdown", {
    pointerId: 2,
    pointerType: "touch",
    clientX: 400,
    clientY: 350,
    button: 0,
  });
}

describe("FingerPickerPage", () => {
  let originalMaxTouchPoints: PropertyDescriptor | undefined;
  let originalPointerEvent: PropertyDescriptor | undefined;

  beforeEach(() => {
    vi.clearAllMocks();
    originalMaxTouchPoints = Object.getOwnPropertyDescriptor(navigator, "maxTouchPoints");
    originalPointerEvent = Object.getOwnPropertyDescriptor(window, "PointerEvent");

    Object.defineProperty(navigator, "maxTouchPoints", {
      configurable: true,
      value: 5,
    });
    Object.defineProperty(window, "PointerEvent", {
      configurable: true,
      value: class PointerEvent extends Event {},
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();

    if (originalMaxTouchPoints) {
      Object.defineProperty(navigator, "maxTouchPoints", originalMaxTouchPoints);
    } else {
      Reflect.deleteProperty(navigator, "maxTouchPoints");
    }

    if (originalPointerEvent) {
      Object.defineProperty(window, "PointerEvent", originalPointerEvent);
    } else {
      Reflect.deleteProperty(window, "PointerEvent");
    }
  });

  it("explains when Pointer Events are unavailable", () => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(window, "PointerEvent");

    try {
      Object.defineProperty(window, "PointerEvent", {
        configurable: true,
        value: undefined,
      });

      const { container } = render(<FingerPickerPage onBack={vi.fn()} />);

      expect(container.querySelector(".finger-picker-input-support")?.textContent).toBe(
        "เบราว์เซอร์นี้ไม่รองรับ Pointer Events ลองอัปเดตก่อนเล่น",
      );
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(window, "PointerEvent", originalDescriptor);
      } else {
        Reflect.deleteProperty(window, "PointerEvent");
      }
    }
  });

  it("explains when a touch device reports fewer than two touch points", () => {
    const pointerDescriptor = Object.getOwnPropertyDescriptor(window, "PointerEvent");
    const touchDescriptor = Object.getOwnPropertyDescriptor(navigator, "maxTouchPoints");
    const mediaDescriptor = Object.getOwnPropertyDescriptor(window, "matchMedia");

    try {
      Object.defineProperty(window, "PointerEvent", {
        configurable: true,
        value: function PointerEvent() {},
      });
      Object.defineProperty(navigator, "maxTouchPoints", {
        configurable: true,
        value: 1,
      });
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        value: vi.fn().mockReturnValue({ matches: true }),
      });

      const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
      const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
      setSurfaceBounds(surface);

      act(() => {
        dispatchPointer(surface, "pointerdown", {
          pointerId: 20,
          pointerType: "touch",
          clientX: 200,
          clientY: 200,
          button: 0,
        });
      });

      expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(0);
      expect(container.querySelector(".finger-picker-input-support")?.textContent).toBe(
        "อุปกรณ์นี้ไม่รองรับการแตะพร้อมกันอย่างน้อย 2 นิ้ว",
      );
    } finally {
      if (pointerDescriptor) {
        Object.defineProperty(window, "PointerEvent", pointerDescriptor);
      } else {
        Reflect.deleteProperty(window, "PointerEvent");
      }

      if (touchDescriptor) {
        Object.defineProperty(navigator, "maxTouchPoints", touchDescriptor);
      } else {
        Reflect.deleteProperty(navigator, "maxTouchPoints");
      }

      if (mediaDescriptor) {
        Object.defineProperty(window, "matchMedia", mediaDescriptor);
      } else {
        Reflect.deleteProperty(window, "matchMedia");
      }
    }
  });

  it("renders the waiting state without a separate start or randomize button", () => {
    render(<FingerPickerPage onBack={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Finger Picker" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" })).toBeTruthy();
    expect(getMobileStatusText()).toBe("จิ้มพร้อมกัน แล้วกดค้างไว้");
    expect(screen.queryByRole("button", { name: /เริ่มสุ่ม|สุ่มเลย|randomize/i })).toBeNull();
    expect(screen.getByRole("button", { name: "กลับหน้าแรก" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "ทดสอบเสียง" })).toBeNull();
  });

  it("plays a diagnostic cue directly from an explicit development tap", () => {
    vi.stubEnv("DEV", true);
    vi.stubEnv("MODE", "development");

    render(<FingerPickerPage onBack={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "ทดสอบเสียง" }));

    expect(soundMocks.unlockAudio).toHaveBeenCalledOnce();
    expect(soundMocks.playFingerPickerSelectionLock).toHaveBeenCalledOnce();
  });

  it("plays Selection Tension only at countdown digits and after a winner is locked", () => {
    vi.useFakeTimers();
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => addTwoTouchContacts(surface));

    expect(soundMocks.unlockAudio).toHaveBeenCalledOnce();
    expect(soundMocks.playFingerPickerCountdownStart).not.toHaveBeenCalled();
    expect(soundMocks.playFingerPickerCountdownTick).not.toHaveBeenCalled();
    expect(soundMocks.playFingerPickerSelectionLock).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1_499));
    expect(soundMocks.playFingerPickerCountdownStart).not.toHaveBeenCalled();
    expect(soundMocks.playFingerPickerCountdownTick).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(soundMocks.playFingerPickerCountdownStart).toHaveBeenCalledOnce();
    expect(soundMocks.playFingerPickerCountdownTick.mock.calls).toEqual([[3]]);

    act(() => {
      dispatchPointer(surface, "pointerdown", {
        pointerId: 3,
        pointerType: "touch",
        clientX: 300,
        clientY: 250,
        button: 0,
      });
      dispatchPointer(window, "pointermove", {
        pointerId: 3,
        pointerType: "touch",
        clientX: 320,
        clientY: 260,
      });
      dispatchPointer(window, "pointerup", {
        pointerId: 3,
        pointerType: "touch",
        clientX: 320,
        clientY: 260,
      });
    });

    act(() => vi.advanceTimersByTime(1_040));
    expect(soundMocks.playFingerPickerCountdownTick.mock.calls).toEqual([[3], [2]]);

    act(() => vi.advanceTimersByTime(1_040));
    expect(soundMocks.playFingerPickerCountdownTick.mock.calls).toEqual([[3], [2], [1]]);

    act(() => vi.advanceTimersByTime(920));

    expect(soundMocks.playFingerPickerSelectionLock).toHaveBeenCalledOnce();
    expect(container.querySelectorAll(".finger-picker-marker.is-selected")).toHaveLength(1);
  });

  it("tracks independent touch pointers, updates their positions, and removes them on release", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => {
      dispatchPointer(surface, "pointerdown", {
        pointerId: 11,
        pointerType: "touch",
        clientX: 200,
        clientY: 200,
        button: 0,
      });
      dispatchPointer(surface, "pointerdown", {
        pointerId: 12,
        pointerType: "touch",
        clientX: 400,
        clientY: 350,
        button: 0,
      });
    });

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(2);
    expect(getMobileStatusText()).toBe("รับนิ้วแล้ว 2 จุด");

    act(() => {
      dispatchPointer(window, "pointermove", {
        pointerId: 11,
        pointerType: "touch",
        clientX: 220,
        clientY: 240,
      });
    });

    const movedMarker = container.querySelector(".finger-picker-marker") as HTMLElement;
    expect(movedMarker.style.left).toBe("30%");
    expect(movedMarker.style.top).toBe("35%");

    act(() => {
      dispatchPointer(window, "pointerup", {
        pointerId: 11,
        pointerType: "touch",
        clientX: 220,
        clientY: 240,
      });
    });

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(1);
    expect(getMobileStatusText()).toBe("รับแล้ว 1 จุด");
  });

  it("runs the quiet period and countdown, then keeps the selected task until replay", () => {
    vi.useFakeTimers();
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => addTwoTouchContacts(surface));
    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(2);

    act(() => vi.advanceTimersByTime(1_499));
    expect(getMobileCountdown()).toBeNull();

    act(() => vi.advanceTimersByTime(1));
    expect(getMobileStatusText()).toBe("เลือกในอีก");
    expect(getMobileCountdown()?.textContent).toBe("3");

    act(() => {
      dispatchPointer(surface, "pointerdown", {
        pointerId: 3,
        pointerType: "touch",
        clientX: 300,
        clientY: 250,
        button: 0,
      });
    });
    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(3);

    act(() => vi.advanceTimersByTime(3_000));

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(3);
    expect(container.querySelectorAll(".finger-picker-marker.is-selected")).toHaveLength(1);
    expect(container.querySelector(".finger-picker-task-panel--desktop")).toBeTruthy();
    expect(container.querySelector(".finger-picker-desktop-replay")).toBeTruthy();
    expect(container.querySelector(".finger-picker-mobile-replay")).toBeTruthy();
    const mobileTaskPanel = container.querySelector(".finger-picker-task-panel--mobile");
    const desktopTaskPanel = container.querySelector(".finger-picker-task-panel--desktop");
    const taskCopy = container.querySelector(".finger-picker-task-copy")?.textContent?.trim() ?? "";

    expect(mobileTaskPanel?.querySelector("button")).toBeNull();
    expect(desktopTaskPanel?.querySelector("button")).toBeNull();
    expect(mobileTaskPanel?.getAttribute("aria-live")).toBe("polite");
    expect(desktopTaskPanel?.getAttribute("aria-live")).toBe("polite");
    expect(taskCopy.length).toBeGreaterThan(0);

    const desktopReplay = container.querySelector(
      ".finger-picker-desktop-replay",
    ) as HTMLButtonElement;

    act(() => {
      fireEvent.click(desktopReplay);
    });

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(0);
    expect(container.querySelector(".finger-picker-task-panel--desktop")).toBeNull();
    expect(getMobileStatusText()).toBe("จิ้มพร้อมกัน แล้วกดค้างไว้");
  });

  it("removes cancelled and lost-capture pointers from the eligible pool", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => addTwoTouchContacts(surface));
    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(2);

    act(() => {
      dispatchPointer(window, "pointercancel", {
        pointerId: 1,
        pointerType: "touch",
        clientX: 200,
        clientY: 200,
      });
    });
    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(1);

    act(() => {
      dispatchPointer(window, "lostpointercapture", {
        pointerId: 2,
        pointerType: "touch",
        clientX: 400,
        clientY: 350,
      });
    });
    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(0);
  });

  it("keeps countdown active after a lift and waits when fewer than two contacts remain", () => {
    vi.useFakeTimers();
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => addTwoTouchContacts(surface));
    act(() => vi.advanceTimersByTime(1_500));
    expect(getMobileCountdown()).toBeTruthy();

    act(() => {
      dispatchPointer(window, "pointerup", {
        pointerId: 1,
        pointerType: "touch",
        clientX: 200,
        clientY: 200,
      });
    });

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(1);
    expect(getMobileCountdown()).toBeTruthy();

    act(() => vi.advanceTimersByTime(3_000));

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(1);
    expect(container.querySelector(".finger-picker-marker.is-selected")).toBeNull();
    expect(container.querySelector(".finger-picker-task-panel--desktop")).toBeNull();
    expect(container.querySelector(".finger-picker-notice")?.textContent).toBe(
      "ยังไม่พอสุ่ม · วางนิ้วเพิ่มอีก",
    );
    expect(soundMocks.playFingerPickerSelectionLock).not.toHaveBeenCalled();
  });

  it("adds desktop mouse markers and removes the nearest marker within 32 CSS pixels", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => {
      dispatchPointer(surface, "pointerdown", {
        pointerId: 1,
        pointerType: "mouse",
        clientX: 200,
        clientY: 200,
        button: 0,
      });
      dispatchPointer(surface, "pointerdown", {
        pointerId: 2,
        pointerType: "mouse",
        clientX: 400,
        clientY: 350,
        button: 0,
      });
    });

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(2);

    act(() => {
      dispatchPointer(surface, "pointerdown", {
        pointerId: 3,
        pointerType: "mouse",
        clientX: 210,
        clientY: 200,
        button: 0,
      });
    });

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(1);
    expect(getDesktopStatusText()).toBe("รับแล้ว 1 จุด");
  });

  it("keeps a desktop marker fully visible when added at the surface edge", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => {
      dispatchPointer(surface, "pointerdown", {
        pointerId: 30,
        pointerType: "mouse",
        clientX: 100,
        clientY: 100,
        button: 0,
      });
    });

    const marker = container.querySelector(".finger-picker-marker") as HTMLElement;
    expect(marker.style.left).toBe("8.5%");
    expect(marker.style.top).toBe("8.5%");
  });

  it("supports keyboard marker creation and individually labelled removal controls", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    fireEvent.click(screen.getByRole("button", { name: "เพิ่ม Marker" }));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่ม Marker" }));

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "ลบ Marker 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "ลบ Marker 2" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "ลบ Marker 2" }));

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(1);
  });

  it("clears ephemeral contacts when the document becomes hidden", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("region", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);
    const originalDescriptor = Object.getOwnPropertyDescriptor(document, "visibilityState");

    try {
      act(() => addTwoTouchContacts(surface));
      expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(2);

      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        value: "hidden",
      });
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });

      expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(0);
      expect(getMobileStatusText()).toBe("จิ้มพร้อมกัน แล้วกดค้างไว้");
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(document, "visibilityState", originalDescriptor);
      } else {
        Reflect.deleteProperty(document, "visibilityState");
      }
    }
  });
});
