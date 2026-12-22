import { afterEach, describe, expect, it, vi } from "vitest";

class MockAudioElement {
  static instances: MockAudioElement[] = [];
  src: string;
  preload = "";
  volume = 1;
  loop = false;
  currentTime = 0;
  play = vi.fn().mockResolvedValue(undefined);
  pause = vi.fn();
  load = vi.fn();

  constructor(source: string) {
    this.src = source;
    MockAudioElement.instances.push(this);
  }
}

function stubAudio(): typeof MockAudioElement {
  MockAudioElement.instances = [];
  vi.stubGlobal("Audio", MockAudioElement);
  return MockAudioElement;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
  Reflect.deleteProperty(navigator, "vibrate");
});

describe("game feedback engine", () => {
  it("preloads local Spin Wheel sound assets without playing them", async () => {
    const AudioMock = stubAudio();
    const { preloadGameSounds } = await import("./feedbackEngine");

    expect(preloadGameSounds()).toBe(true);
    expect(AudioMock.instances).toHaveLength(6);
    expect(
      AudioMock.instances.every((audio) => audio.load.mock.calls.length === 1),
    ).toBe(true);
    expect(
      AudioMock.instances.every((audio) => audio.play.mock.calls.length === 0),
    ).toBe(true);
    expect(AudioMock.instances[0].src).toBe("/audio/spin-wheel/rolling.ogg");
    expect(AudioMock.instances[1].src).toBe("/audio/spin-wheel/tick.ogg");
    expect(AudioMock.instances[5].src).toBe("/audio/spin-wheel/result.ogg");
  });

  it("plays and loops the rolling cue after an explicit spin action", async () => {
    const AudioMock = stubAudio();
    const { playGameSound } = await import("./feedbackEngine");

    await expect(
      playGameSound({ game: "spin-wheel", cue: "spin-start" }),
    ).resolves.toBe(true);
    expect(AudioMock.instances[0].loop).toBe(true);
    expect(AudioMock.instances[0].play).toHaveBeenCalledOnce();
  });

  it("uses a reusable pool for progressive segment ticks", async () => {
    const AudioMock = stubAudio();
    const { playGameSound } = await import("./feedbackEngine");

    await playGameSound({ game: "spin-wheel", cue: "spin-tick" });
    await playGameSound({ game: "spin-wheel", cue: "spin-tick" });
    expect(
      AudioMock.instances
        .slice(1, 5)
        .filter((audio) => audio.play.mock.calls.length === 1),
    ).toHaveLength(2);
  });

  it("stops the rolling cue and ticks before playing the result jingle", async () => {
    const AudioMock = stubAudio();
    const { playGameSound } = await import("./feedbackEngine");

    await playGameSound({ game: "spin-wheel", cue: "spin-start" });
    await playGameSound({ game: "spin-wheel", cue: "spin-tick" });
    await playGameSound({ game: "spin-wheel", cue: "spin-stop" });

    expect(AudioMock.instances[0].pause).toHaveBeenCalled();
    expect(AudioMock.instances[1].pause).toHaveBeenCalled();
    expect(AudioMock.instances[5].play).toHaveBeenCalledOnce();
  });

  it("stops every active sound when unmounted or Sound is disabled", async () => {
    const AudioMock = stubAudio();
    const { playGameSound, stopGameSounds } = await import("./feedbackEngine");

    await playGameSound({ game: "spin-wheel", cue: "spin-start" });
    stopGameSounds();

    expect(
      AudioMock.instances.every((audio) => audio.pause.mock.calls.length >= 1),
    ).toBe(true);
    expect(AudioMock.instances[0].currentTime).toBe(0);
  });

  it("fails silently when the browser rejects media playback", async () => {
    const AudioMock = stubAudio();
    const { playGameSound, preloadGameSounds } = await import("./feedbackEngine");

    preloadGameSounds();
    AudioMock.instances[0].play.mockRejectedValue(new Error("Playback not allowed"));
    await expect(
      playGameSound({ game: "spin-wheel", cue: "spin-start" }),
    ).resolves.toBe(false);
  });

  it("returns false when HTML Audio is unavailable", async () => {
    vi.stubGlobal("Audio", undefined);
    const { playGameSound } = await import("./feedbackEngine");

    await expect(
      playGameSound({ game: "spin-wheel", cue: "spin-start" }),
    ).resolves.toBe(false);
  });

  it("uses device vibration only when the browser exposes the API", async () => {
    const vibrate = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, "vibrate", {
      configurable: true,
      value: vibrate,
    });

    const { isGameHapticsSupported, triggerGameHaptic } =
      await import("./feedbackEngine");
    expect(isGameHapticsSupported()).toBe(true);
    expect(triggerGameHaptic([10, 20, 10])).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([10, 20, 10]);
  });
});
