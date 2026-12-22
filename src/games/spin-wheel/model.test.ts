import { describe, expect, it } from "vitest";
import {
  countWheelSegmentBoundariesCrossed,
  getWheelEntryGraphemeCount,
  getWheelTargetRotation,
  normalizeWheelEntry,
  parseWheelBulkEntries,
  RESULT_REVEAL_DELAY_MS,
  selectWheelWinnerIndex,
  SPIN_DURATION_MS,
  SPIN_EXTRA_TURNS,
  SPIN_FALLBACK_GRACE_MS,
  validateWheelEntries,
  WHEEL_TICK_FULL_SPEED_DEGREES_PER_SECOND,
} from "./model";

describe("Spin Wheel timing and feedback tuning", () => {
  it("uses a 15-second decelerating spin and a 1-second result reveal hold", () => {
    expect(SPIN_DURATION_MS).toBe(15_000);
    expect(SPIN_EXTRA_TURNS).toBe(12);
    expect(RESULT_REVEAL_DELAY_MS).toBe(1_000);
    expect(SPIN_FALLBACK_GRACE_MS).toBe(250);
  });

  it("normalizes measured wheel speed against the expected 500 degrees per second", () => {
    expect(WHEEL_TICK_FULL_SPEED_DEGREES_PER_SECOND).toBe(500);
  });
});

describe("Spin Wheel entry validation", () => {
  it("counts Thai grapheme clusters, including combining marks and preposed vowels", () => {
    expect(getWheelEntryGraphemeCount("กี่")).toBe(1);
    expect(getWheelEntryGraphemeCount("เก่ง")).toBe(2);
    expect(getWheelEntryGraphemeCount("กา")).toBe(1);
    expect(getWheelEntryGraphemeCount("กะ")).toBe(1);
    expect(getWheelEntryGraphemeCount("เกา")).toBe(1);
    expect(getWheelEntryGraphemeCount("ใคร")).toBe(2);
    expect(getWheelEntryGraphemeCount("ไก่")).toBe(1);
    expect(getWheelEntryGraphemeCount("สวัสดี")).toBe(4);
  });

  it("allows exactly 40 visible Thai graphemes and rejects 41", () => {
    expect(validateWheelEntries(["ก".repeat(40), "ข"]).valid).toBe(true);
    expect(validateWheelEntries(["ก".repeat(41), "ข"]).errors[0]).toBe("ยาวเกิน 40 ตัวอักษร");
    expect(getWheelEntryGraphemeCount("เก่ง".repeat(20))).toBe(40);
    expect(getWheelEntryGraphemeCount("เก่ง".repeat(21))).toBe(42);
    expect(validateWheelEntries(["เก่ง".repeat(20), "ข"]).valid).toBe(true);
    expect(validateWheelEntries(["เก่ง".repeat(21), "ข"]).errors[0]).toBe("ยาวเกิน 40 ตัวอักษร");
  });

  it("splits bulk text by newlines, skips blank lines and strips list prefixes", () => {
    expect(
      parseWheelBulkEntries("1. ดื่ม 1 อึก\r\n2) คนซ้ายมือดื่ม 2 อึก\n\n- เลือกเพื่อนมาดื่มด้วย\n• ทั้งวงยกแก้ว"),
    ).toEqual(["ดื่ม 1 อึก", "คนซ้ายมือดื่ม 2 อึก", "เลือกเพื่อนมาดื่มด้วย", "ทั้งวงยกแก้ว"]);
  });

  it("does not split words or punctuation inside a task", () => {
    expect(parseWheelBulkEntries("เลือกเพื่อน 1 คน - แล้วให้ดื่ม\nรอดตัว!")).toEqual([
      "เลือกเพื่อน 1 คน - แล้วให้ดื่ม",
      "รอดตัว!",
    ]);
  });

  it("returns no entries for blank-only pasted text", () => {
    expect(parseWheelBulkEntries("\n  \n\n")).toEqual([]);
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
        const center = (((target + ((winnerIndex + 0.5) * 360) / count) % 360) + 360) % 360;
        expect(Math.min(center, 360 - center)).toBeLessThan(1e-8);
      }
    }
  });

  it("uses twelve complete turns before final pointer alignment by default", () => {
    const currentRotation = 725;
    const targetRotation = getWheelTargetRotation(currentRotation, 1, 8);
    const travelledDegrees = targetRotation - currentRotation;

    expect(travelledDegrees).toBeGreaterThanOrEqual(SPIN_EXTRA_TURNS * 360);
    expect(travelledDegrees).toBeLessThan((SPIN_EXTRA_TURNS + 1) * 360);
  });

  it("allows the same option to be selected repeatedly", () => {
    expect(selectWheelWinnerIndex(3, () => 0.5)).toBe(1);
    expect(selectWheelWinnerIndex(3, () => 0.5)).toBe(1);
  });
});

describe("Spin Wheel audio boundary tracking", () => {
  it("counts boundaries crossed by the observed clockwise rotation", () => {
    expect(countWheelSegmentBoundariesCrossed(10, 100, 4)).toBe(1);
    expect(countWheelSegmentBoundariesCrossed(10, 280, 4)).toBe(3);
    expect(countWheelSegmentBoundariesCrossed(359, 361, 4)).toBe(1);
  });

  it("does not invent ticks while stationary, moving backwards or with invalid geometry", () => {
    expect(countWheelSegmentBoundariesCrossed(90, 90, 4)).toBe(0);
    expect(countWheelSegmentBoundariesCrossed(180, 90, 4)).toBe(0);
    expect(countWheelSegmentBoundariesCrossed(0, 360, 1)).toBe(0);
  });

  it("handles dense wheels and multiple crossings in one sampled frame", () => {
    expect(countWheelSegmentBoundariesCrossed(0, 12, 120)).toBe(4);
    expect(countWheelSegmentBoundariesCrossed(720, 750, 12)).toBe(1);
  });
});
