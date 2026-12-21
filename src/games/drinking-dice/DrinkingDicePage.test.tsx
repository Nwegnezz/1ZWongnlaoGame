import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DrinkingDicePage } from "./DrinkingDicePage";

describe("DrinkingDicePage", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders the ready state and rolls three dice when the tray is tapped", () => {
    vi.useFakeTimers();
    const randomSpy = vi
      .spyOn(Math, "random")
      .mockReturnValueOnce(0.1) // 1
      .mockReturnValueOnce(0.1) // 1
      .mockReturnValueOnce(0.1); // 1 -> ตองเอี่ยว

    const onBack = vi.fn();
    render(<DrinkingDicePage onBack={onBack} />);

    expect(screen.getByText("แตะถาดเริ่มเกมได้เลย")).toBeTruthy();

    const tray = screen.getByRole("button", { name: "แตะเพื่อทอยลูกเต๋า 3 ลูก" });
    fireEvent.click(tray);

    expect(screen.getByText("รอลุ้นลูกสุดท้าย…")).toBeTruthy();
    expect((tray as HTMLButtonElement).disabled).toBe(true);

    // Extra tap while rolling should be ignored
    fireEvent.click(tray);
    expect(randomSpy).toHaveBeenCalledTimes(3);

    act(() => {
      vi.advanceTimersByTime(1700);
    });

    expect(screen.getByText("ตองเอี่ยว 1-1-1")).toBeTruthy();
    expect(screen.getByText("ซวยรับจบ")).toBeTruthy();
    expect(screen.getByRole("button", { name: "แตะเพื่อทอยลูกเต๋าอีกครั้ง" })).toBeTruthy();
  });

  it("invokes onBack when the back button is clicked", () => {
    const onBack = vi.fn();
    render(<DrinkingDicePage onBack={onBack} />);

    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
