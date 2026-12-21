import { afterEach, describe, expect, it, vi } from "vitest";

function createMockAudioNodes() {
  const frequency = {
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
  const gainParam = {
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
  const oscillator = {
    type: "sine" as OscillatorType,
    frequency,
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = {
    gain: gainParam,
    connect: vi.fn(),
  };
  return { frequency, gainParam, oscillator, gain };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
  Reflect.deleteProperty(window, "AudioContext");
  Reflect.deleteProperty(navigator, "vibrate");
});

describe("game feedback engine", () => {
  it("plays the Spin Wheel start cue with its layered sound profile", async () => {
    const nodes = createMockAudioNodes();
    const createOscillator = vi.fn(() => nodes.oscillator as unknown as OscillatorNode);
    const createGain = vi.fn(() => nodes.gain as unknown as GainNode);

    class MockAudioContext {
      state: AudioContextState = "running";
      currentTime = 2;
      destination = {} as AudioDestinationNode;
      createOscillator = createOscillator;
      createGain = createGain;
      resume = vi.fn().mockResolvedValue(undefined);
    }

    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      value: MockAudioContext,
    });

    const { playGameSound } = await import("./feedbackEngine");
    expect(playGameSound({ game: "spin-wheel", cue: "spin-start" })).toBe(true);
    expect(createOscillator).toHaveBeenCalledTimes(2);
    expect(createGain).toHaveBeenCalledTimes(2);
    expect(nodes.oscillator.start).toHaveBeenCalled();
    expect(nodes.oscillator.stop).toHaveBeenCalled();
  });

  it("returns false when Web Audio is unavailable", async () => {
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      value: undefined,
    });

    const { playGameSound } = await import("./feedbackEngine");
    expect(playGameSound({ game: "spin-wheel", cue: "spin-tick" })).toBe(false);
  });

  it("fails silently when the audio device rejects node creation", async () => {
    class FailingAudioContext {
      state: AudioContextState = "running";
      currentTime = 0;
      destination = {} as AudioDestinationNode;
      createOscillator(): OscillatorNode {
        throw new Error("Audio output is unavailable");
      }
      createGain(): GainNode {
        throw new Error("Audio output is unavailable");
      }
    }

    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      value: FailingAudioContext,
    });

    const { playGameSound } = await import("./feedbackEngine");
    expect(() => playGameSound({ game: "spin-wheel", cue: "spin-start" })).not.toThrow();
    expect(playGameSound({ game: "spin-wheel", cue: "spin-start" })).toBe(false);
  });

  it("uses device vibration only when the browser exposes the API", async () => {
    const vibrate = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, "vibrate", {
      configurable: true,
      value: vibrate,
    });

    const { isGameHapticsSupported, triggerGameHaptic } = await import("./feedbackEngine");
    expect(isGameHapticsSupported()).toBe(true);
    expect(triggerGameHaptic([10, 20, 10])).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([10, 20, 10]);
  });
});
