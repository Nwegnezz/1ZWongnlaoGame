const CARD_DRAW_AUDIO_URL = "/audio/kings-cup/card-slide.mp3";

let cardDrawAudio: HTMLAudioElement | null = null;

function getCardDrawAudio(): HTMLAudioElement | null {
  if (typeof Audio === "undefined") return null;
  if (cardDrawAudio) return cardDrawAudio;

  try {
    const audio = new Audio(CARD_DRAW_AUDIO_URL);
    audio.preload = "auto";
    audio.load();
    cardDrawAudio = audio;
    return audio;
  } catch {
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
      void playback.catch(() => undefined);
    }
  } catch {
    // Audio is enhancement-only and must never interrupt gameplay.
  }
}

/** Stop active playback when Sound is muted or the game unmounts. */
export function stopKingsCupCardDraw(): void {
  if (!cardDrawAudio) return;

  try {
    cardDrawAudio.pause();
    cardDrawAudio.currentTime = 0;
  } catch {
    // Browsers may reject media operations during interruption or teardown.
  }
}
