export type GameSoundCue = {
  game: "spin-wheel";
  cue: "spin-start" | "spin-tick" | "spin-stop";
};

type AudioBank = {
  spinStart: HTMLAudioElement;
  spinTicks: HTMLAudioElement[];
  spinStop: HTMLAudioElement;
};

const TICK_AUDIO_POOL_SIZE = 4;
const SPIN_START_VOLUME = 0.34;
const SPIN_TICK_VOLUME = 0.38;
const SPIN_STOP_VOLUME = 0.46;

let audioBank: AudioBank | null = null;
let activeSpinLoop: HTMLAudioElement | null = null;
let nextTickIndex = 0;

function createAudioElement(
  source: string,
  volume: number,
  loop: boolean,
): HTMLAudioElement | null {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    return null;
  }
  try {
    const audio = new Audio(source);
    audio.preload = "auto";
    audio.volume = volume;
    audio.loop = loop;
    audio.load();
    return audio;
  } catch {
    return null;
  }
}

function pauseAudio(audio: HTMLAudioElement): void {
  try {
    audio.pause();
    audio.currentTime = 0;
  } catch {
    // A media element that has not loaded metadata may reject seeking.
  }
}

function stopActiveSpinSounds(): void {
  if (activeSpinLoop) {
    pauseAudio(activeSpinLoop);
    activeSpinLoop = null;
  }
  for (const tick of audioBank?.spinTicks ?? []) {
    pauseAudio(tick);
  }
}

function playAudio(audio: HTMLAudioElement): Promise<boolean> {
  try {
    audio.currentTime = 0;
    const playback = audio.play();
    if (playback && typeof playback.then === "function") {
      return playback.then(() => true).catch(() => false);
    }
    return Promise.resolve(true);
  } catch {
    return Promise.resolve(false);
  }
}

/**
 * Preloads local Spin Wheel sound files when the game screen mounts.
 * This does not play audio and is never called by the Home screen.
 */
export function preloadGameSounds(game: "spin-wheel" = "spin-wheel"): boolean {
  if (game !== "spin-wheel") {
    return false;
  }
  if (audioBank) {
    return true;
  }

  const spinStart = createAudioElement(
    "/audio/spin-wheel/rolling.ogg",
    SPIN_START_VOLUME,
    true,
  );
  const spinTicks = Array.from({ length: TICK_AUDIO_POOL_SIZE }, () =>
    createAudioElement("/audio/spin-wheel/tick.ogg", SPIN_TICK_VOLUME, false),
  ).filter((audio): audio is HTMLAudioElement => audio !== null);
  const spinStop = createAudioElement(
    "/audio/spin-wheel/result.ogg",
    SPIN_STOP_VOLUME,
    false,
  );

  if (!spinStart || !spinStop || spinTicks.length !== TICK_AUDIO_POOL_SIZE) {
    for (const audio of [spinStart, ...spinTicks, spinStop]) {
      if (audio) {
        pauseAudio(audio);
      }
    }
    return false;
  }

  audioBank = { spinStart, spinTicks, spinStop };
  return true;
}

export async function playGameSound(sound: GameSoundCue): Promise<boolean> {
  try {
    if (!preloadGameSounds(sound.game) || !audioBank) {
      return false;
    }
    if (sound.cue === "spin-start") {
      stopActiveSpinSounds();
      pauseAudio(audioBank.spinStop);
      audioBank.spinStart.loop = true;
      activeSpinLoop = audioBank.spinStart;
      return await playAudio(audioBank.spinStart);
    }
    if (sound.cue === "spin-tick") {
      const tick = audioBank.spinTicks[nextTickIndex];
      nextTickIndex = (nextTickIndex + 1) % audioBank.spinTicks.length;
      return await playAudio(tick);
    }
    stopActiveSpinSounds();
    return await playAudio(audioBank.spinStop);
  } catch {
    // Audio is an enhancement only; failures must never block gameplay.
    return false;
  }
}

/** Stops every active Spin Wheel sound, including a looping spin cue. */
export function stopGameSounds(): void {
  if (!audioBank) {
    return;
  }
  stopActiveSpinSounds();
  pauseAudio(audioBank.spinStop);
  nextTickIndex = 0;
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
