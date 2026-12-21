import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CrocDentistPage } from "./CrocDentistPage";

describe("CrocDentistPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders default 10 teeth, marks safe tooth pressed, and snaps on trap tooth", () => {
    // floor(0.21 * 10) = 2 -> trap is tooth #3 (index 2)
    vi.spyOn(Math, "random").mockReturnValueOnce(0.21).mockReturnValueOnce(0);

    const onBack = vi.fn();
    render(<CrocDentistPage onBack={onBack} />);

    expect(screen.getByText("เหลือ 10 ซี่")).toBeTruthy();

    const safeTooth = screen.getByRole("button", { name: "ซี่ที่ 1" });
    fireEvent.click(safeTooth);
    expect((safeTooth as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText("เหลือ 9 ซี่")).toBeTruthy();

    const trapTooth = screen.getByRole("button", { name: "ซี่ที่ 3" });
    fireEvent.click(trapTooth);
    expect(screen.getByText("งับแล้ว!")).toBeTruthy();
    expect(screen.getByText("ซี่ที่ 3 · กับดัก!")).toBeTruthy();
    expect(screen.getByText("โดนงับเต็มเขี้ยว!")).toBeTruthy();

    // Replay resets teeth and counter
    fireEvent.click(screen.getByRole("button", { name: "เล่นรอบใหม่" }));
    expect(screen.getByText("เหลือ 10 ซี่")).toBeTruthy();
  });

  it("switches tooth count directly using jaw-size buttons without asking for player count", () => {
    render(<CrocDentistPage onBack={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "16 ซี่" }));
    expect(screen.getByText("เหลือ 16 ซี่")).toBeTruthy();
    expect(screen.getByRole("button", { name: "ซี่ที่ 16" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "8 ซี่" }));
    expect(screen.getByText("เหลือ 8 ซี่")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "ซี่ที่ 9" })).toBeNull();
  });

  it("calls onBack when the back button is clicked", () => {
    const onBack = vi.fn();
    render(<CrocDentistPage onBack={onBack} />);

    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
