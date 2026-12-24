import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  loadWheelEntries,
  saveWheelEntries,
  SPIN_WHEEL_STORAGE_KEY
} from "./storage";

describe("Spin Wheel local storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("saves and restores a valid option list on the same device", () => {
    const entries = ["ดื่มน้ำ", "รอดตัว", "เลือกเพื่อน"];
    expect(saveWheelEntries(entries)).toBe(true);
    expect(loadWheelEntries()).toEqual({ entries, storageAvailable: true });
  });

  it("does not overwrite a valid saved list with incomplete or duplicate entries", () => {
    const saved = ["หนึ่ง", "สอง"];
    expect(saveWheelEntries(saved)).toBe(true);
    expect(saveWheelEntries(["หนึ่ง", ""])).toBe(false);
    expect(saveWheelEntries(["หนึ่ง", "หนึ่ง"])).toBe(false);
    expect(loadWheelEntries().entries).toEqual(saved);
  });

  it("ignores invalid or corrupted stored data", () => {
    window.localStorage.setItem(SPIN_WHEEL_STORAGE_KEY, "{not-json");
    expect(loadWheelEntries()).toEqual({ entries: [], storageAvailable: true });
  });

  it("keeps the game usable when writes are unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage quota exceeded", "QuotaExceededError");
    });
    expect(saveWheelEntries(["หนึ่ง", "สอง"])).toBe(false);
  });

  it("reports unavailable storage when reads throw", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Storage is blocked", "SecurityError");
    });
    expect(loadWheelEntries()).toEqual({ entries: [], storageAvailable: false });
  });
});
