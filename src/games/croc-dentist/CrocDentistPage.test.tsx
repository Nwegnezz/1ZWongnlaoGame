import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CrocDentistPage } from "./CrocDentistPage";

const feedbackMocks = vi.hoisted(() => ({
  unlockAudio: vi.fn(() => Promise.resolve(true)),
  playCrocDentistSafeTooth: vi.fn(),
  playCrocDentistJawSnap: vi.fn(),
}));

vi.mock("../../feedback/FeedbackProvider", () => ({
  useGameFeedback: () => feedbackMocks,
}));

describe("CrocDentistPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it("renders default 10 teeth, marks safe tooth pressed, and snaps on trap tooth", () => {
    // floor(0.21 * 10) = 2 -> trap is tooth #3 (index 2)
    const randomSpy = vi.spyOn(Math, "random").mockReturnValueOnce(0.21).mockReturnValueOnce(0);
    const onBack = vi.fn();
    render(<CrocDentistPage onBack={onBack} />);

    expect(screen.getByText("เหลือ 10 ซี่")).toBeTruthy();
    expect(randomSpy).toHaveBeenCalledTimes(1);

    const safeTooth = screen.getByRole("button", { name: "ซี่ที่ 1" });
    fireEvent.click(safeTooth);
    expect((safeTooth as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText("เหลือ 9 ซี่")).toBeTruthy();
    expect(feedbackMocks.unlockAudio).toHaveBeenCalledOnce();
    expect(feedbackMocks.playCrocDentistSafeTooth).toHaveBeenCalledOnce();
    expect(feedbackMocks.playCrocDentistJawSnap).not.toHaveBeenCalled();
    expect(randomSpy).toHaveBeenCalledTimes(1);

    const trapTooth = screen.getByRole("button", { name: "ซี่ที่ 3" });
    fireEvent.click(trapTooth);
    expect(screen.getByText("งับแล้ว!")).toBeTruthy();
    expect(screen.getByText("ซี่ที่ 3 · กับดัก!")).toBeTruthy();
    expect(screen.getByText("โดนงับเต็มเขี้ยว!")).toBeTruthy();
    expect(randomSpy).toHaveBeenCalledTimes(2);
    expect(feedbackMocks.unlockAudio).toHaveBeenCalledTimes(2);
    expect(feedbackMocks.playCrocDentistSafeTooth).toHaveBeenCalledOnce();
    expect(feedbackMocks.playCrocDentistJawSnap).toHaveBeenCalledOnce();

    // Further teeth are disabled and the selected penalty stays unchanged.
    expect((screen.getByRole("button", { name: "ซี่ที่ 2" }) as HTMLButtonElement).disabled).toBe(true);
    expect((trapTooth as HTMLButtonElement).disabled).toBe(true);
    expect(randomSpy).toHaveBeenCalledTimes(2);

    // Replay resets teeth and counter.
    fireEvent.click(screen.getByRole("button", { name: "เล่นรอบใหม่" }));
    expect(screen.getByText("เหลือ 10 ซี่")).toBeTruthy();
    expect(feedbackMocks.playCrocDentistSafeTooth).toHaveBeenCalledOnce();
    expect(feedbackMocks.playCrocDentistJawSnap).toHaveBeenCalledOnce();
  });

  it("switches tooth count directly using jaw-size buttons without asking for player count", () => {
    render(<CrocDentistPage onBack={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "16 ซี่" }));
    expect(screen.getByText("เหลือ 16 ซี่")).toBeTruthy();
    expect(feedbackMocks.playCrocDentistSafeTooth).not.toHaveBeenCalled();
    expect(feedbackMocks.playCrocDentistJawSnap).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "ซี่ที่ 16" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "8 ซี่" }));
    expect(screen.getByText("เหลือ 8 ซี่")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "ซี่ที่ 9" })).toBeNull();
  });

  it("renders the approved tooth counts without changing the game setup model", () => {
    render(<CrocDentistPage onBack={vi.fn()} />);

    for (const count of [8, 10, 12, 16]) {
      fireEvent.click(screen.getByRole("button", { name: `${count} ซี่` }));
      expect(screen.getAllByRole("button", { name: /^ซี่ที่ / })).toHaveLength(count);
      expect(screen.getByText(`เหลือ ${count} ซี่`)).toBeTruthy();
    }
  });

  it("calls onBack when the back button is clicked", () => {
    const onBack = vi.fn();
    render(<CrocDentistPage onBack={onBack} />);

    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
