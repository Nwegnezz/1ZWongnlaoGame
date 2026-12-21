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

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (sharedAudioContext?.state === "closed") {
    sharedAudioContext = null;
  }

  if (sharedAudioContext) {
    return sharedAudioContext;
  }

  try {
    const AudioContextConstructor = window.AudioContext;
    if (typeof AudioContextConstructor !== "function") {
      return null;
    }

    sharedAudioContext = new AudioContextConstructor();
    return sharedAudioContext;
  } catch {
    return null;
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

export function playGameSound(sound: GameSoundCue): boolean {
  try {
    const context = getAudioContext();
    if (!context) {
      return false;
    }

    if (context.state === "suspended") {
      void context.resume().catch(() => undefined);
    }

    const now = context.currentTime;

    if (sound.game === "spin-wheel" && sound.cue === "spin-start") {
      playTone(context, {
        type: "triangle",
        startFrequency: 150,
        endFrequency: 310,
        startAt: now,
        duration: 0.2,
        volume: 0.055,
      });
      playTone(context, {
        type: "sine",
        startFrequency: 82,
        endFrequency: 54,
        startAt: now + 0.035,
        duration: 0.31,
        volume: 0.045,
      });
      return true;
    }

    if (sound.game === "spin-wheel" && sound.cue === "spin-tick") {
      playTone(context, {
        type: "triangle",
        startFrequency: 1_480,
        endFrequency: 920,
        startAt: now,
        duration: 0.042,
        volume: 0.035,
      });
      return true;
    }

    if (sound.game === "spin-wheel" && sound.cue === "spin-stop") {
      playTone(context, {
        type: "sawtooth",
        startFrequency: 290,
        endFrequency: 92,
        startAt: now,
        duration: 0.19,
        volume: 0.06,
      });
      playTone(context, {
        type: "sine",
        startFrequency: 620,
        endFrequency: 470,
        startAt: now + 0.025,
        duration: 0.24,
        volume: 0.028,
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
