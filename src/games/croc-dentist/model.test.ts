import { describe, expect, it } from "vitest";
import {
  createCrocRound,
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

    // Duplicate press on the same tooth is a no-op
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
