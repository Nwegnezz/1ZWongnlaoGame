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

class MockAudioBuffer {
  channels: Float32Array[];
  constructor(channelCount: number, length: number) {
    this.channels = Array.from({ length: channelCount }, () => new Float32Array(length));
  }
  getChannelData(channel: number) {
    return this.channels[channel];
  }
}

class MockBufferSourceNode extends MockAudioNode {
  buffer: AudioBuffer | null = null;
  start = vi.fn();
  stop = vi.fn();
  onended: ((event: Event) => void) | null = null;
}

class MockAudioContext {
  static instances: MockAudioContext[] = [];
  static nextState: AudioContextState = "running";
  state: AudioContextState;
  currentTime = 1;
  sampleRate = 44_100;
  destination = {};
  oscillators: MockOscillatorNode[] = [];
  bufferSources: MockBufferSourceNode[] = [];
  buffers: MockAudioBuffer[] = [];
  filters: MockBiquadFilterNode[] = [];
  gains: MockGainNode[] = [];
  resume = vi.fn(async () => {
    this.state = "running";
  });
  createBuffer = vi.fn((channels: number, length: number) => {
    const buffer = new MockAudioBuffer(channels, length);
    this.buffers.push(buffer);
    return buffer;
  });
  createBufferSource = vi.fn(() => {
    const node = new MockBufferSourceNode();
    this.bufferSources.push(node);
    return node;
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
  vi.restoreAllMocks();
  vi.resetModules();
  Reflect.deleteProperty(navigator, "vibrate");
});

describe("synthesized game feedback engine", () => {
  it("keeps a gameplay activity group active until its idempotent release", async () => {
    const { beginImportantGameSfxActivityGroup, subscribeToImportantGameSfxActivity } =
      await import("./feedbackEngine");
    const events: boolean[] = [];
    const unsubscribe = subscribeToImportantGameSfxActivity((active) => events.push(active));

    const release = beginImportantGameSfxActivityGroup();
    expect(events).toEqual([true]);
    release();
    release();

    expect(events).toEqual([true, false]);
    unsubscribe();
  });

  it("keeps grouped gameplay activity active until every important voice ends", async () => {
    const ContextMock = stubAudioContext();
    const { beginImportantGameSfxActivityGroup, playWin, subscribeToImportantGameSfxActivity } =
      await import("./feedbackEngine");
    const events: boolean[] = [];
    const unsubscribe = subscribeToImportantGameSfxActivity((active) => events.push(active));
    const releaseGroup = beginImportantGameSfxActivityGroup();

    playWin();
    expect(ContextMock.instances[0].oscillators).toHaveLength(4);
    releaseGroup();
    expect(events).toEqual([true]);

    for (const voice of ContextMock.instances[0].oscillators) {
      voice.onended?.(new Event("ended"));
    }
    expect(events).toEqual([true, false]);
    unsubscribe();
  });

  it("cancels an active gameplay group when Game SFX are muted", async () => {
    const { beginImportantGameSfxActivityGroup, setMuted, subscribeToImportantGameSfxActivity } =
      await import("./feedbackEngine");
    const events: boolean[] = [];
    const unsubscribe = subscribeToImportantGameSfxActivity((active) => events.push(active));
    const release = beginImportantGameSfxActivityGroup();

    setMuted(true);
    release();

    expect(events).toEqual([true, false]);
    unsubscribe();
  });

  it("does not mark important activity when Game SFX are muted", async () => {
    const { beginImportantGameSfxActivityGroup, setMuted, subscribeToImportantGameSfxActivity } =
      await import("./feedbackEngine");
    const events: boolean[] = [];
    const unsubscribe = subscribeToImportantGameSfxActivity((active) => events.push(active));
    setMuted(true);

    beginImportantGameSfxActivityGroup()();

    expect(events).toEqual([]);
    unsubscribe();
  });

  it("synthesizes UI clicks through oscillator, filter and gain nodes", async () => {
    const ContextMock = stubAudioContext();
    const { playClick } = await import("./feedbackEngine");
    playClick();

    const context = ContextMock.instances[0];
    expect(context.createOscillator).toHaveBeenCalledOnce();
    expect(context.createBiquadFilter).toHaveBeenCalledOnce();
    expect(context.createGain).toHaveBeenCalledTimes(2);
    expect(context.oscillators[0].connect).toHaveBeenCalledWith(context.filters[0]);
    expect(context.filters[0].connect).toHaveBeenCalledWith(context.gains[0]);
    expect(context.gains[0].connect).toHaveBeenCalledWith(context.gains[1]);
    expect(context.gains[1].connect).toHaveBeenCalledWith(context.destination);
    expect(context.gains[1].gain.value).toBe(1);
    expect(context.oscillators[0].start).toHaveBeenCalledOnce();
    expect(context.oscillators[0].stop).toHaveBeenCalledOnce();
  });

  it("routes Game SFX through an independently adjustable master gain without eager AudioContext creation", async () => {
    const ContextMock = stubAudioContext();
    const { setGameSfxVolume, getGameSfxVolume, playClick } = await import("./feedbackEngine");

    setGameSfxVolume(0.35);
    expect(ContextMock.instances).toHaveLength(0);
    expect(getGameSfxVolume()).toBeCloseTo(0.35);

    playClick();
    const context = ContextMock.instances[0];
    expect(context.gains).toHaveLength(2);
    expect(context.gains[0].connect).toHaveBeenCalledWith(context.gains[1]);
    expect(context.gains[1].connect).toHaveBeenCalledWith(context.destination);
    expect(context.gains[1].gain.value).toBeCloseTo(0.35);

    setGameSfxVolume(0.7);
    expect(context.gains[1].gain.value).toBeCloseTo(0.7);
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

  it("synthesizes distinct Finger Picker start, rising countdown, and selection-lock cues", async () => {
    const ContextMock = stubAudioContext();
    const {
      playFingerPickerCountdownStart,
      playFingerPickerCountdownTick,
      playFingerPickerSelectionLock,
    } = await import("./feedbackEngine");

    playFingerPickerCountdownStart();
    playFingerPickerCountdownTick(3);
    playFingerPickerCountdownTick(2);
    playFingerPickerCountdownTick(1);
    playFingerPickerSelectionLock();

    const context = ContextMock.instances[0];
    expect(context.oscillators).toHaveLength(7);
    expect(
      context.oscillators.map((oscillator) => oscillator.frequency.setValueAtTime.mock.calls[0][0]),
    ).toEqual([294, 392, 540, 680, 840, 165, 980]);
    expect(
      context.oscillators.every((oscillator) => oscillator.start.mock.calls.length === 1),
    ).toBe(true);
    expect(context.oscillators.every((oscillator) => oscillator.stop.mock.calls.length === 1)).toBe(
      true,
    );
  });

  it("synthesizes Dice Rattle with one cached noise buffer and a shorter reduced-motion pattern", async () => {
    const ContextMock = stubAudioContext();
    const { playDrinkingDiceRattle } = await import("./feedbackEngine");

    playDrinkingDiceRattle(false);
    const context = ContextMock.instances[0];
    const fullMotionSourceCount = context.bufferSources.length;

    expect(fullMotionSourceCount).toBe(26);
    expect(context.buffers).toHaveLength(1);
    expect(context.bufferSources.every((source) => source.start.mock.calls.length === 1)).toBe(
      true,
    );
    expect(context.bufferSources.every((source) => source.stop.mock.calls.length === 1)).toBe(true);
    expect(context.filters.every((filter) => filter.type === "lowpass")).toBe(true);
    expect(
      Math.max(...context.bufferSources.map((source) => source.start.mock.calls[0][0])) -
        context.currentTime,
    ).toBeCloseTo(4.74, 2);

    playDrinkingDiceRattle(true);
    expect(context.buffers).toHaveLength(1);
    expect(context.bufferSources.length - fullMotionSourceCount).toBe(4);
  });

  it("does not consume Math.random while generating the cached noise buffer", async () => {
    const ContextMock = stubAudioContext();
    const randomSpy = vi.spyOn(Math, "random");
    const { playDrinkingDiceRattle } = await import("./feedbackEngine");

    playDrinkingDiceRattle();

    expect(ContextMock.instances[0].buffers).toHaveLength(1);
    expect(randomSpy).not.toHaveBeenCalled();
  });

  it("plays a settle impact and a distinct three-note triple accent", async () => {
    const ContextMock = stubAudioContext();
    const { playDrinkingDiceSettle, playDrinkingDiceTriple } = await import("./feedbackEngine");

    playDrinkingDiceSettle();
    playDrinkingDiceTriple();

    const context = ContextMock.instances[0];
    expect(context.bufferSources).toHaveLength(1);
    expect(context.oscillators).toHaveLength(4);
    expect(
      context.oscillators.map((oscillator) => oscillator.frequency.setValueAtTime.mock.calls[0][0]),
    ).toEqual([150, 520, 700, 980]);
  });

  it("synthesizes a quiet safe-tooth click with one short transient and soft body", async () => {
    const ContextMock = stubAudioContext();
    const { playCrocDentistSafeTooth } = await import("./feedbackEngine");

    playCrocDentistSafeTooth();

    const context = ContextMock.instances[0];
    expect(context.bufferSources).toHaveLength(1);
    expect(context.oscillators).toHaveLength(1);
    expect(context.buffers).toHaveLength(1);
    expect(context.filters.every((filter) => filter.type === "lowpass")).toBe(true);
    expect(context.bufferSources[0].start.mock.calls[0][0]).toBe(context.currentTime);
    expect(context.oscillators[0].frequency.setValueAtTime.mock.calls[0][0]).toBe(520);
    expect(context.oscillators[0].stop.mock.calls[0][0]).toBeCloseTo(1.052, 5);
  });

  it("synthesizes the signature jaw snap as a low jaw thump plus a secondary tooth clack", async () => {
    const ContextMock = stubAudioContext();
    const { playCrocDentistJawSnap } = await import("./feedbackEngine");

    playCrocDentistJawSnap();

    const context = ContextMock.instances[0];
    expect(context.bufferSources).toHaveLength(2);
    expect(context.oscillators).toHaveLength(2);
    expect(context.buffers).toHaveLength(1);
    expect(context.filters.every((filter) => filter.type === "lowpass")).toBe(true);
    const noiseStartOffsets = context.bufferSources.map(
      (source) => source.start.mock.calls[0][0] - context.currentTime,
    );
    expect(noiseStartOffsets[0]).toBe(0);
    expect(noiseStartOffsets[1]).toBeCloseTo(0.055, 5);
    expect(
      context.oscillators.map((oscillator) => oscillator.frequency.setValueAtTime.mock.calls[0][0]),
    ).toEqual([118, 720]);
    expect(context.oscillators[1].start.mock.calls[0][0] - context.currentTime).toBeCloseTo(
      0.045,
      5,
    );
    expect(context.oscillators[0].stop.mock.calls[0][0]).toBeCloseTo(1.204, 5);
  });

  it("reuses the same deterministic transient buffer for Drinking Dice and Croc Dentist", async () => {
    const ContextMock = stubAudioContext();
    const randomSpy = vi.spyOn(Math, "random");
    const { playDrinkingDiceRattle, playCrocDentistJawSnap } = await import("./feedbackEngine");

    playDrinkingDiceRattle();
    playCrocDentistJawSnap();

    expect(ContextMock.instances[0].buffers).toHaveLength(1);
    expect(randomSpy).not.toHaveBeenCalled();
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

  it("stops oscillator and noise voices on mute", async () => {
    const ContextMock = stubAudioContext();
    const {
      playWin,
      playDrinkingDiceRattle,
      playCrocDentistJawSnap,
      playCrocDentistSafeTooth,
      playClick,
      setMuted,
    } = await import("./feedbackEngine");
    playWin();
    playDrinkingDiceRattle();
    playCrocDentistJawSnap();
    playCrocDentistSafeTooth();

    const context = ContextMock.instances[0];
    const scheduledOscillatorCount = context.oscillators.length;
    expect(scheduledOscillatorCount).toBeGreaterThan(20);
    expect(context.bufferSources.length).toBeGreaterThan(20);
    setMuted(true);
    expect(context.oscillators.every((oscillator) => oscillator.stop.mock.calls.length === 2)).toBe(
      true,
    );
    expect(context.bufferSources.every((source) => source.stop.mock.calls.length === 2)).toBe(true);
    playClick();
    expect(context.oscillators).toHaveLength(scheduledOscillatorCount);
    setMuted(false);
    playClick();
    expect(context.oscillators).toHaveLength(scheduledOscillatorCount + 1);
  });

  it("fails silently when Web Audio is unavailable", async () => {
    vi.stubGlobal("AudioContext", undefined);
    const {
      unlockAudio,
      playClick,
      playWheelTick,
      playCountdown,
      playWin,
      playPunishment,
      playDrinkingDiceRattle,
      playDrinkingDiceSettle,
      playDrinkingDiceTriple,
      playCrocDentistSafeTooth,
      playCrocDentistJawSnap,
    } = await import("./feedbackEngine");

    await expect(unlockAudio()).resolves.toBe(false);
    expect(() => {
      playClick();
      playWheelTick(0.5);
      playCountdown(false);
      playWin();
      playPunishment();
      playDrinkingDiceRattle();
      playDrinkingDiceSettle();
      playDrinkingDiceTriple();
      playCrocDentistSafeTooth();
      playCrocDentistJawSnap();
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
