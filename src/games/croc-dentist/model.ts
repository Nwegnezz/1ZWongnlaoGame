export const TOOTH_COUNT_OPTIONS = [8, 10, 12, 16] as const;

export type ToothCount = (typeof TOOTH_COUNT_OPTIONS)[number];

export const DEFAULT_TOOTH_COUNT: ToothCount = 10;

export type CrocStage = "playing" | "snapped";

export type CrocRoundState = {
  toothCount: ToothCount;
  trapIndex: number;
  pressedIndices: number[];
  stage: CrocStage;
  snappedIndex: number | null;
};

export function pickTrapIndex(toothCount: ToothCount, random: () => number = Math.random): number {
  const sample = random();
  const clamped = Math.min(Math.max(Number.isFinite(sample) ? sample : 0, 0), 0.999999999);
  return Math.floor(clamped * toothCount);
}

export function createCrocRound(
  toothCount: ToothCount = DEFAULT_TOOTH_COUNT,
  random: () => number = Math.random,
): CrocRoundState {
  return {
    toothCount,
    trapIndex: pickTrapIndex(toothCount, random),
    pressedIndices: [],
    stage: "playing",
    snappedIndex: null,
  };
}

export function pressTooth(state: CrocRoundState, toothIndex: number): CrocRoundState {
  if (state.stage !== "playing") {
    return state;
  }

  if (toothIndex < 0 || toothIndex >= state.toothCount) {
    return state;
  }

  if (state.pressedIndices.includes(toothIndex)) {
    return state;
  }

  const nextPressed = [...state.pressedIndices, toothIndex];

  if (toothIndex === state.trapIndex) {
    return {
      ...state,
      pressedIndices: nextPressed,
      stage: "snapped",
      snappedIndex: toothIndex,
    };
  }

  return {
    ...state,
    pressedIndices: nextPressed,
  };
}

export function getRemainingTeethCount(state: CrocRoundState): number {
  return Math.max(0, state.toothCount - state.pressedIndices.length);
}
