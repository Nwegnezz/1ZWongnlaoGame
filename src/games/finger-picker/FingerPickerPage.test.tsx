import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders the waiting state without a separate start or randomize button", () => {
    render(<FingerPickerPage onBack={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Finger Picker" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "พื้นที่เล่น Finger Picker" })).toBeTruthy();
    expect(
      document.querySelector(".finger-picker-mobile-status .finger-picker-status-copy")?.textContent,
    ).toBe("จิ้มพร้อมกัน แล้วกดค้างไว้");
    expect(screen.queryByRole("button", { name: /เริ่มสุ่ม|สุ่มเลย|randomize/i })).toBeNull();
    expect(screen.getByRole("button", { name: "กลับหน้าแรก" })).toBeTruthy();
  });

  it("tracks independent touch pointers, updates their positions, and removes them on release", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("group", { name: "พื้นที่เล่น Finger Picker" });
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
    expect(
      document.querySelector(".finger-picker-mobile-status .finger-picker-status-copy")?.textContent,
    ).toBe("รับนิ้วแล้ว 2 จุด");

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
    expect(
      document.querySelector(".finger-picker-mobile-status .finger-picker-status-copy")?.textContent,
    ).toBe("รับแล้ว 1 จุด");
  });

  it("runs the 1.5-second quiet period and 3-second countdown, then keeps the result until replay", () => {
    vi.useFakeTimers();
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("group", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => addTwoTouchContacts(surface));
    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(2);

    act(() => vi.advanceTimersByTime(1_499));
    expect(container.querySelector(".finger-picker-mobile-status .finger-picker-countdown")).toBeNull();

    act(() => vi.advanceTimersByTime(1));
    expect(
      document.querySelector(".finger-picker-mobile-status .finger-picker-status-copy")?.textContent,
    ).toBe("เลือกในอีก");
    expect(
      document.querySelector(".finger-picker-mobile-status .finger-picker-countdown")?.textContent,
    ).toBe("3");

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
    expect(container.querySelector(".finger-picker-task-panel--mobile .finger-picker-replay-button")).toBeNull();
    expect(container.querySelector(".finger-picker-task-panel--desktop .finger-picker-replay-button")).toBeNull();
    expect(container.querySelector(".finger-picker-task-copy")?.textContent?.trim().length).toBeGreaterThan(0);

    const desktopReplay = container.querySelector(
      ".finger-picker-desktop-replay",
    ) as HTMLButtonElement;

    act(() => {
      fireEvent.click(desktopReplay);
    });

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(0);
    expect(container.querySelector(".finger-picker-task-panel--desktop")).toBeNull();
    expect(
      document.querySelector(".finger-picker-mobile-status .finger-picker-status-copy")?.textContent,
    ).toBe("จิ้มพร้อมกัน แล้วกดค้างไว้");
  });

  it("removes cancelled and lost-capture pointers from the eligible pool", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("group", { name: "พื้นที่เล่น Finger Picker" });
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

  it("keeps the countdown running after a finger lifts and refuses a result with fewer than two active contacts", () => {
    vi.useFakeTimers();
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("group", { name: "พื้นที่เล่น Finger Picker" });
    setSurfaceBounds(surface);

    act(() => addTwoTouchContacts(surface));
    act(() => vi.advanceTimersByTime(1_500));
    expect(container.querySelector(".finger-picker-mobile-status .finger-picker-countdown")).toBeTruthy();

    act(() => {
      dispatchPointer(window, "pointerup", {
        pointerId: 1,
        pointerType: "touch",
        clientX: 200,
        clientY: 200,
      });
    });

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(1);
    expect(container.querySelector(".finger-picker-mobile-status .finger-picker-countdown")).toBeTruthy();

    act(() => vi.advanceTimersByTime(3_000));

    expect(container.querySelectorAll(".finger-picker-marker")).toHaveLength(1);
    expect(container.querySelector(".finger-picker-marker.is-selected")).toBeNull();
    expect(container.querySelector(".finger-picker-task-panel--desktop")).toBeNull();
    expect(container.querySelector(".finger-picker-notice")?.textContent).toBe(
      "ยังไม่พอสุ่ม · วางนิ้วเพิ่มอีก",
    );
  });

  it("adds desktop mouse markers on empty space and removes the nearest marker within 32 CSS pixels", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);
    const surface = screen.getByRole("group", { name: "พื้นที่เล่น Finger Picker" });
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
    expect(
      document.querySelector(".finger-picker-side-status .finger-picker-status-copy")?.textContent,
    ).toBe("รับแล้ว 1 จุด");
  });

  it("supports keyboard marker creation and individually labelled removal controls", () => {
    const { container } = render(<FingerPickerPage onBack={vi.fn()} />);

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
    const surface = screen.getByRole("group", { name: "พื้นที่เล่น Finger Picker" });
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
      expect(
        document.querySelector(".finger-picker-mobile-status .finger-picker-status-copy")?.textContent,
      ).toBe("จิ้มพร้อมกัน แล้วกดค้างไว้");
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(document, "visibilityState", originalDescriptor);
      } else {
        Reflect.deleteProperty(document, "visibilityState");
      }
    }
  });
});
