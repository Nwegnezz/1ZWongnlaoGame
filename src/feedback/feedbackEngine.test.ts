import { afterEach, describe, expect, it, vi } from "vitest";

class MockAudioParam {
  value = 0;
  setValueAtTime = vi.fn((value: number) => {
    this.value = value;
  });
  linearRampToValueAtTime = vi.fn((value: number) => {
    this.value = value;
  });
  exponentialRampToValueAtTime = vi.fn((value: number) => {
    this.value = value;
  });
  cancelScheduledValues = vi.fn();
}

class MockAudioNode {
  connect = vi.fn();
  disconnect = vi.fn();
}

class MockOscillatorNode extends MockAudioNode {
  type: OscillatorType = "sine";
  frequency = new MockAudioParam();
  start = vi.fn();
  stop = vi.fn();
  onended: ((event: Event) => void) | null = null;
}

class MockBiquadFilterNode extends MockAudioNode {
  type: BiquadFilterType = "lowpass";
  frequency = new MockAudioParam();
  Q = new MockAudioParam();
}

class MockGainNode extends MockAudioNode {
  gain = new MockAudioParam();
}

class MockAudioContext {
  static instances: MockAudioContext[] = [];
  static nextState: AudioContextState = "running";
  state: AudioContextState;
  currentTime = 1;
  destination = {};
  oscillators: MockOscillatorNode[] = [];
  filters: MockBiquadFilterNode[] = [];
  gains: MockGainNode[] = [];
  resume = vi.fn(async () => {
    this.state = "running";
  });
  createOscillator = vi.fn(() => {
    const node = new MockOscillatorNode();
    this.oscillators.push(node);
    return node;
  });
  createBiquadFilter = vi.fn(() => {
    const node = new MockBiquadFilterNode();
    this.filters.push(node);
    return node;
  });
  createGain = vi.fn(() => {
    const node = new MockGainNode();
    this.gains.push(node);
    return node;
  });

  constructor() {
    this.state = MockAudioContext.nextState;
    MockAudioContext.instances.push(this);
  }
}

function stubAudioContext(): typeof MockAudioContext {
  MockAudioContext.instances = [];
  MockAudioContext.nextState = "running";
  vi.stubGlobal("AudioContext", MockAudioContext);
  return MockAudioContext;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
  Reflect.deleteProperty(navigator, "vibrate");
});

describe("synthesized game feedback engine", () => {
  it("synthesizes UI clicks through oscillator, filter and gain nodes", async () => {
    const ContextMock = stubAudioContext();
    const { playClick } = await import("./feedbackEngine");
    playClick();

    const context = ContextMock.instances[0];
    expect(context.createOscillator).toHaveBeenCalledOnce();
    expect(context.createBiquadFilter).toHaveBeenCalledOnce();
    expect(context.createGain).toHaveBeenCalledOnce();
    expect(context.oscillators[0].connect).toHaveBeenCalledWith(context.filters[0]);
    expect(context.filters[0].connect).toHaveBeenCalledWith(context.gains[0]);
    expect(context.gains[0].connect).toHaveBeenCalledWith(context.destination);
    expect(context.oscillators[0].start).toHaveBeenCalledOnce();
    expect(context.oscillators[0].stop).toHaveBeenCalledOnce();
  });

  it("synthesizes a short card flip and a distinct final King sting", async () => {
    const ContextMock = stubAudioContext();
    const { playCardFlip, playFinalKing } = await import("./feedbackEngine");
    playCardFlip();
    playFinalKing();

    const context = ContextMock.instances[0];
    expect(context.oscillators).toHaveLength(6);
    expect(context.oscillators[0].type).toBe("sawtooth");
    expect(context.oscillators[0].frequency.setValueAtTime.mock.calls[0][0]).toBe(1_480);
    expect(context.oscillators[1].frequency.setValueAtTime.mock.calls[0][0]).toBe(420);
    expect(context.oscillators[2].frequency.setValueAtTime.mock.calls[0][0]).toBe(128);
    expect(context.oscillators[3].frequency.setValueAtTime.mock.calls[0][0]).toBe(392);
    expect(context.oscillators[4].frequency.setValueAtTime.mock.calls[0][0]).toBe(988);
    expect(context.oscillators[5].frequency.setValueAtTime.mock.calls[0][0]).toBe(1_480);
    expect(context.oscillators[0].stop.mock.calls[0][0]).toBeCloseTo(1.059, 5);
    expect(context.oscillators[5].stop.mock.calls[0][0]).toBeCloseTo(1.324, 5);
  });

  it("changes wheel tick pitch by speed and uses a 40 ms envelope", async () => {
    const ContextMock = stubAudioContext();
    const { playWheelTick } = await import("./feedbackEngine");
    playWheelTick(0);
    playWheelTick(1);

    const context = ContextMock.instances[0];
    expect(context.oscillators).toHaveLength(2);
    expect(context.oscillators[0].frequency.setValueAtTime.mock.calls[0][0]).toBe(560);
    expect(context.oscillators[1].frequency.setValueAtTime.mock.calls[0][0]).toBe(1_720);
    for (const oscillator of context.oscillators) {
      expect(oscillator.stop.mock.calls[0][0]).toBeCloseTo(1.044, 5);
    }
  });

  it("provides distinct countdown, win fanfare and descending punishment cues", async () => {
    const ContextMock = stubAudioContext();
    const { playCountdown, playWin, playPunishment } = await import("./feedbackEngine");
    playCountdown(false);
    playCountdown(true);
    playWin();
    playPunishment();

    const context = ContextMock.instances[0];
    expect(context.oscillators).toHaveLength(10);
    expect(context.filters.some((filter) => filter.type === "lowpass")).toBe(true);
    expect(context.oscillators.some((oscillator) => oscillator.type === "sawtooth")).toBe(true);
  });

  it("unlocks a suspended AudioContext after a user interaction", async () => {
    const ContextMock = stubAudioContext();
    ContextMock.nextState = "suspended";
    const { unlockAudio } = await import("./feedbackEngine");

    await expect(unlockAudio()).resolves.toBe(true);
    const context = ContextMock.instances[0];
    expect(context.resume).toHaveBeenCalledOnce();
    expect(context.state).toBe("running");
  });

  it("stops active voices on mute and stays silent until unmuted", async () => {
    const ContextMock = stubAudioContext();
    const { playWin, playClick, setMuted } = await import("./feedbackEngine");
    playWin();

    const context = ContextMock.instances[0];
    expect(context.oscillators).toHaveLength(4);
    setMuted(true);
    expect(context.oscillators.every((oscillator) => oscillator.stop.mock.calls.length === 2)).toBe(
      true,
    );
    playClick();
    expect(context.oscillators).toHaveLength(4);
    setMuted(false);
    playClick();
    expect(context.oscillators).toHaveLength(5);
  });

  it("fails silently when Web Audio is unavailable", async () => {
    vi.stubGlobal("AudioContext", undefined);
    const {
      unlockAudio,
      playClick,
      playCardFlip,
      playFinalKing,
      playWheelTick,
      playCountdown,
      playWin,
      playPunishment,
    } = await import("./feedbackEngine");

    await expect(unlockAudio()).resolves.toBe(false);
    expect(() => {
      playClick();
      playCardFlip();
      playFinalKing();
      playWheelTick(0.5);
      playCountdown(false);
      playWin();
      playPunishment();
    }).not.toThrow();
  });

  it("uses device vibration only when the browser exposes the API", async () => {
    const vibrate = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, "vibrate", { configurable: true, value: vibrate });
    const { isGameHapticsSupported, triggerGameHaptic } = await import("./feedbackEngine");
    expect(isGameHapticsSupported()).toBe(true);
    expect(triggerGameHaptic([10, 20, 10])).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([10, 20, 10]);
  });
});
