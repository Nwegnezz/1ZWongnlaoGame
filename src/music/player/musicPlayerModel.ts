import type { MusicPlayerState } from "./musicPlayerTypes";

export type MusicRepeatMode = "off" | "all" | "one";
export type MusicMixMode = "mix" | "duck" | "pause";

export type MusicVisualizerSettings = {
  spectrum: boolean;
  waveform: boolean;
  particles: boolean;
  particleIntensity: number;
  ambient: boolean;
  ambientIntensity: number;
};

export function uniqueTrackIds(ids: string[]): string[] {
  return Array.from(new Set(ids.filter((id) => typeof id === "string" && id.length > 0)));
}

export function createShuffledOrder(
  queueTrackIds: string[],
  currentTrackId: string | null,
  random: () => number = Math.random,
): string[] {
  const unique = uniqueTrackIds(queueTrackIds);
  const rest = unique.filter((id) => id !== currentTrackId);
  for (let index = rest.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [rest[index], rest[swapIndex]] = [rest[swapIndex], rest[index]];
  }
  return currentTrackId && unique.includes(currentTrackId) ? [currentTrackId, ...rest] : rest;
}

export function getPlaybackOrder(state: MusicPlayerState): string[] {
  return state.shuffleEnabled ? state.shuffledOrder : state.queueTrackIds;
}

export function createShuffledUpcomingOrder(
  queueTrackIds: string[],
  currentTrackId: string | null,
  random: () => number = Math.random,
): string[] {
  const queue = uniqueTrackIds(queueTrackIds);
  const currentIndex = currentTrackId ? queue.indexOf(currentTrackId) : -1;
  const fixedPrefix = currentIndex >= 0 ? queue.slice(0, currentIndex + 1) : [];
  const upcoming = currentIndex >= 0 ? queue.slice(currentIndex + 1) : queue;
  for (let index = upcoming.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [upcoming[index], upcoming[swapIndex]] = [upcoming[swapIndex]!, upcoming[index]!];
  }
  return [...fixedPrefix, ...upcoming];
}

export function insertTrackAfterCurrent(
  order: string[],
  currentTrackId: string | null,
  trackId: string,
): string[] {
  if (trackId === currentTrackId) return [...order];
  const next = order.filter((id) => id !== trackId);
  const currentIndex = currentTrackId ? next.indexOf(currentTrackId) : -1;
  next.splice(currentIndex >= 0 ? currentIndex + 1 : 0, 0, trackId);
  return next;
}

export function moveTrackWithinPlaybackOrder(
  order: string[],
  trackId: string,
  direction: "up" | "down",
  currentTrackId: string | null,
): string[] {
  const next = [...order];
  const index = next.indexOf(trackId);
  const currentIndex = currentTrackId ? next.indexOf(currentTrackId) : -1;
  const target = index + (direction === "up" ? -1 : 1);
  if (
    index < 0 ||
    target < 0 ||
    target >= next.length ||
    index <= currentIndex ||
    target <= currentIndex
  ) {
    return next;
  }
  [next[index], next[target]] = [next[target]!, next[index]!];
  return next;
}

export function getNextTrackId(state: MusicPlayerState): string | null {
  if (!state.currentTrackId) return getPlaybackOrder(state)[0] ?? null;
  if (state.repeatMode === "one") return state.currentTrackId;
  const order = getPlaybackOrder(state);
  const currentIndex = order.indexOf(state.currentTrackId);
  if (currentIndex < 0) return order[0] ?? null;
  if (currentIndex < order.length - 1) return order[currentIndex + 1] ?? null;
  return state.repeatMode === "all" ? (order[0] ?? null) : null;
}

export function getPreviousTrackId(state: MusicPlayerState, elapsedSeconds: number): string | null {
  if (!state.currentTrackId) return getPlaybackOrder(state)[0] ?? null;
  if (elapsedSeconds > 3) return state.currentTrackId;
  const order = getPlaybackOrder(state);
  const currentIndex = order.indexOf(state.currentTrackId);
  if (currentIndex <= 0) return state.currentTrackId;
  return order[currentIndex - 1] ?? state.currentTrackId;
}

export function sanitizeMusicPlayerState(
  state: MusicPlayerState,
  availableTrackIds: Set<string>,
): MusicPlayerState {
  const queueTrackIds = uniqueTrackIds(state.queueTrackIds).filter((id) =>
    availableTrackIds.has(id),
  );
  const shuffledOrder = uniqueTrackIds(state.shuffledOrder).filter(
    (id) => availableTrackIds.has(id) && queueTrackIds.includes(id),
  );
  const normalizedShuffle = [
    ...shuffledOrder,
    ...queueTrackIds.filter((id) => !shuffledOrder.includes(id)),
  ];
  const activeOrder = state.shuffleEnabled ? normalizedShuffle : queueTrackIds;
  const currentTrackId =
    state.currentTrackId && queueTrackIds.includes(state.currentTrackId)
      ? state.currentTrackId
      : (activeOrder[0] ?? null);
  return {
    ...state,
    currentTrackId,
    positionSeconds:
      Number.isFinite(state.positionSeconds) && state.positionSeconds >= 0
        ? state.positionSeconds
        : 0,
    queueTrackIds,
    shuffledOrder: normalizedShuffle,
    musicVolume: Math.min(
      1,
      Math.max(0, Number.isFinite(state.musicVolume) ? state.musicVolume : 1),
    ),
    gameSfxVolume: Math.min(
      1,
      Math.max(0, Number.isFinite(state.gameSfxVolume) ? state.gameSfxVolume : 1),
    ),
    duckMultiplier: Math.min(
      1,
      Math.max(0, Number.isFinite(state.duckMultiplier) ? state.duckMultiplier : 0.35),
    ),
  };
}
