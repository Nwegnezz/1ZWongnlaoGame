import { describe, expect, it } from "vitest";
import {
  createCrocDentistGameState,
  createCrocRound,
  crocDentistReducer,
  getRemainingTeethCount,
  pickTrapIndex,
  pressTooth,
  TOOTH_COUNT_OPTIONS,
} from "./model";
import { CROC_SNAP_PENALTIES, pickSnapPenalty } from "./tasks";

describe("croc-dentist model", () => {
  it("picks trap indices strictly within 0..toothCount-1", () => {
    for (const count of TOOTH_COUNT_OPTIONS) {
      expect(pickTrapIndex(count, () => 0)).toBe(0);
      expect(pickTrapIndex(count, () => -1)).toBe(0);
      expect(pickTrapIndex(count, () => 0.9999)).toBe(count - 1);
      expect(pickTrapIndex(count, () => 2)).toBe(count - 1);
    }
  });

  it("marks safe teeth as pressed and decrements remaining count", () => {
    const initial = createCrocRound(10, () => 0.95); // trap index 9
    expect(initial.trapIndex).toBe(9);
    expect(getRemainingTeethCount(initial)).toBe(10);

    const afterFirst = pressTooth(initial, 0);
    expect(afterFirst.stage).toBe("playing");
    expect(afterFirst.pressedIndices).toEqual([0]);
    expect(getRemainingTeethCount(afterFirst)).toBe(9);

    const afterDup = pressTooth(afterFirst, 0);
    expect(afterDup).toBe(afterFirst);
  });

  it("snaps immediately when the trap tooth is pressed and locks further presses", () => {
    const initial = createCrocRound(8, () => 0.26); // floor(0.26 * 8) = 2
    expect(initial.trapIndex).toBe(2);

    const snapped = pressTooth(initial, 2);
    expect(snapped.stage).toBe("snapped");
    expect(snapped.snappedIndex).toBe(2);

    const ignored = pressTooth(snapped, 0);
    expect(ignored).toBe(snapped);
  });

  it("ignores out-of-range tooth indices", () => {
    const initial = createCrocRound(12, () => 0.5);
    expect(pressTooth(initial, -1)).toBe(initial);
    expect(pressTooth(initial, 12)).toBe(initial);
  });

  it("picks snap penalties uniformly within bank bounds", () => {
    expect(pickSnapPenalty(() => 0)).toBe(CROC_SNAP_PENALTIES[0]);
    expect(pickSnapPenalty(() => 0.999)).toBe(CROC_SNAP_PENALTIES[CROC_SNAP_PENALTIES.length - 1]);
  });
});

describe("croc-dentist reducer", () => {
  it("keeps safe-tooth transitions pure and does not set a penalty", () => {
    const initial = createCrocDentistGameState(() => 0.95);
    const next = crocDentistReducer(initial, {
      type: "press-tooth",
      toothIndex: 0,
      penalty: null,
    });

    expect(next.round.pressedIndices).toEqual([0]);
    expect(next.round.stage).toBe("playing");
    expect(next.penalty).toBeNull();
    expect(initial.round.pressedIndices).toEqual([]);
  });

  it("stores the supplied penalty only when the trap tooth is pressed", () => {
    const initial = createCrocDentistGameState(() => 0.2);
    const penalty = {
      title: "โดนงับเต็มเขี้ยว!",
      description: "คนกดดื่ม 1 อึก",
    };
    const action = {
      type: "press-tooth" as const,
      toothIndex: initial.round.trapIndex,
      penalty,
    };

    const snapped = crocDentistReducer(initial, action);
    expect(snapped.round.stage).toBe("snapped");
    expect(snapped.round.snappedIndex).toBe(initial.round.trapIndex);
    expect(snapped.penalty).toEqual(penalty);

    // Replaying the same queued action cannot replace the resolved penalty.
    expect(crocDentistReducer(snapped, action)).toBe(snapped);
    expect(initial.round.stage).toBe("playing");
    expect(initial.penalty).toBeNull();
  });

  it("starts a new round and clears the previous penalty", () => {
    const initial = createCrocDentistGameState(() => 0.2);
    const snapped = crocDentistReducer(initial, {
      type: "press-tooth",
      toothIndex: initial.round.trapIndex,
      penalty: { title: "ผลลัพธ์", description: "บทลงโทษ" },
    });
    const nextRound = createCrocRound(16, () => 0.99);
    const restarted = crocDentistReducer(snapped, {
      type: "start-round",
      round: nextRound,
    });

    expect(restarted.round).toBe(nextRound);
    expect(restarted.round.toothCount).toBe(16);
    expect(restarted.round.pressedIndices).toEqual([]);
    expect(restarted.round.stage).toBe("playing");
    expect(restarted.penalty).toBeNull();
  });
});
