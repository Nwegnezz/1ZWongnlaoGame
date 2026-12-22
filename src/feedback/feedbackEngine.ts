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

type ActiveVoice = {
  oscillator: OscillatorNode;
  filter: BiquadFilterNode;
  gain: GainNode;
};

let audioContext: AudioContext | null = null;
let resumePromise: Promise<boolean> | null = null;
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

    const voice: ActiveVoice = { oscillator, filter, gain };
    activeVoices.add(voice);
    oscillator.onended = () => {
      activeVoices.delete(voice);
      try {
        oscillator.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // A completed voice is already silent.
      }
    };

    oscillator.start(startAt);
    oscillator.stop(endAt + 0.004);
  } catch {
    // Audio is enhancement-only; synthesis failures never affect gameplay.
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

/** Short paper-like flick followed by the soft contact of a card turning. */
export function playCardFlip(): void {
  scheduleCue([
    {
      frequency: 1_480,
      endFrequency: 720,
      duration: 0.055,
      waveform: "sawtooth",
      filterType: "bandpass",
      filterFrequency: 2_200,
      peakGain: 0.075,
      attack: 0.001,
      resonance: 0.85,
    },
    {
      frequency: 420,
      endFrequency: 220,
      duration: 0.095,
      startDelay: 0.018,
      waveform: "triangle",
      filterType: "lowpass",
      filterFrequency: 1_300,
      peakGain: 0.11,
      attack: 0.002,
    },
  ]);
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
      voice.oscillator.stop(now + 0.01);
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
