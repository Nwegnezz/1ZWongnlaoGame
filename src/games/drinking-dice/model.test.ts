import { describe, expect, it } from "vitest";
import { classifyRoll, getDiceTotal, getHiLoLabel, rollSingleDie, rollThreeDice } from "./model";
import { getRuleForRoll } from "./rules";

describe("drinking-dice model", () => {
  it("rolls values strictly within 1..6 across edge random samples", () => {
    expect(rollSingleDie(() => 0)).toBe(1);
    expect(rollSingleDie(() => 0.1666)).toBe(1);
    expect(rollSingleDie(() => 0.5)).toBe(4);
    expect(rollSingleDie(() => 0.999999)).toBe(6);
    expect(rollSingleDie(() => 1.5)).toBe(6);
    expect(rollSingleDie(() => -0.5)).toBe(1);
  });

  it("rolls exactly three dice with deterministic injected rng", () => {
    const seq = [0, 0.5, 0.99];
    let i = 0;
    const roll = rollThreeDice(() => seq[i++]);
    expect(roll).toEqual([1, 4, 6]);
    expect(getDiceTotal(roll)).toBe(11);
  });

  it("classifies triples with highest priority", () => {
    const res1 = classifyRoll([1, 1, 1]);
    expect(res1.category).toBe("triple");
    expect(res1.matchedValue).toBe(1);
    expect(res1.hiLoLabel).toBe("ต่ำ");
    expect(getRuleForRoll(res1).badge).toBe("ตองเอี่ยว 1-1-1");

    const res6 = classifyRoll([6, 6, 6]);
    expect(res6.category).toBe("triple");
    expect(res6.matchedValue).toBe(6);
    expect(res6.hiLoLabel).toBe("สูง");
    expect(getRuleForRoll(res6).badge).toBe("ตองหก 6-6-6");
  });

  it("classifies 11 Hi-Lo ahead of pair rules", () => {
    const res = classifyRoll([5, 5, 1]);
    expect(res.total).toBe(11);
    expect(res.category).toBe("eleven-hilo");
    expect(res.hiLoLabel).toBe("11 ไฮโล");
    expect(getRuleForRoll(res).badge).toBe("11 ไฮโล");
  });

  it("classifies pairs regardless of position", () => {
    const first = classifyRoll([2, 2, 5]);
    expect(first.category).toBe("pair");
    expect(first.matchedValue).toBe(2);

    const split = classifyRoll([3, 1, 3]);
    expect(split.category).toBe("pair");
    expect(split.matchedValue).toBe(3);

    const last = classifyRoll([1, 4, 4]);
    expect(last.category).toBe("pair");
    expect(last.matchedValue).toBe(4);
  });

  it("classifies non-pair non-11 rolls as low (<=10) or high (>=12)", () => {
    const low = classifyRoll([1, 2, 4]);
    expect(low.total).toBe(7);
    expect(low.category).toBe("low");
    expect(low.hiLoLabel).toBe("ต่ำ");
    expect(getRuleForRoll(low).badge).toBe("ต่ำ · 7 แต้ม");

    const high = classifyRoll([4, 5, 6]);
    expect(high.total).toBe(15);
    expect(high.category).toBe("high");
    expect(high.hiLoLabel).toBe("สูง");
    expect(getRuleForRoll(high).badge).toBe("สูง · 15 แต้ม");
  });

  it("labels Hi-Lo buckets correctly across all totals 3..18", () => {
    for (let t = 3; t <= 10; t += 1) {
      expect(getHiLoLabel(t)).toBe("ต่ำ");
    }
    expect(getHiLoLabel(11)).toBe("11 ไฮโล");
    for (let t = 12; t <= 18; t += 1) {
      expect(getHiLoLabel(t)).toBe("สูง");
    }
  });
});
