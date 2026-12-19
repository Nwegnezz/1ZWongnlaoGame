import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useFingerPickerGame, type FingerPickerGameController } from "./useFingerPickerGame";

function addTwoContacts(addContact: FingerPickerGameController["addContact"]) {
  addContact({ id: "touch-1", x: 0.25, y: 0.5, source: "touch" });
  addContact({ id: "touch-2", x: 0.75, y: 0.5, source: "touch" });
}

describe("useFingerPickerGame timers and lifecycle", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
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

  it("starts countdown from the expired quiet deadline before accepting a late join", () => {
    vi.useFakeTimers();
    let now = 0;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(Math, "random").mockReturnValue(0.999999);

    const { result } = renderHook(() => useFingerPickerGame());
    act(() => addTwoContacts(result.current.addContact));

    const quietDeadline = result.current.state.quietDeadline ?? 0;
    now = quietDeadline + 500;
    act(() => {
      result.current.addContact({
        id: "joined-during-countdown",
        x: 0.5,
        y: 0.25,
        source: "touch",
      });
    });

    expect(result.current.state.stage).toBe("countdown");
    expect(result.current.state.contacts).toHaveLength(3);
    expect(result.current.state.countdownDeadline).toBe(
      quietDeadline + 3_000,
    );

    now = (result.current.state.countdownDeadline ?? 0) + 1;
    act(() => {
      result.current.addContact({
        id: "after-countdown-deadline",
        x: 0.5,
        y: 0.75,
        source: "touch",
      });
    });

    expect(result.current.state.stage).toBe("result");
    expect(result.current.state.contacts.map((contact) => contact.id)).toEqual([
      "touch-1",
      "touch-2",
      "joined-during-countdown",
    ]);
    expect(result.current.state.winnerId).toBe("joined-during-countdown");
  });

  it("locks the eligible pool before accepting an event after a delayed deadline callback", () => {
    vi.useFakeTimers();
    let now = 0;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(Math, "random").mockReturnValue(0.999999);

    const { result } = renderHook(() => useFingerPickerGame());
    act(() => addTwoContacts(result.current.addContact));

    now = 1_500;
    act(() => vi.advanceTimersByTime(1_500));
    expect(result.current.state.stage).toBe("countdown");

    now = 4_501;
    act(() => {
      result.current.addContact({
        id: "late-joiner",
        x: 0.5,
        y: 0.25,
        source: "touch",
      });
    });

    expect(result.current.state.stage).toBe("result");
    expect(result.current.state.contacts.map((contact) => contact.id)).toEqual([
      "touch-1",
      "touch-2",
    ]);
    expect(result.current.state.winnerId).toBe("touch-2");
  });

  it("does not let a lift processed after the deadline remove an eligible contact", () => {
    vi.useFakeTimers();
    let now = 0;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(Math, "random").mockReturnValue(0);

    const { result } = renderHook(() => useFingerPickerGame());
    act(() => addTwoContacts(result.current.addContact));

    now = 1_500;
    act(() => vi.advanceTimersByTime(1_500));
    expect(result.current.state.stage).toBe("countdown");

    now = 4_501;
    act(() => result.current.removeContact("touch-1"));

    expect(result.current.state.stage).toBe("result");
    expect(result.current.state.contacts.map((contact) => contact.id)).toEqual([
      "touch-1",
      "touch-2",
    ]);
    expect(result.current.state.winnerId).toBe("touch-1");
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
