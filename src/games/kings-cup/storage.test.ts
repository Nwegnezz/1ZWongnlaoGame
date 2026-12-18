import { beforeEach, describe, expect, it } from "vitest";
import { createKingsCupSession, drawNextCard } from "./session";
import { KINGS_CUP_STORAGE_KEY, loadKingsCupSession, saveKingsCupSession } from "./storage";

describe("King's Cup local session storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("restores the current revealed card after reload", () => {
    const session = drawNextCard(createKingsCupSession(() => 0));
    saveKingsCupSession(session);

    expect(loadKingsCupSession()).toEqual(session);
  });

  it("ignores invalid or corrupted saved state", () => {
    window.localStorage.setItem(KINGS_CUP_STORAGE_KEY, "{not-json");
    expect(loadKingsCupSession()).toBeNull();
  });
});
