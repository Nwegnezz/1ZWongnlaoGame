export type DieValue = 1 | 2 | 3 | 4 | 5 | 6;

export type DiceRoll = readonly [DieValue, DieValue, DieValue];

export type RollCategory = "triple" | "eleven-hilo" | "pair" | "high" | "low";

export type RollClassification = {
  dice: DiceRoll;
  total: number;
  category: RollCategory;
  /** Defined when category is "triple" or "pair". */
  matchedValue?: DieValue;
  /** "สูง" (12-18), "ต่ำ" (3-10), or "11 ไฮโล" (11). */
  hiLoLabel: "ต่ำ" | "11 ไฮโล" | "สูง";
};

export function rollSingleDie(random: () => number = Math.random): DieValue {
  const sample = random();
  const clamped = Math.min(Math.max(Number.isFinite(sample) ? sample : 0, 0), 0.999999999);
  return (Math.floor(clamped * 6) + 1) as DieValue;
}

export function rollThreeDice(random: () => number = Math.random): DiceRoll {
  return [rollSingleDie(random), rollSingleDie(random), rollSingleDie(random)];
}

export function getDiceTotal(dice: DiceRoll): number {
  return dice[0] + dice[1] + dice[2];
}

export function getHiLoLabel(total: number): "ต่ำ" | "11 ไฮโล" | "สูง" {
  if (total === 11) return "11 ไฮโล";
  return total >= 12 ? "สูง" : "ต่ำ";
}

export function classifyRoll(dice: DiceRoll): RollClassification {
  const [a, b, c] = dice;
  const total = getDiceTotal(dice);
  const hiLoLabel = getHiLoLabel(total);

  if (a === b && b === c) {
    return {
      dice,
      total,
      category: "triple",
      matchedValue: a,
      hiLoLabel,
    };
  }

  if (total === 11) {
    return {
      dice,
      total,
      category: "eleven-hilo",
      hiLoLabel,
    };
  }

  if (a === b || a === c) {
    return {
      dice,
      total,
      category: "pair",
      matchedValue: a,
      hiLoLabel,
    };
  }

  if (b === c) {
    return {
      dice,
      total,
      category: "pair",
      matchedValue: b,
      hiLoLabel,
    };
  }

  return {
    dice,
    total,
    category: total >= 12 ? "high" : "low",
    hiLoLabel,
  };
}
