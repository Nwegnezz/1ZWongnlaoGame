import { describe, expect, it } from "vitest";
import { FINGER_PICKER_TASKS, getFingerPickerTask, selectFingerPickerTaskIndex } from "./tasks";

describe("Finger Picker approved task bank", () => {
  it("contains exactly the 12 Owner-confirmed tasks in the current source bank", () => {
    expect(FINGER_PICKER_TASKS).toHaveLength(12);
    expect(FINGER_PICKER_TASKS.every((task) => task.trim().length > 0)).toBe(true);
  });

  it("preserves the current Owner-edited wording for task 11", () => {
    expect(FINGER_PICKER_TASKS[10]).toBe(
      "ซวยแบบคลาสสิก ดื่มรวดเดียวครึ่งแก้ว แล้วห้ามกินกับแกล้มจนกว่าจะผ่านไป 1 รอบ",
    );
  });

  it("returns valid task text and rejects an out-of-range index", () => {
    expect(getFingerPickerTask(0)).toBe(FINGER_PICKER_TASKS[0]);
    expect(getFingerPickerTask(11)).toBe(FINGER_PICKER_TASKS[11]);
    expect(() => getFingerPickerTask(-1)).toThrow(RangeError);
    expect(() => getFingerPickerTask(12)).toThrow(RangeError);
  });

  it("selects with replacement, including an immediate repeated task", () => {
    expect(selectFingerPickerTaskIndex(() => 0.5)).toBe(6);
    expect(selectFingerPickerTaskIndex(() => 0.5)).toBe(6);
  });
});
