type ToneOptions = {
  activity?: boolean;
  frequency: number;
  endFrequency?: number;
  duration: number;
  startDelay?: number;
  waveform: OscillatorType;
  filterType: BiquadFilterType;
  filterFrequency: number;
  peakGain: number;
  attack: number;
  resonance?: number;
};

type ActiveVoice = {
  source: AudioScheduledSourceNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  importantActivity: boolean;
};

type NoiseBurstOptions = {
  activity?: boolean;
  startDelay?: number;
  duration: number;
  filterType: BiquadFilterType;
  filterFrequency: number;
  peakGain: number;
  attack: number;
  resonance?: number;
};

type DiceImpact = {
  startDelay: number;
  duration: number;
  centerFrequency: number;
  bodyFrequency: number;
  peakGain: number;
};

let audioContext: AudioContext | null = null;
let resumePromise: Promise<boolean> | null = null;
let isMuted = false;
let gameSfxMasterGain: GainNode | null = null;
let gameSfxVolume = 1;
const activeVoices = new Set<ActiveVoice>();
let importantActivityVoiceCount = 0;
const importantActivityGroups = new Set<object>();
const importantActivityListeners = new Set<(active: boolean) => void>();

function importantActivityCount(): number {
  return importantActivityVoiceCount + importantActivityGroups.size;
}

/**
 * Hold the Music Mix/Duck/Pause activity state for a complete gameplay sequence.
 * The returned release function is idempotent and does not schedule or alter audio.
 */
export function beginImportantGameSfxActivityGroup(): () => void {
  if (isMuted) return () => undefined;
  const wasActive = importantActivityCount() > 0;
  const group = {};
  importantActivityGroups.add(group);
  if (!wasActive) emitImportantActivity(true);
  return () => {
    // A mute operation may already have canceled this group.
    if (!importantActivityGroups.delete(group)) return;
    if (importantActivityCount() === 0) emitImportantActivity(false);
  };
}

function emitImportantActivity(active: boolean): void {
  for (const listener of importantActivityListeners) {
    try {
      listener(active);
    } catch (error) {
      logAudioWarning("music-activity.listener-failed", {}, error);
    }
  }
}

/** Subscribe to classified gameplay cue voice lifetimes without changing cue synthesis. */
export function subscribeToImportantGameSfxActivity(
  listener: (active: boolean) => void,
): () => void {
  importantActivityListeners.add(listener);
  return () => importantActivityListeners.delete(listener);
}
let transientNoiseBufferContext: AudioContext | null = null;
let transientNoiseBuffer: AudioBuffer | null = null;

const AUDIO_DIAGNOSTICS_ENABLED = import.meta.env.DEV && import.meta.env.MODE !== "test";

function getAudioErrorDetails(error: unknown): Record<string, string> {
  if (error instanceof Error) {
    return { name: error.name, message: error.message };
  }
  return { message: String(error) };
}

function logAudioInfo(event: string, details: Record<string, unknown> = {}): void {
  if (AUDIO_DIAGNOSTICS_ENABLED) {
    console.info("[1Z Audio]", event, details);
  }
}

function logAudioWarning(
  event: string,
  details: Record<string, unknown> = {},
  error?: unknown,
): void {
  if (AUDIO_DIAGNOSTICS_ENABLED) {
    console.warn(
      "[1Z Audio]",
      event,
      details,
      error === undefined ? "" : getAudioErrorDetails(error),
    );
  }
}

function getAudioContext(): AudioContext | null {
  if (audioContext) return audioContext;
  if (typeof window === "undefined") {
    logAudioWarning("context.unavailable", { reason: "window-unavailable" });
    return null;
  }

  const audioWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioContextConstructor = window.AudioContext ?? audioWindow.webkitAudioContext;
  if (!AudioContextConstructor) {
    logAudioWarning("context.unavailable", { reason: "web-audio-unsupported" });
    return null;
  }

  try {
    audioContext = new AudioContextConstructor();
    logAudioInfo("context.created", {
      state: audioContext.state,
      sampleRate: audioContext.sampleRate,
      baseLatency: audioContext.baseLatency,
      outputLatency: audioContext.outputLatency,
    });
    return audioContext;
  } catch (error) {
    logAudioWarning("context.create-failed", {}, error);
    return null;
  }
}

/** Call directly from a user gesture on mobile Safari/Chrome. */
export function unlockAudio(): Promise<boolean> {
  if (isMuted) {
    logAudioInfo("unlock.skipped", { reason: "muted" });
    return Promise.resolve(false);
  }

  const context = getAudioContext();
  if (!context) {
    logAudioWarning("unlock.failed", { reason: "context-unavailable" });
    return Promise.resolve(false);
  }

  if (context.state === "running") {
    logAudioInfo("unlock.already-running", { state: context.state });
    return Promise.resolve(true);
  }

  if (resumePromise) {
    logAudioInfo("unlock.reusing-pending-resume", { state: context.state });
    return resumePromise;
  }

  try {
    logAudioInfo("unlock.resume-requested", { state: context.state });
    const pendingResume = context.resume();
    resumePromise = pendingResume
      .then(() => {
        const unlocked = context.state === "running";
        logAudioInfo("unlock.resume-resolved", { unlocked, state: context.state });
        return unlocked;
      })
      .catch((error: unknown) => {
        logAudioWarning("unlock.resume-rejected", { state: context.state }, error);
        return false;
      })
      .finally(() => {
        resumePromise = null;
      });
    return resumePromise;
  } catch (error) {
    logAudioWarning("unlock.resume-threw", { state: context.state }, error);
    return Promise.resolve(false);
  }
}

export const init = unlockAudio;

function withReadyContext(cue: string, schedule: (context: AudioContext) => void): void {
  if (isMuted) {
    logAudioInfo("cue.skipped", { cue, reason: "muted" });
    return;
  }

  const context = getAudioContext();
  if (!context) {
    logAudioWarning("cue.skipped", { cue, reason: "context-unavailable" });
    return;
  }

  logAudioInfo("cue.context-state", { cue, state: context.state });
  if (context.state === "running") {
    schedule(context);
    return;
  }

  logAudioInfo("cue.waiting-for-resume", { cue, state: context.state });
  void unlockAudio().then((unlocked) => {
    logAudioInfo("cue.resume-result", { cue, unlocked, state: context.state, muted: isMuted });
    if (unlocked && !isMuted && audioContext === context) {
      schedule(context);
    } else {
      logAudioWarning("cue.not-scheduled", {
        cue,
        reason: isMuted ? "muted" : "audio-context-not-running",
        state: context.state,
      });
    }
  });
}

function trackActiveVoice(
  source: AudioScheduledSourceNode,
  filter: BiquadFilterNode,
  gain: GainNode,
  importantActivity = false,
): void {
  const voice: ActiveVoice = { source, filter, gain, importantActivity };
  activeVoices.add(voice);
  if (importantActivity) {
    const wasActive = importantActivityCount() > 0;
    importantActivityVoiceCount += 1;
    if (!wasActive) emitImportantActivity(true);
  }
  source.onended = () => {
    activeVoices.delete(voice);
    if (voice.importantActivity) {
      importantActivityVoiceCount = Math.max(0, importantActivityVoiceCount - 1);
      if (importantActivityCount() === 0) emitImportantActivity(false);
    }
    try {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    } catch {
      // A completed voice is already silent.
    }
  };
}

function getGameSfxMasterGain(context: AudioContext): GainNode {
  if (gameSfxMasterGain) return gameSfxMasterGain;
  const master = context.createGain();
  master.gain.setValueAtTime(gameSfxVolume, context.currentTime);
  master.connect(context.destination);
  gameSfxMasterGain = master;
  return master;
}

/** Adjusts only synthesized Game SFX output; does not create or resume AudioContext. */
export function setGameSfxVolume(volume: number): void {
  gameSfxVolume = Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : 1));
  if (!audioContext) return;
  const master = getGameSfxMasterGain(audioContext);
  master.gain.cancelScheduledValues(audioContext.currentTime);
  master.gain.setValueAtTime(gameSfxVolume, audioContext.currentTime);
}

export function getGameSfxVolume(): number {
  return gameSfxVolume;
}

function getTransientNoiseBuffer(context: AudioContext): AudioBuffer {
  if (transientNoiseBufferContext === context && transientNoiseBuffer) return transientNoiseBuffer;

  const sampleRate = context.sampleRate;
  const sampleCount = Math.max(1, Math.ceil(sampleRate * 0.12));
  const buffer = context.createBuffer(1, sampleCount, sampleRate);
  const samples = buffer.getChannelData(0);

  // A private deterministic noise sequence keeps synthesized audio independent of
  // Math.random(), preserving every game's random-number stream.
  let noiseState = 0x6d2b79f5;
  for (let index = 0; index < samples.length; index += 1) {
    noiseState ^= noiseState << 13;
    noiseState ^= noiseState >>> 17;
    noiseState ^= noiseState << 5;
    samples[index] = ((noiseState >>> 0) / 0xffffffff) * 2 - 1;
  }

  transientNoiseBufferContext = context;
  transientNoiseBuffer = buffer;
  return buffer;
}

function scheduleNoiseBurst(context: AudioContext, options: NoiseBurstOptions, cue: string): void {
  if (isMuted) return;

  try {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const startAt = context.currentTime + (options.startDelay ?? 0);
    const endAt = startAt + options.duration;

    source.buffer = getTransientNoiseBuffer(context);
    filter.type = options.filterType;
    filter.frequency.setValueAtTime(options.filterFrequency, startAt);
    filter.Q.setValueAtTime(options.resonance ?? 0.85, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(
      Math.max(0.0001, options.peakGain),
      startAt + Math.min(options.attack, options.duration * 0.35),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(getGameSfxMasterGain(context));
    trackActiveVoice(source, filter, gain, options.activity);

    source.start(startAt, 0, options.duration);
    source.stop(endAt + 0.004);
    logAudioInfo("noise.scheduled", {
      cue,
      state: context.state,
      duration: options.duration,
      startAt,
      filterType: options.filterType,
      filterFrequency: options.filterFrequency,
      peakGain: options.peakGain,
    });
  } catch (error) {
    logAudioWarning("noise.schedule-failed", { cue, state: context.state }, error);
  }
}

function scheduleTone(context: AudioContext, options: ToneOptions, cue: string): void {
  if (isMuted) return;

  try {
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const startAt = context.currentTime + (options.startDelay ?? 0);
    const endAt = startAt + options.duration;
    const peak = Math.max(0.0001, options.peakGain);

    oscillator.type = options.waveform;
    oscillator.frequency.setValueAtTime(Math.max(20, options.frequency), startAt);
    if (options.endFrequency !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFrequency), endAt);
    }

    filter.type = options.filterType;
    filter.frequency.setValueAtTime(options.filterFrequency, startAt);
    filter.Q.setValueAtTime(options.resonance ?? 0.8, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(
      peak,
      startAt + Math.min(options.attack, options.duration * 0.4),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(getGameSfxMasterGain(context));

    trackActiveVoice(oscillator, filter, gain, options.activity);

    oscillator.start(startAt);
    oscillator.stop(endAt + 0.004);
    logAudioInfo("tone.scheduled", {
      cue,
      state: context.state,
      frequency: options.frequency,
      duration: options.duration,
      startAt,
      waveform: options.waveform,
      filterType: options.filterType,
      peakGain: options.peakGain,
    });
  } catch (error) {
    logAudioWarning("tone.schedule-failed", { cue, state: context.state }, error);
  }
}

function scheduleCue(cue: string, notes: ToneOptions[], importantActivity = false): void {
  logAudioInfo("cue.requested", { cue, noteCount: notes.length, muted: isMuted });
  withReadyContext(cue, (context) => {
    for (const note of notes) scheduleTone(context, { ...note, activity: importantActivity }, cue);
  });
}

export function playClick(): void {
  scheduleCue("click", [
    {
      frequency: 1_080,
      endFrequency: 720,
      duration: 0.035,
      waveform: "triangle",
      filterType: "lowpass",
      filterFrequency: 3_400,
      peakGain: 0.12,
      attack: 0.003,
    },
  ]);
}

/** 0 = slow/darker, 1 = fast/brighter; nominal envelope is 40 ms. */
export function playWheelTick(speedRatio: number): void {
  const ratio = Number.isFinite(speedRatio) ? Math.min(1, Math.max(0, speedRatio)) : 0;
  scheduleCue("wheel-tick", [
    {
      frequency: 560 + ratio * 1_160,
      endFrequency: 340 + ratio * 520,
      duration: 0.04,
      waveform: "triangle",
      filterType: "bandpass",
      filterFrequency: 1_700 + ratio * 2_600,
      peakGain: 0.16,
      attack: 0.002,
      resonance: 1.15,
    },
  ]);
}

export function playCountdown(isUrgent: boolean): void {
  const notes = isUrgent
    ? [
        { frequency: 980, startDelay: 0 },
        { frequency: 1_260, startDelay: 0.105 },
      ]
    : [
        { frequency: 660, startDelay: 0 },
        { frequency: 510, startDelay: 0.14 },
      ];

  scheduleCue(
    isUrgent ? "countdown-urgent" : "countdown",
    notes.map((note) => ({
      ...note,
      duration: 0.065,
      waveform: "triangle",
      filterType: "bandpass",
      filterFrequency: isUrgent ? 2_800 : 1_900,
      peakGain: isUrgent ? 0.17 : 0.12,
      attack: 0.004,
      resonance: 0.9,
    })),
  );
}

export function playWin(): void {
  const melody = [
    { frequency: 523.25, startDelay: 0, duration: 0.16 },
    { frequency: 659.25, startDelay: 0.12, duration: 0.16 },
    { frequency: 783.99, startDelay: 0.24, duration: 0.18 },
    { frequency: 1_046.5, startDelay: 0.39, duration: 0.32 },
  ];

  scheduleCue(
    "win",
    melody.map((note) => ({
      ...note,
      waveform: "triangle",
      filterType: "lowpass",
      filterFrequency: 3_600,
      peakGain: 0.16,
      attack: 0.012,
    })),
    true,
  );
}

export type FingerPickerCountdownNumber = 3 | 2 | 1;

/** A low, rising two-pulse cue that marks the start of Finger Picker's countdown. */
export function playFingerPickerCountdownStart(): void {
  scheduleCue(
    "finger-picker-countdown-start",
    [
      {
        frequency: 294,
        endFrequency: 350,
        duration: 0.13,
        waveform: "triangle",
        filterType: "lowpass",
        filterFrequency: 1_250,
        peakGain: 0.13,
        attack: 0.012,
      },
      {
        frequency: 392,
        endFrequency: 470,
        duration: 0.11,
        startDelay: 0.085,
        waveform: "triangle",
        filterType: "lowpass",
        filterFrequency: 1_650,
        peakGain: 0.12,
        attack: 0.009,
      },
    ],
    true,
  );
}

/** Rising, increasingly bright count cues; the first number follows the start pulse. */
export function playFingerPickerCountdownTick(count: FingerPickerCountdownNumber): void {
  const tones = {
    3: { frequency: 540, filterFrequency: 1_850, peakGain: 0.12 },
    2: { frequency: 680, filterFrequency: 2_350, peakGain: 0.145 },
    1: { frequency: 840, filterFrequency: 2_900, peakGain: 0.17 },
  } satisfies Record<
    FingerPickerCountdownNumber,
    { frequency: number; filterFrequency: number; peakGain: number }
  >;
  const tone = tones[count];

  scheduleCue(
    "finger-picker-countdown-tick",
    [
      {
        frequency: tone.frequency,
        endFrequency: tone.frequency * 0.88,
        duration: 0.068,
        startDelay: count === 3 ? 0.22 : 0,
        waveform: "triangle",
        filterType: "bandpass",
        filterFrequency: tone.filterFrequency,
        peakGain: tone.peakGain,
        attack: 0.003,
        resonance: 1.1,
      },
    ],
    true,
  );
}

/** A short, two-layer lock sound played only after a winner has been committed. */
export function playFingerPickerSelectionLock(): void {
  scheduleCue(
    "finger-picker-selection-lock",
    [
      {
        frequency: 165,
        endFrequency: 118,
        duration: 0.12,
        waveform: "sine",
        filterType: "lowpass",
        filterFrequency: 620,
        peakGain: 0.19,
        attack: 0.002,
        resonance: 0.9,
      },
      {
        frequency: 980,
        endFrequency: 690,
        duration: 0.048,
        startDelay: 0.018,
        waveform: "triangle",
        filterType: "bandpass",
        filterFrequency: 2_800,
        peakGain: 0.13,
        attack: 0.001,
        resonance: 1.05,
      },
    ],
    true,
  );
}

const DICE_RATTLE_NORMAL: DiceImpact[] = [
  {
    startDelay: 0.02,
    duration: 0.055,
    centerFrequency: 1_180,
    bodyFrequency: 260,
    peakGain: 0.105,
  },
  {
    startDelay: 0.1,
    duration: 0.053,
    centerFrequency: 1_420,
    bodyFrequency: 330,
    peakGain: 0.102,
  },
  {
    startDelay: 0.21,
    duration: 0.057,
    centerFrequency: 1_060,
    bodyFrequency: 220,
    peakGain: 0.099,
  },
  {
    startDelay: 0.33,
    duration: 0.054,
    centerFrequency: 1_560,
    bodyFrequency: 295,
    peakGain: 0.096,
  },
  {
    startDelay: 0.47,
    duration: 0.056,
    centerFrequency: 1_240,
    bodyFrequency: 245,
    peakGain: 0.093,
  },
  {
    startDelay: 0.62,
    duration: 0.052,
    centerFrequency: 1_680,
    bodyFrequency: 350,
    peakGain: 0.09,
  },
  {
    startDelay: 0.78,
    duration: 0.055,
    centerFrequency: 1_120,
    bodyFrequency: 205,
    peakGain: 0.087,
  },
  {
    startDelay: 0.95,
    duration: 0.053,
    centerFrequency: 1_480,
    bodyFrequency: 315,
    peakGain: 0.084,
  },
  {
    startDelay: 1.13,
    duration: 0.054,
    centerFrequency: 1_300,
    bodyFrequency: 275,
    peakGain: 0.081,
  },
  {
    startDelay: 1.32,
    duration: 0.052,
    centerFrequency: 1_620,
    bodyFrequency: 340,
    peakGain: 0.078,
  },
  {
    startDelay: 1.52,
    duration: 0.054,
    centerFrequency: 1_100,
    bodyFrequency: 225,
    peakGain: 0.075,
  },
  {
    startDelay: 1.73,
    duration: 0.052,
    centerFrequency: 1_430,
    bodyFrequency: 300,
    peakGain: 0.072,
  },
  {
    startDelay: 1.95,
    duration: 0.053,
    centerFrequency: 1_220,
    bodyFrequency: 250,
    peakGain: 0.069,
  },
  {
    startDelay: 2.18,
    duration: 0.051,
    centerFrequency: 1_580,
    bodyFrequency: 325,
    peakGain: 0.066,
  },
  {
    startDelay: 2.42,
    duration: 0.052,
    centerFrequency: 1_040,
    bodyFrequency: 215,
    peakGain: 0.063,
  },
  {
    startDelay: 2.67,
    duration: 0.05,
    centerFrequency: 1_360,
    bodyFrequency: 285,
    peakGain: 0.06,
  },
  {
    startDelay: 2.92,
    duration: 0.051,
    centerFrequency: 1_640,
    bodyFrequency: 345,
    peakGain: 0.057,
  },
  {
    startDelay: 3.17,
    duration: 0.05,
    centerFrequency: 1_160,
    bodyFrequency: 235,
    peakGain: 0.054,
  },
  {
    startDelay: 3.42,
    duration: 0.05,
    centerFrequency: 1_460,
    bodyFrequency: 305,
    peakGain: 0.051,
  },
  {
    startDelay: 3.66,
    duration: 0.049,
    centerFrequency: 1_260,
    bodyFrequency: 255,
    peakGain: 0.048,
  },
  {
    startDelay: 3.89,
    duration: 0.048,
    centerFrequency: 1_540,
    bodyFrequency: 325,
    peakGain: 0.045,
  },
  {
    startDelay: 4.1,
    duration: 0.047,
    centerFrequency: 1_100,
    bodyFrequency: 220,
    peakGain: 0.042,
  },
  {
    startDelay: 4.29,
    duration: 0.046,
    centerFrequency: 1_390,
    bodyFrequency: 290,
    peakGain: 0.039,
  },
  {
    startDelay: 4.46,
    duration: 0.045,
    centerFrequency: 1_190,
    bodyFrequency: 240,
    peakGain: 0.036,
  },
  {
    startDelay: 4.61,
    duration: 0.044,
    centerFrequency: 1_490,
    bodyFrequency: 310,
    peakGain: 0.033,
  },
  {
    startDelay: 4.74,
    duration: 0.042,
    centerFrequency: 1_240,
    bodyFrequency: 255,
    peakGain: 0.03,
  },
];

const DICE_RATTLE_REDUCED: DiceImpact[] = [
  {
    startDelay: 0.008,
    duration: 0.026,
    centerFrequency: 1_240,
    bodyFrequency: 270,
    peakGain: 0.085,
  },
  {
    startDelay: 0.05,
    duration: 0.025,
    centerFrequency: 1_520,
    bodyFrequency: 325,
    peakGain: 0.075,
  },
  {
    startDelay: 0.096,
    duration: 0.024,
    centerFrequency: 1_100,
    bodyFrequency: 225,
    peakGain: 0.065,
  },
  {
    startDelay: 0.14,
    duration: 0.022,
    centerFrequency: 1_380,
    bodyFrequency: 295,
    peakGain: 0.055,
  },
];

/**
 * Dry, rounded dice-on-tray clacks. The low-passed transient supplies the contact,
 * while a short falling triangle tone adds a little body without electrical hiss.
 * The normal pattern decelerates across the full five-second roll.
 */
export function playDrinkingDiceRattle(reducedMotion = false): void {
  const impacts = reducedMotion ? DICE_RATTLE_REDUCED : DICE_RATTLE_NORMAL;
  const cue = reducedMotion ? "drinking-dice-rattle-reduced" : "drinking-dice-rattle";

  withReadyContext(cue, (context) => {
    for (const impact of impacts) {
      scheduleNoiseBurst(
        context,
        {
          startDelay: impact.startDelay,
          duration: impact.duration,
          activity: true,
          filterType: "lowpass",
          filterFrequency: impact.centerFrequency,
          peakGain: impact.peakGain * 0.62,
          attack: 0.001,
          resonance: 0.58,
        },
        "drinking-dice-rattle-clack",
      );
      scheduleTone(
        context,
        {
          frequency: impact.bodyFrequency,
          endFrequency: impact.bodyFrequency * 0.62,
          startDelay: impact.startDelay,
          duration: impact.duration + 0.018,
          activity: true,
          waveform: "triangle",
          filterType: "lowpass",
          filterFrequency: 880,
          peakGain: impact.peakGain,
          attack: 0.001,
          resonance: 0.62,
        },
        "drinking-dice-rattle-body",
      );
    }
    logAudioInfo("drinking-dice.rattle-scheduled", {
      reducedMotion,
      impactCount: impacts.length,
      patternDuration: reducedMotion ? 0.18 : 4.782,
    });
  });
}

/** A low, compact tray thud at the exact moment the committed result appears. */
export function playDrinkingDiceSettle(): void {
  withReadyContext("drinking-dice-settle", (context) => {
    scheduleNoiseBurst(
      context,
      {
        duration: 0.09,
        activity: true,
        filterType: "lowpass",
        filterFrequency: 760,
        peakGain: 0.105,
        attack: 0.002,
        resonance: 0.55,
      },
      "drinking-dice-settle-contact",
    );
    scheduleTone(
      context,
      {
        frequency: 150,
        endFrequency: 78,
        duration: 0.16,
        activity: true,
        waveform: "sine",
        filterType: "lowpass",
        filterFrequency: 430,
        peakGain: 0.16,
        attack: 0.002,
        resonance: 0.6,
      },
      "drinking-dice-settle-body",
    );
  });
}

/** A bespoke three-note rising accent, called only after a triple result is committed. */
export function playDrinkingDiceTriple(): void {
  scheduleCue(
    "drinking-dice-triple",
    [
      {
        frequency: 520,
        endFrequency: 570,
        duration: 0.075,
        startDelay: 0.12,
        waveform: "triangle",
        filterType: "bandpass",
        filterFrequency: 1_900,
        peakGain: 0.13,
        attack: 0.002,
        resonance: 1.05,
      },
      {
        frequency: 700,
        endFrequency: 790,
        duration: 0.09,
        startDelay: 0.215,
        waveform: "triangle",
        filterType: "bandpass",
        filterFrequency: 2_450,
        peakGain: 0.15,
        attack: 0.002,
        resonance: 1.05,
      },
      {
        frequency: 980,
        endFrequency: 1_180,
        duration: 0.19,
        startDelay: 0.32,
        waveform: "triangle",
        filterType: "bandpass",
        filterFrequency: 3_100,
        peakGain: 0.19,
        attack: 0.002,
        resonance: 1.1,
      },
    ],
    true,
  );
}

/**
 * A small, muted tooth-button clack. The short contact transient and soft wooden
 * body are intentionally lower in gain than any result or game-over feedback.
 */
export function playCrocDentistSafeTooth(): void {
  withReadyContext("croc-dentist-safe-tooth", (context) => {
    scheduleNoiseBurst(
      context,
      {
        duration: 0.032,
        filterType: "lowpass",
        filterFrequency: 1_650,
        peakGain: 0.045,
        attack: 0.001,
        resonance: 0.55,
      },
      "croc-dentist-safe-tooth-contact",
    );
    scheduleTone(
      context,
      {
        frequency: 520,
        endFrequency: 360,
        duration: 0.048,
        waveform: "triangle",
        filterType: "lowpass",
        filterFrequency: 1_200,
        peakGain: 0.055,
        attack: 0.001,
        resonance: 0.7,
      },
      "croc-dentist-safe-tooth-body",
    );
  });
}

/**
 * The Croc Dentist signature: a rounded jaw thump, a secondary tooth clack,
 * and a short descending body resonance. No harsh high-pass crack or stock asset.
 */
export function playCrocDentistJawSnap(): void {
  withReadyContext("croc-dentist-jaw-snap", (context) => {
    scheduleNoiseBurst(
      context,
      {
        duration: 0.105,
        activity: true,
        filterType: "lowpass",
        filterFrequency: 1_150,
        peakGain: 0.17,
        attack: 0.001,
        resonance: 0.75,
      },
      "croc-dentist-jaw-body",
    );
    scheduleNoiseBurst(
      context,
      {
        startDelay: 0.055,
        duration: 0.065,
        activity: true,
        filterType: "lowpass",
        filterFrequency: 1_850,
        peakGain: 0.13,
        attack: 0.001,
        resonance: 0.65,
      },
      "croc-dentist-tooth-clack",
    );
    scheduleTone(
      context,
      {
        frequency: 118,
        endFrequency: 52,
        duration: 0.2,
        activity: true,
        waveform: "sine",
        filterType: "lowpass",
        filterFrequency: 360,
        peakGain: 0.21,
        attack: 0.003,
        resonance: 0.7,
      },
      "croc-dentist-jaw-thump",
    );
    scheduleTone(
      context,
      {
        frequency: 720,
        endFrequency: 330,
        duration: 0.07,
        activity: true,
        startDelay: 0.045,
        waveform: "triangle",
        filterType: "lowpass",
        filterFrequency: 1_400,
        peakGain: 0.075,
        attack: 0.001,
        resonance: 0.65,
      },
      "croc-dentist-jaw-clack",
    );
  });
}

export function playPunishment(): void {
  scheduleCue("punishment", [
    {
      frequency: 220,
      endFrequency: 82,
      duration: 0.66,
      waveform: "sawtooth",
      filterType: "lowpass",
      filterFrequency: 760,
      peakGain: 0.2,
      attack: 0.025,
      resonance: 1.7,
    },
    {
      frequency: 154,
      endFrequency: 58,
      duration: 0.42,
      startDelay: 0.24,
      waveform: "sawtooth",
      filterType: "lowpass",
      filterFrequency: 520,
      peakGain: 0.12,
      attack: 0.018,
      resonance: 1.5,
    },
  ]);
}

export function stopGameSounds(): void {
  const context = audioContext;
  if (!context) return;
  const now = context.currentTime;

  for (const voice of Array.from(activeVoices)) {
    try {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(Math.max(0.0001, voice.gain.gain.value), now);
      voice.gain.gain.linearRampToValueAtTime(0.0001, now + 0.008);
      voice.source.stop(now + 0.01);
    } catch {
      // The voice may already have completed naturally.
    }
  }
}

export function setMuted(muted: boolean): void {
  isMuted = muted;
  logAudioInfo("mute.changed", { muted });
  if (muted) {
    const hadGroups = importantActivityGroups.size > 0;
    importantActivityGroups.clear();
    stopGameSounds();
    if (hadGroups && importantActivityCount() === 0) emitImportantActivity(false);
  }
}

export function isGameHapticsSupported(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

export function triggerGameHaptic(pattern: VibratePattern): boolean {
  if (!isGameHapticsSupported()) return false;
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}
