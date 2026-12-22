type ToneOptions = {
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

type NoiseBurstOptions = {
  duration: number;
  startDelay?: number;
  filterType: BiquadFilterType;
  startFrequency: number;
  endFrequency: number;
  peakGain: number;
  attack: number;
  resonance?: number;
};

type ActiveVoice = {
  source: AudioScheduledSourceNode;
  filter: BiquadFilterNode;
  gain: GainNode;
};

const CARD_DRAW_NOISE_DURATION = 0.145;

let audioContext: AudioContext | null = null;
let resumePromise: Promise<boolean> | null = null;
let cardDrawNoiseContext: AudioContext | null = null;
let cardDrawNoiseBuffer: AudioBuffer | null = null;
let isMuted = false;
const activeVoices = new Set<ActiveVoice>();

function getAudioContext(): AudioContext | null {
  if (audioContext) return audioContext;
  if (typeof window === "undefined") return null;

  const audioWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioContextConstructor = window.AudioContext ?? audioWindow.webkitAudioContext;
  if (!AudioContextConstructor) return null;

  try {
    audioContext = new AudioContextConstructor();
    return audioContext;
  } catch {
    return null;
  }
}

/** Creates a reusable, deterministic noise texture without consuming the game's RNG. */
function getCardDrawNoiseBuffer(context: AudioContext): AudioBuffer {
  if (cardDrawNoiseContext === context && cardDrawNoiseBuffer) return cardDrawNoiseBuffer;

  const frameCount = Math.max(1, Math.ceil(context.sampleRate * CARD_DRAW_NOISE_DURATION));
  const buffer = context.createBuffer(1, frameCount, context.sampleRate);
  const samples = buffer.getChannelData(0);

  // A private fixed-seed xorshift generator keeps sound synthesis independent from Math.random().
  let seed = 0x6d2b79f5;
  let softenedNoise = 0;

  for (let index = 0; index < samples.length; index += 1) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;

    const whiteNoise = ((seed >>> 0) / 0xffffffff) * 2 - 1;
    softenedNoise += (whiteNoise - softenedNoise) * 0.18;
    samples[index] = whiteNoise * 0.72 + softenedNoise * 0.28;
  }

  cardDrawNoiseContext = context;
  cardDrawNoiseBuffer = buffer;
  return buffer;
}

/** Call directly from a user gesture on mobile Safari/Chrome. */
export function unlockAudio(): Promise<boolean> {
  if (isMuted) return Promise.resolve(false);
  const context = getAudioContext();
  if (!context) return Promise.resolve(false);
  if (context.state === "running") return Promise.resolve(true);
  if (resumePromise) return resumePromise;

  try {
    const pendingResume = context.resume();
    resumePromise = pendingResume
      .then(() => context.state === "running")
      .catch(() => false)
      .finally(() => {
        resumePromise = null;
      });
    return resumePromise;
  } catch {
    return Promise.resolve(false);
  }
}

export const init = unlockAudio;

function withReadyContext(schedule: (context: AudioContext) => void): void {
  if (isMuted) return;
  const context = getAudioContext();
  if (!context) return;
  if (context.state === "running") {
    schedule(context);
    return;
  }

  void unlockAudio().then((unlocked) => {
    if (unlocked && !isMuted && audioContext === context) schedule(context);
  });
}

function registerVoice(
  source: AudioScheduledSourceNode,
  filter: BiquadFilterNode,
  gain: GainNode,
): void {
  const voice: ActiveVoice = { source, filter, gain };
  activeVoices.add(voice);
  source.onended = () => {
    activeVoices.delete(voice);
    try {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    } catch {
      // A completed voice is already silent.
    }
  };
}

function scheduleTone(context: AudioContext, options: ToneOptions): void {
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
    gain.connect(context.destination);

    registerVoice(oscillator, filter, gain);
    oscillator.start(startAt);
    oscillator.stop(endAt + 0.004);
  } catch {
    // Audio is enhancement-only; synthesis failures never affect gameplay.
  }
}

function scheduleNoiseBurst(context: AudioContext, options: NoiseBurstOptions): void {
  if (isMuted) return;

  try {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const startAt = context.currentTime + (options.startDelay ?? 0);
    const endAt = startAt + options.duration;
    const peak = Math.max(0.0001, options.peakGain);

    source.buffer = getCardDrawNoiseBuffer(context);

    filter.type = options.filterType;
    filter.frequency.setValueAtTime(options.startFrequency, startAt);
    filter.frequency.exponentialRampToValueAtTime(options.endFrequency, endAt);
    filter.Q.setValueAtTime(options.resonance ?? 0.7, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(
      peak,
      startAt + Math.min(options.attack, options.duration * 0.3),
    );
    gain.gain.linearRampToValueAtTime(peak * 0.58, startAt + options.duration * 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);

    registerVoice(source, filter, gain);
    source.start(startAt);
    source.stop(endAt + 0.004);
  } catch {
    // Card audio is enhancement-only; synthesis failures never affect gameplay.
  }
}

function scheduleCue(notes: ToneOptions[]): void {
  withReadyContext((context) => {
    for (const note of notes) scheduleTone(context, note);
  });
}

export function playClick(): void {
  scheduleCue([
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
  scheduleCue([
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

/** Dry card-slide texture: filtered noise followed by a soft, low card-contact tick. */
export function playCardFlip(): void {
  withReadyContext((context) => {
    scheduleNoiseBurst(context, {
      duration: 0.132,
      filterType: "bandpass",
      startFrequency: 3_600,
      endFrequency: 1_350,
      peakGain: 0.24,
      attack: 0.006,
      resonance: 0.65,
    });

    scheduleNoiseBurst(context, {
      duration: 0.044,
      startDelay: 0.012,
      filterType: "lowpass",
      startFrequency: 920,
      endFrequency: 430,
      peakGain: 0.085,
      attack: 0.002,
      resonance: 0.55,
    });
  });
}

/** Final-card stamp with a warm crown-like shimmer; not the shared Win/Punishment cue. */
export function playFinalKing(): void {
  scheduleCue([
    {
      frequency: 128,
      endFrequency: 62,
      duration: 0.22,
      waveform: "sine",
      filterType: "lowpass",
      filterFrequency: 430,
      peakGain: 0.19,
      attack: 0.008,
    },
    {
      frequency: 392,
      endFrequency: 294,
      duration: 0.2,
      startDelay: 0.025,
      waveform: "triangle",
      filterType: "lowpass",
      filterFrequency: 1_100,
      peakGain: 0.13,
      attack: 0.006,
    },
    {
      frequency: 988,
      endFrequency: 784,
      duration: 0.25,
      startDelay: 0.065,
      waveform: "triangle",
      filterType: "bandpass",
      filterFrequency: 2_400,
      peakGain: 0.09,
      attack: 0.008,
      resonance: 0.9,
    },
    {
      frequency: 1_480,
      endFrequency: 1_180,
      duration: 0.22,
      startDelay: 0.1,
      waveform: "triangle",
      filterType: "bandpass",
      filterFrequency: 3_000,
      peakGain: 0.05,
      attack: 0.006,
      resonance: 0.8,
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
    melody.map((note) => ({
      ...note,
      waveform: "triangle",
      filterType: "lowpass",
      filterFrequency: 3_600,
      peakGain: 0.16,
      attack: 0.012,
    })),
  );
}

export function playPunishment(): void {
  scheduleCue([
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
  if (muted) stopGameSounds();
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
