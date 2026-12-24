import type { MusicRepeatMode, MusicMixMode, MusicVisualizerSettings } from "./musicPlayerModel";

export type { MusicRepeatMode, MusicMixMode, MusicVisualizerSettings } from "./musicPlayerModel";

export type MusicPlayerState = {
  id: "current";
  currentTrackId: string | null;
  positionSeconds: number;
  queueTrackIds: string[];
  shuffledOrder: string[];
  shuffleEnabled: boolean;
  repeatMode: MusicRepeatMode;
  currentPlaylistId: string | null;
  musicVolume: number;
  gameSfxVolume: number;
  mixMode: MusicMixMode;
  duckMultiplier: number;
  visualizer: MusicVisualizerSettings;
};

export const DEFAULT_MUSIC_PLAYER_STATE: MusicPlayerState = {
  id: "current",
  currentTrackId: null,
  positionSeconds: 0,
  queueTrackIds: [],
  shuffledOrder: [],
  shuffleEnabled: false,
  repeatMode: "off",
  currentPlaylistId: null,
  musicVolume: 1,
  gameSfxVolume: 1,
  mixMode: "mix",
  duckMultiplier: 0.35,
  visualizer: {
    spectrum: true,
    waveform: true,
    particles: true,
    particleIntensity: 0.3,
    ambient: true,
    ambientIntensity: 0.28,
  },
};
