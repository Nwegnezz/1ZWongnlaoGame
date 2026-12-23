import { describe, expect, it } from "vitest";
import { DEFAULT_MUSIC_PLAYER_STATE } from "./musicPlayerTypes";
import {
  createShuffledOrder,
  createShuffledUpcomingOrder,
  getNextTrackId,
  getPlaybackOrder,
  insertTrackAfterCurrent,
  moveTrackWithinPlaybackOrder,
  getPreviousTrackId,
  sanitizeMusicPlayerState,
} from "./musicPlayerModel";

describe("music player queue model", () => {
  it("keeps the current track first when generating a shuffled order", () => {
    const order = createShuffledOrder(["a", "b", "c", "d"], "b", () => 0);
    expect(order[0]).toBe("b");
    expect(new Set(order)).toEqual(new Set(["a", "b", "c", "d"]));
  });

  it("keeps played queue history fixed and shuffles only upcoming tracks", () => {
    const order = createShuffledUpcomingOrder(["a", "b", "c", "d"], "b", () => 0);
    expect(order.slice(0, 2)).toEqual(["a", "b"]);
    expect(new Set(order)).toEqual(new Set(["a", "b", "c", "d"]));
  });

  it("implements Previous restart after three seconds", () => {
    const state = { ...DEFAULT_MUSIC_PLAYER_STATE, queueTrackIds: ["a", "b"], currentTrackId: "b" };
    expect(getPreviousTrackId(state, 3.1)).toBe("b");
    expect(getPreviousTrackId(state, 2.9)).toBe("a");
  });

  it("implements Repeat One, All and Off", () => {
    const state = { ...DEFAULT_MUSIC_PLAYER_STATE, queueTrackIds: ["a", "b"], currentTrackId: "b" };
    expect(getNextTrackId({ ...state, repeatMode: "one" })).toBe("b");
    expect(getNextTrackId({ ...state, repeatMode: "all" })).toBe("a");
    expect(getNextTrackId({ ...state, repeatMode: "off" })).toBeNull();
  });

  it("uses shuffled order only when Shuffle is enabled", () => {
    const state = {
      ...DEFAULT_MUSIC_PLAYER_STATE,
      queueTrackIds: ["a", "b", "c"],
      shuffledOrder: ["a", "c", "b"],
      shuffleEnabled: true,
    };
    expect(getPlaybackOrder(state)).toEqual(["a", "c", "b"]);
    expect(getPlaybackOrder({ ...state, shuffleEnabled: false })).toEqual(["a", "b", "c"]);
  });

  it("inserts Play Next immediately after the current track", () => {
    expect(insertTrackAfterCurrent(["a", "b", "c"], "a", "c")).toEqual(["a", "c", "b"]);
    expect(insertTrackAfterCurrent(["a", "b"], "a", "a")).toEqual(["a", "b"]);
  });

  it("reorders only upcoming tracks while keeping the current track fixed", () => {
    expect(moveTrackWithinPlaybackOrder(["a", "b", "c"], "c", "up", "a")).toEqual([
      "a", "c", "b",
    ]);
    expect(moveTrackWithinPlaybackOrder(["a", "b", "c"], "a", "down", "a")).toEqual([
      "a", "b", "c",
    ]);
  });

  it("removes stale IDs and repairs the current track on restore", () => {
    const state = {
      ...DEFAULT_MUSIC_PLAYER_STATE,
      queueTrackIds: ["a", "gone", "b"],
      shuffledOrder: ["gone", "b", "a"],
      currentTrackId: "gone",
    };
    const restored = sanitizeMusicPlayerState(state, new Set(["a", "b"]));
    expect(restored.queueTrackIds).toEqual(["a", "b"]);
    expect(restored.currentTrackId).toBe("a");
    expect(restored.shuffledOrder).toEqual(["b", "a"]);
  });
});
