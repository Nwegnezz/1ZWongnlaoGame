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

class MockAudioBufferSourceNode extends MockAudioNode {
  buffer: AudioBuffer | null = null;
  start = vi.fn();
  stop = vi.fn();
  onended: ((event: Event) => void) | null = null;
}

class MockAudioBuffer {
  private readonly samples: Float32Array;

  constructor(length: number) {
    this.samples = new Float32Array(length);
  }

  getChannelData = vi.fn(() => this.samples);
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
  sampleRate = 48_000;
  destination = {};
  oscillators: MockOscillatorNode[] = [];
  bufferSources: MockAudioBufferSourceNode[] = [];
  buffers: MockAudioBuffer[] = [];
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
  createBufferSource = vi.fn(() => {
    const node = new MockAudioBufferSourceNode();
    this.bufferSources.push(node);
    return node;
  });
  createBuffer = vi.fn((_channels: number, length: number, _sampleRate: number) => {
    const buffer = new MockAudioBuffer(length);
    this.buffers.push(buffer);
    return buffer as unknown as AudioBuffer;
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

  it("uses filtered noise and a soft contact layer for each card draw, not pitched squeal", async () => {
    const ContextMock = stubAudioContext();
    const randomSpy = vi.spyOn(Math, "random");
    const { playCardFlip } = await import("./feedbackEngine");
    playCardFlip();

    const context = ContextMock.instances[0];
    expect(context.createBuffer).toHaveBeenCalledWith(1, 6_960, 48_000);
    expect(context.bufferSources).toHaveLength(2);
    expect(context.oscillators).toHaveLength(0);
    expect(context.buffers).toHaveLength(1);
    expect(context.bufferSources[0].buffer).toBe(context.bufferSources[1].buffer);
    expect(context.bufferSources[0].connect).toHaveBeenCalledWith(context.filters[0]);
    expect(context.filters[0].connect).toHaveBeenCalledWith(context.gains[0]);
    expect(context.gains[0].connect).toHaveBeenCalledWith(context.destination);
    expect(context.filters[0].type).toBe("bandpass");
    expect(context.filters[0].frequency.setValueAtTime.mock.calls[0][0]).toBe(3_600);
    expect(context.filters[0].frequency.exponentialRampToValueAtTime.mock.calls[0][0]).toBe(1_350);
    expect(context.filters[1].type).toBe("lowpass");
    expect(context.bufferSources[0].start).toHaveBeenCalledOnce();
    expect(context.bufferSources[1].start).toHaveBeenCalledOnce();
    expect(context.bufferSources[0].stop.mock.calls[0][0]).toBeCloseTo(1.136, 5);
    expect(context.bufferSources[1].stop.mock.calls[0][0]).toBeCloseTo(1.06, 5);
    expect(randomSpy).not.toHaveBeenCalled();
    randomSpy.mockRestore();
  });

  it("keeps the Final King cue as its separate four-tone stamp", async () => {
    const ContextMock = stubAudioContext();
    const { playCardFlip, playFinalKing } = await import("./feedbackEngine");
    playCardFlip();
    playFinalKing();

    const context = ContextMock.instances[0];
    expect(context.bufferSources).toHaveLength(2);
    expect(context.oscillators).toHaveLength(4);
    expect(
      context.oscillators.map((oscillator) => oscillator.frequency.setValueAtTime.mock.calls[0][0]),
    ).toEqual([128, 392, 988, 1_480]);
    expect(context.oscillators[3].stop.mock.calls[0][0]).toBeCloseTo(1.324, 5);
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

  it("stops the active card-draw noise sources immediately when muted", async () => {
    const ContextMock = stubAudioContext();
    const { playCardFlip, setMuted } = await import("./feedbackEngine");
    playCardFlip();

    const context = ContextMock.instances[0];
    expect(context.bufferSources).toHaveLength(2);
    setMuted(true);
    expect(context.bufferSources.every((source) => source.stop.mock.calls.length === 2)).toBe(true);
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
