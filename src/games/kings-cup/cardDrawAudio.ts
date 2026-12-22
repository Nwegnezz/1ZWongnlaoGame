const CARD_DRAW_AUDIO_URL = "/audio/kings-cup/card-slide.mp3";

let cardDrawAudio: HTMLAudioElement | null = null;
const reportedFailures = new Set<string>();

function reportAudioFailure(reason: string, error?: unknown): void {
  if (reportedFailures.has(reason)) return;
  reportedFailures.add(reason);

  if (error === undefined) {
    console.warn("[1Z] King's Cup card-draw audio:", reason);
  } else {
    console.warn("[1Z] King's Cup card-draw audio:", reason, error);
  }
}

function getCardDrawAudio(): HTMLAudioElement | null {
  if (typeof Audio === "undefined") {
    reportAudioFailure("Audio is unavailable in this browser.");
    return null;
  }
  if (cardDrawAudio) return cardDrawAudio;

  try {
    const audio = new Audio(CARD_DRAW_AUDIO_URL);
    cardDrawAudio = audio;
    audio.preload = "auto";
    audio.addEventListener(
      "error",
      () => reportAudioFailure("The local sound asset could not be loaded.", audio.error),
      { once: true },
    );

    try {
      audio.load();
    } catch (error) {
      reportAudioFailure("Preloading the local sound asset failed.", error);
    }

    return audio;
  } catch (error) {
    reportAudioFailure("The audio element could not be initialized.", error);
    return null;
  }
}

/** Warm the local asset while King's Cup is open; this never plays it. */
export function prepareKingsCupCardDraw(): void {
  void getCardDrawAudio();
}

/** Call directly from the existing card activation gesture when drawing a card. */
export function playKingsCupCardDraw(): void {
  const audio = getCardDrawAudio();
  if (!audio) return;

  try {
    audio.currentTime = 0;
    const playback = audio.play();
    if (playback && typeof playback.catch === "function") {
      void playback.catch((error: unknown) =>
        reportAudioFailure("The browser blocked or rejected sound playback.", error),
      );
    }
  } catch (error) {
    reportAudioFailure("Starting sound playback failed.", error);
  }
}

/** Stop active playback when Sound is muted or the game unmounts. */
export function stopKingsCupCardDraw(): void {
  if (!cardDrawAudio) return;

  try {
    cardDrawAudio.pause();
    cardDrawAudio.currentTime = 0;
  } catch (error) {
    reportAudioFailure("Stopping sound playback failed.", error);
  }
}
