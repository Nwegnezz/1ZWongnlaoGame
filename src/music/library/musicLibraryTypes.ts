export type MusicMediaKind = "audio" | "video";
export type MusicPlaylistKind = "manual" | "folder";

export type MusicTrackRecord = {
  id: string;
  fingerprint: string;
  fileName: string;
  relativePath: string;
  mimeType: string;
  mediaKind: MusicMediaKind;
  size: number;
  lastModified: number;
  importedAt: number;
  blob: Blob;
  title: string;
  artist: string | null;
  album: string | null;
  year: number | null;
  durationSeconds: number | null;
  artwork: Blob | null;
  isFavorite: boolean;
};

export type MusicPlaylistRecord = {
  id: string;
  name: string;
  kind: MusicPlaylistKind;
  folderPath: string | null;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
};

export type MusicStorageEstimate = {
  usage: number | null;
  quota: number | null;
  persisted: boolean | null;
  persistenceSupported: boolean;
};

export type MusicImportProgress = {
  completed: number;
  total: number;
  currentFileName: string;
};

export type MusicImportResult = {
  imported: number;
  reused: number;
  skipped: number;
  failed: number;
  playlistId: string | null;
  messages: string[];
};
