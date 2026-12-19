import { describe, expect, it } from "vitest";
import { FINGER_PICKER_TASKS, getFingerPickerTask, selectFingerPickerTaskIndex } from "./tasks";

describe("Finger Picker approved task bank", () => {
  it("contains exactly the 30 owner-approved tasks", () => {
    expect(FINGER_PICKER_TASKS).toHaveLength(30);
    expect(FINGER_PICKER_TASKS.every((task) => task.trim().length > 0)).toBe(true);
  });

  it("preserves the exact owner-approved wording for task 11", () => {
    expect(FINGER_PICKER_TASKS[10]).toBe("เลือกคนที่มาถึงวงเป็นคนสุดท้าย แล้วชนแก้วต้อนรับ");
  });

  it("returns valid task text and rejects an out-of-range index", () => {
    expect(getFingerPickerTask(0)).toBe(FINGER_PICKER_TASKS[0]);
    expect(getFingerPickerTask(29)).toBe(FINGER_PICKER_TASKS[29]);
    expect(() => getFingerPickerTask(-1)).toThrow(RangeError);
    expect(() => getFingerPickerTask(30)).toThrow(RangeError);
  });

  it("selects with replacement, including an immediate repeated task", () => {
    expect(selectFingerPickerTaskIndex(() => 0.5)).toBe(15);
    expect(selectFingerPickerTaskIndex(() => 0.5)).toBe(15);
  });
});
