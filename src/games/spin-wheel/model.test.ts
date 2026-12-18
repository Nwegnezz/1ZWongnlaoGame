import { describe, expect, it } from "vitest";
import {
  getWheelEntryGraphemeCount,
  getWheelTargetRotation,
  normalizeWheelEntry,
  selectWheelWinnerIndex,
  validateWheelEntries
} from "./model";

describe("Spin Wheel entry validation", () => {
  it("counts Thai grapheme clusters, including combining marks and preposed vowels", () => {
    expect(getWheelEntryGraphemeCount("กี่")).toBe(1);
    expect(getWheelEntryGraphemeCount("เก่ง")).toBe(3);
    expect(getWheelEntryGraphemeCount("สวัสดี")).toBe(4);
  });

  it("allows exactly 40 graphemes and rejects 41", () => {
    expect(validateWheelEntries(["ก".repeat(40), "ข"]).valid).toBe(true);
    expect(validateWheelEntries(["ก".repeat(41), "ข"]).errors[0]).toBe("ยาวเกิน 40 ตัวอักษร");
  });

  it("requires at least two non-empty unique entries", () => {
    expect(validateWheelEntries(["หนึ่ง"]).hasTooFewEntries).toBe(true);
    expect(validateWheelEntries(["หนึ่ง", ""]).errors[1]).toBe("กรุณาใส่ตัวเลือก");
    expect(validateWheelEntries(["หนึ่ง", "สอง"]).valid).toBe(true);
  });

  it("rejects duplicate entries after trimming and Unicode normalization", () => {
    expect(normalizeWheelEntry("  cafe\u0301  ")).toBe("café");
    const result = validateWheelEntries(["คาเฟ่", " คาเฟ่ "]);
    expect(result.valid).toBe(false);
    expect(result.errors[1]).toBe("ตัวเลือกนี้ซ้ำกับรายการก่อนหน้า");
  });
});

describe("Spin Wheel selection", () => {
  it("selects the first and last possible indexes deterministically", () => {
    expect(selectWheelWinnerIndex(8, () => 0)).toBe(0);
    expect(selectWheelWinnerIndex(8, () => 0.999999)).toBe(7);
  });

  it("rejects empty wheels and invalid random values", () => {
    expect(() => selectWheelWinnerIndex(0)).toThrow(RangeError);
    expect(() => selectWheelWinnerIndex(2, () => 1)).toThrow(RangeError);
  });

  it("rotates the selected segment center to the fixed top pointer", () => {
    for (let count = 2; count <= 120; count += 1) {
      for (const winnerIndex of [0, Math.floor(count / 2), count - 1]) {
        const target = getWheelTargetRotation(725, winnerIndex, count);
        const center = ((target + ((winnerIndex + 0.5) * 360 / count)) % 360 + 360) % 360;
        expect(Math.min(center, 360 - center)).toBeLessThan(1e-8);
      }
    }
  });

  it("allows the same option to be selected repeatedly", () => {
    expect(selectWheelWinnerIndex(3, () => 0.5)).toBe(1);
    expect(selectWheelWinnerIndex(3, () => 0.5)).toBe(1);
  });
});
