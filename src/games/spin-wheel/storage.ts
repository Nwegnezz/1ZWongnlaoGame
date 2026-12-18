import { normalizeWheelEntry, validateWheelEntries } from "./model";

export const SPIN_WHEEL_STORAGE_KEY = "1z:spin-wheel:entries:v1";

export type LoadedWheelEntries = {
  entries: string[];
  storageAvailable: boolean;
};

export function loadWheelEntries(): LoadedWheelEntries {
  let stored: string | null;

  try {
    stored = window.localStorage.getItem(SPIN_WHEEL_STORAGE_KEY);
  } catch {
    return { entries: [], storageAvailable: false };
  }

  if (!stored) return { entries: [], storageAvailable: true };

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    return { entries: [], storageAvailable: true };
  }

  if (!Array.isArray(parsed) || !parsed.every((entry) => typeof entry === "string")) {
    return { entries: [], storageAvailable: true };
  }

  const entries = parsed.map(normalizeWheelEntry);
  if (!validateWheelEntries(entries).valid) {
    return { entries: [], storageAvailable: true };
  }

  return { entries, storageAvailable: true };
}

export function saveWheelEntries(entries: string[]): boolean {
  const normalized = entries.map(normalizeWheelEntry);
  if (!validateWheelEntries(normalized).valid) return false;

  try {
    window.localStorage.setItem(SPIN_WHEEL_STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}
