import { beforeEach, describe, expect, it, vi } from "vitest";

const instances: Array<{
  src: string;
  currentTime: number;
  preload: string;
  load: ReturnType<typeof vi.fn>;
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
}> = [];

class MockAudio {
  src: string;
  currentTime = 0;
  preload = "";
  load = vi.fn();
  play = vi.fn(() => Promise.resolve());
  pause = vi.fn();

  constructor(src: string) {
    this.src = src;
    instances.push(this);
  }
}

describe("King's Cup recorded card-draw cue", () => {
  beforeEach(() => {
    vi.resetModules();
    instances.length = 0;
    vi.stubGlobal("Audio", MockAudio);
  });

  it("preloads the single same-origin asset without playing it", async () => {
    const { prepareKingsCupCardDraw } = await import("./cardDrawAudio");

    prepareKingsCupCardDraw();

    expect(instances).toHaveLength(1);
    expect(instances[0].src).toBe("/audio/kings-cup/card-slide.mp3");
    expect(instances[0].preload).toBe("auto");
    expect(instances[0].load).toHaveBeenCalledOnce();
    expect(instances[0].play).not.toHaveBeenCalled();
  });

  it("reuses the preloaded audio and restarts it for each draw", async () => {
    const { playKingsCupCardDraw, prepareKingsCupCardDraw } = await import("./cardDrawAudio");

    prepareKingsCupCardDraw();
    instances[0].currentTime = 0.21;
    playKingsCupCardDraw();
    playKingsCupCardDraw();

    expect(instances).toHaveLength(1);
    expect(instances[0].currentTime).toBe(0);
    expect(instances[0].play).toHaveBeenCalledTimes(2);
  });

  it("stops playback and resets the playback position", async () => {
    const { prepareKingsCupCardDraw, stopKingsCupCardDraw } = await import("./cardDrawAudio");

    prepareKingsCupCardDraw();
    instances[0].currentTime = 0.32;
    stopKingsCupCardDraw();

    expect(instances[0].pause).toHaveBeenCalledOnce();
    expect(instances[0].currentTime).toBe(0);
  });

  it("fails silently when the browser has no Audio constructor", async () => {
    vi.stubGlobal("Audio", undefined);
    const { playKingsCupCardDraw, prepareKingsCupCardDraw, stopKingsCupCardDraw } = await import(
      "./cardDrawAudio"
    );

    expect(() => prepareKingsCupCardDraw()).not.toThrow();
    expect(() => playKingsCupCardDraw()).not.toThrow();
    expect(() => stopKingsCupCardDraw()).not.toThrow();
  });

  it("swallows a rejected browser playback promise", async () => {
    const { playKingsCupCardDraw, prepareKingsCupCardDraw } = await import("./cardDrawAudio");

    prepareKingsCupCardDraw();
    instances[0].play.mockRejectedValueOnce(new Error("media playback blocked"));

    expect(() => playKingsCupCardDraw()).not.toThrow();
    await Promise.resolve();
    expect(instances[0].play).toHaveBeenCalledOnce();
  });
});
