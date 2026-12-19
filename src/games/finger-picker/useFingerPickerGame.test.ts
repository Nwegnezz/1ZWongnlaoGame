import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useFingerPickerGame } from "./useFingerPickerGame";

function addTwoContacts(addContact: ReturnType<typeof useFingerPickerGame>["result"]["current"]["addContact"]) {
  addContact({ id: "touch-1", x: 0.25, y: 0.5, source: "touch" });
  addContact({ id: "touch-2", x: 0.75, y: 0.5, source: "touch" });
}

describe("useFingerPickerGame timers and lifecycle", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("automatically moves from the quiet period into countdown and result", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useFingerPickerGame());

    act(() => addTwoContacts(result.current.addContact));
    expect(result.current.state.stage).toBe("collecting");

    act(() => {
      vi.advanceTimersByTime(1_499);
    });
    expect(result.current.state.stage).toBe("collecting");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.state.stage).toBe("countdown");

    act(() => {
      vi.advanceTimersByTime(3_000);
    });
    expect(result.current.state.stage).toBe("result");
    expect(result.current.state.winnerId).toMatch(/^touch-/);
    expect(result.current.state.taskIndex).toBeGreaterThanOrEqual(0);
    expect(result.current.state.taskIndex).toBeLessThan(30);
  });

  it("restarts the quiet period when a new contact joins during collection", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useFingerPickerGame());

    act(() => addTwoContacts(result.current.addContact));
    act(() => {
      vi.advanceTimersByTime(1_000);
      result.current.addContact({ id: "touch-3", x: 0.5, y: 0.7, source: "touch" });
    });

    act(() => {
      vi.advanceTimersByTime(1_000);
    });
    expect(result.current.state.stage).toBe("collecting");

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.state.stage).toBe("countdown");
  });

  it("lets contacts join during countdown without extending its deadline", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useFingerPickerGame());

    act(() => addTwoContacts(result.current.addContact));
    act(() => vi.advanceTimersByTime(1_500));

    const originalDeadline = result.current.state.countdownDeadline;

    act(() => {
      vi.advanceTimersByTime(1_000);
      result.current.addContact({ id: "touch-3", x: 0.5, y: 0.3, source: "touch" });
    });

    expect(result.current.state.countdownDeadline).toBe(originalDeadline);

    act(() => vi.advanceTimersByTime(2_000));
    expect(result.current.state.stage).toBe("result");
  });

  it("does not select a winner if fewer than two contacts remain at the deadline", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useFingerPickerGame());

    act(() => addTwoContacts(result.current.addContact));
    act(() => vi.advanceTimersByTime(1_500));
    act(() => result.current.removeContact("touch-1"));

    act(() => vi.advanceTimersByTime(3_000));

    expect(result.current.state.stage).toBe("idle");
    expect(result.current.state.winnerId).toBeNull();
    expect(result.current.notice).toBe("ยังไม่พอสุ่ม · วางนิ้วเพิ่มอีก");
  });

  it("clears contacts and stale timers when the round is restarted", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useFingerPickerGame());

    act(() => addTwoContacts(result.current.addContact));
    act(() => vi.advanceTimersByTime(1_500));

    act(() => result.current.startNextRound());

    expect(result.current.state.stage).toBe("idle");
    expect(result.current.state.contacts).toEqual([]);
    expect(result.current.state.round).toBe(2);

    act(() => vi.advanceTimersByTime(5_000));
    expect(result.current.state.stage).toBe("idle");
  });
});
