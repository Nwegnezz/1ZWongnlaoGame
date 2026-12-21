export type GameSoundCue = {
  game: "spin-wheel";
  cue: "spin-start" | "spin-tick" | "spin-stop";
};

type ToneOptions = {
  type: OscillatorType;
  startFrequency: number;
  endFrequency: number;
  startAt: number;
  duration: number;
  volume: number;
};

type AudioContextWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

let sharedAudioContext: AudioContext | null = null;
let pendingResume: Promise<boolean> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (sharedAudioContext?.state === "closed") {
    sharedAudioContext = null;
    pendingResume = null;
  }

  if (sharedAudioContext) {
    return sharedAudioContext;
  }

  try {
    const audioWindow = window as AudioContextWindow;
    const AudioContextConstructor = audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
    if (typeof AudioContextConstructor !== "function") {
      return null;
    }

    try {
      sharedAudioContext = new AudioContextConstructor({ latencyHint: "interactive" });
    } catch {
      sharedAudioContext = new AudioContextConstructor();
    }

    return sharedAudioContext;
  } catch {
    return null;
  }
}

function resumeAudioContext(context: AudioContext): Promise<boolean> {
  if (context.state === "running") {
    return Promise.resolve(true);
  }

  if (context.state === "closed") {
    return Promise.resolve(false);
  }

  if (pendingResume) {
    return pendingResume;
  }

  try {
    // Call resume synchronously before the first await so browser user-activation
    // policies can associate it with the player's explicit spin action.
    const resumeResult = context.resume();
    let attempt: Promise<boolean>;
    attempt = Promise.resolve(resumeResult)
      .then(() => context.state === "running")
      .catch(() => false)
      .finally(() => {
        if (pendingResume === attempt) {
          pendingResume = null;
        }
      });

    pendingResume = attempt;
    return attempt;
  } catch {
    return Promise.resolve(false);
  }
}

function playTone(context: AudioContext, options: ToneOptions): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const endAt = options.startAt + options.duration;
  const attackAt = options.startAt + Math.min(0.014, options.duration / 4);

  oscillator.type = options.type;
  oscillator.frequency.setValueAtTime(options.startFrequency, options.startAt);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, options.endFrequency), endAt);

  gain.gain.setValueAtTime(0.0001, options.startAt);
  gain.gain.linearRampToValueAtTime(options.volume, attackAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(options.startAt);
  oscillator.stop(endAt + 0.015);
}

export async function playGameSound(sound: GameSoundCue): Promise<boolean> {
  try {
    const context = getAudioContext();
    if (!context) {
      return false;
    }

    // This invokes resume() synchronously during the initiating tap, then waits
    // until the browser confirms that the audio output is running before scheduling.
    const ready = context.state === "running" || (await resumeAudioContext(context));
    if (!ready || context.state !== "running") {
      return false;
    }

    const now = context.currentTime + 0.008;

    if (sound.game === "spin-wheel" && sound.cue === "spin-start") {
      playTone(context, {
        type: "triangle",
        startFrequency: 180,
        endFrequency: 430,
        startAt: now,
        duration: 0.24,
        volume: 0.15,
      });
      playTone(context, {
        type: "sine",
        startFrequency: 112,
        endFrequency: 68,
        startAt: now + 0.035,
        duration: 0.34,
        volume: 0.095,
      });
      return true;
    }

    if (sound.game === "spin-wheel" && sound.cue === "spin-tick") {
      playTone(context, {
        type: "triangle",
        startFrequency: 1_480,
        endFrequency: 880,
        startAt: now,
        duration: 0.075,
        volume: 0.13,
      });
      return true;
    }

    if (sound.game === "spin-wheel" && sound.cue === "spin-stop") {
      playTone(context, {
        type: "sawtooth",
        startFrequency: 360,
        endFrequency: 112,
        startAt: now,
        duration: 0.26,
        volume: 0.16,
      });
      playTone(context, {
        type: "sine",
        startFrequency: 720,
        endFrequency: 510,
        startAt: now + 0.025,
        duration: 0.29,
        volume: 0.075,
      });
      return true;
    }

    return false;
  } catch {
    // Audio is an enhancement only; failures must never block gameplay.
    return false;
  }
}

export function isGameHapticsSupported(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

export function triggerGameHaptic(pattern: VibratePattern): boolean {
  if (!isGameHapticsSupported()) {
    return false;
  }

  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}
