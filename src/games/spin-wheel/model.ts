export const MAX_WHEEL_ENTRY_GRAPHEMES = 40;

export const SPIN_DURATION_MS = 15_000;
export const SPIN_EXTRA_TURNS = 12;
export const SPIN_FALLBACK_GRACE_MS = 250;
export const RESULT_REVEAL_DELAY_MS = 1_000;
export const WHEEL_TICK_FULL_SPEED_DEGREES_PER_SECOND = 500;

export type WheelEntryValidation = {
  valid: boolean;
  errors: Array<string | null>;
  validCount: number;
  hasTooFewEntries: boolean;
};

const graphemeSegmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter("th", { granularity: "grapheme" })
    : null;

const THAI_PREPOSED_VOWELS = new Set(["เ", "แ", "โ", "ใ", "ไ"]);
const THAI_TRAILING_VOWELS = new Set(["ะ", "า", "ำ", "ๅ"]);

function countVisibleGraphemes(segments: string[]): number {
  const mergedSegments: string[] = [];

  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index];
    const nextSegment = segments[index + 1];
    const nextHasThaiConsonant = nextSegment ? /[ก-ฮ]/u.test(nextSegment) : false;

    if (THAI_PREPOSED_VOWELS.has(segment) && nextSegment && nextHasThaiConsonant) {
      mergedSegments.push(segment + nextSegment);
      index += 1;
      continue;
    }

    const previousIndex = mergedSegments.length - 1;
    const previousHasThaiConsonant =
      previousIndex >= 0 && /[ก-ฮ]/u.test(mergedSegments[previousIndex]);

    if (THAI_TRAILING_VOWELS.has(segment) && previousHasThaiConsonant) {
      mergedSegments[previousIndex] += segment;
      continue;
    }

    mergedSegments.push(segment);
  }

  return mergedSegments.length;
}

function fallbackGraphemeSegments(value: string): string[] {
  const codePoints = Array.from(value);
  const segments: string[] = [];
  let current = "";
  let joinNext = false;
  let regionalIndicatorCount = 0;

  for (const character of codePoints) {
    const codePoint = character.codePointAt(0) ?? 0;
    const isMark = /\p{Mark}/u.test(character);
    const isVariationSelector =
      (codePoint >= 0xfe00 && codePoint <= 0xfe0f) ||
      (codePoint >= 0xe0100 && codePoint <= 0xe01ef);
    const isEmojiModifier = codePoint >= 0x1f3fb && codePoint <= 0x1f3ff;
    const isJoiner = codePoint === 0x200d;
    const isRegionalIndicator = codePoint >= 0x1f1e6 && codePoint <= 0x1f1ff;

    if (!current) {
      current = character;
    } else if (isMark || isVariationSelector || isEmojiModifier || isJoiner || joinNext) {
      current += character;
    } else if (isRegionalIndicator && regionalIndicatorCount % 2 === 1) {
      current += character;
    } else {
      segments.push(current);
      current = character;
    }

    if (isRegionalIndicator) regionalIndicatorCount += 1;
    else if (!isMark && !isVariationSelector) regionalIndicatorCount = 0;

    joinNext = isJoiner;
  }

  if (current) segments.push(current);
  return segments;
}

export function getWheelEntryGraphemeCount(value: string): number {
  const segments = graphemeSegmenter
    ? Array.from(graphemeSegmenter.segment(value), (part) => part.segment)
    : fallbackGraphemeSegments(value);

  return countVisibleGraphemes(segments);
}

const BULLET_PREFIX_PATTERN = /^\s*(?:(?:\d+\s*[.)、:])|[-*•‣▪◦–—])\s*/u;

export function parseWheelBulkEntries(value: string): string[] {
  return value
    .split(/\r\n?|\n/u)
    .map((line) => normalizeWheelEntry(line.replace(BULLET_PREFIX_PATTERN, "")))
    .filter((line) => line.length > 0);
}

export function normalizeWheelEntry(value: string): string {
  return value.trim().normalize("NFC");
}

export function validateWheelEntries(entries: string[]): WheelEntryValidation {
  const errors: Array<string | null> = [];
  const seen = new Set<string>();
  let validCount = 0;

  for (const value of entries) {
    const normalized = normalizeWheelEntry(value);

    if (!normalized) {
      errors.push("กรุณาใส่ตัวเลือก");
      continue;
    }

    if (getWheelEntryGraphemeCount(normalized) > MAX_WHEEL_ENTRY_GRAPHEMES) {
      errors.push("ยาวเกิน 40 ตัวอักษร");
      continue;
    }

    if (seen.has(normalized)) {
      errors.push("ตัวเลือกนี้ซ้ำกับรายการก่อนหน้า");
      continue;
    }

    seen.add(normalized);
    validCount += 1;
    errors.push(null);
  }

  const hasTooFewEntries = entries.length < 2 || validCount < 2;
  return {
    valid: !hasTooFewEntries && errors.every((error) => error === null),
    errors,
    validCount,
    hasTooFewEntries,
  };
}

export function selectWheelWinnerIndex(
  entryCount: number,
  random: () => number = Math.random,
): number {
  if (!Number.isInteger(entryCount) || entryCount < 1) {
    throw new RangeError("A wheel requires at least one entry to select a winner.");
  }

  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("The random source must return a number in the range [0, 1).");
  }

  return Math.floor(value * entryCount);
}

export function getWheelTargetRotation(
  currentRotation: number,
  winnerIndex: number,
  entryCount: number,
  extraTurns = SPIN_EXTRA_TURNS,
): number {
  if (!Number.isFinite(currentRotation)) {
    throw new RangeError("Current wheel rotation must be finite.");
  }
  if (!Number.isInteger(entryCount) || entryCount < 2) {
    throw new RangeError("A wheel requires at least two entries.");
  }
  if (!Number.isInteger(winnerIndex) || winnerIndex < 0 || winnerIndex >= entryCount) {
    throw new RangeError("Winner index is outside the wheel entry range.");
  }
  if (!Number.isInteger(extraTurns) || extraTurns < 1) {
    throw new RangeError("The wheel must complete at least one full turn.");
  }

  const segmentAngle = 360 / entryCount;
  const winnerCenterAngle = (winnerIndex + 0.5) * segmentAngle;
  const currentNormalized = ((currentRotation % 360) + 360) % 360;
  const alignment = (360 - winnerCenterAngle - currentNormalized + 720) % 360;

  return currentRotation + extraTurns * 360 + alignment;
}

/** Counts wheel segment boundaries crossed during an observed clockwise rotation. */
export function countWheelSegmentBoundariesCrossed(
  previousRotation: number,
  nextRotation: number,
  entryCount: number,
): number {
  if (
    !Number.isFinite(previousRotation) ||
    !Number.isFinite(nextRotation) ||
    nextRotation <= previousRotation ||
    !Number.isInteger(entryCount) ||
    entryCount < 2
  ) {
    return 0;
  }

  const segmentAngle = 360 / entryCount;
  const previousBoundary = Math.floor((previousRotation + 1e-8) / segmentAngle);
  const nextBoundary = Math.floor((nextRotation + 1e-8) / segmentAngle);
  return Math.max(0, nextBoundary - previousBoundary);
}
