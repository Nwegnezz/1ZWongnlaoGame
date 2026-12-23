import {
  findTrackByFingerprint,
  listMusicTracks,
  requestMusicStoragePersistence,
  saveMusicTrack,
  deleteMusicTrack,
  upsertFolderPlaylist,
} from "./musicLibraryDb";
import { getMusicMediaKind, getMusicMimeType, readMusicMetadata } from "./musicMetadata";
import type {
  MusicImportProgress,
  MusicImportResult,
  MusicTrackRecord,
} from "./musicLibraryTypes";

type FolderImportOptions = {
  folderName: string;
  folderPath: string;
};

function createTrackId(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

function getRelativePath(file: File): string {
  const candidate = file as File & { webkitRelativePath?: string };
  return candidate.webkitRelativePath || file.name;
}

export function getFolderImportRoot(files: File[]): string | null {
  const firstPath = files
    .map(getRelativePath)
    .find((path) => path.includes("/"));
  return firstPath?.split("/")[0] || null;
}

export function getTrackFingerprint(file: File, relativePath: string): string {
  return [relativePath, file.name, file.size, file.lastModified].join("\u0000");
}

function createTrackRecord(
  file: File,
  relativePath: string,
  fingerprint: string,
  metadata: NonNullable<Awaited<ReturnType<typeof readMusicMetadata>>>,
): MusicTrackRecord {
  return {
    id: createTrackId(),
    fingerprint,
    fileName: file.name,
    relativePath,
    mimeType: metadata.mimeType || getMusicMimeType(file),
    mediaKind: metadata.mediaKind,
    size: file.size,
    lastModified: file.lastModified,
    importedAt: Date.now(),
    blob: file.slice(0, file.size, metadata.mimeType || getMusicMimeType(file)),
    title: metadata.title,
    artist: metadata.artist,
    album: metadata.album,
    year: metadata.year,
    durationSeconds: metadata.durationSeconds,
    artwork: metadata.artwork,
    isFavorite: false,
  };
}

export async function importMusicFiles(
  files: File[],
  folder: FolderImportOptions | null,
  onProgress?: (progress: MusicImportProgress) => void,
): Promise<MusicImportResult> {
  const orderedFiles = [...files].sort((a, b) => getRelativePath(a).localeCompare(getRelativePath(b)));
  const result: MusicImportResult = {
    imported: 0,
    reused: 0,
    skipped: 0,
    failed: 0,
    playlistId: null,
    messages: [],
  };
  const importedIds: string[] = [];
  const playlistTrackIds: string[] = [];
  const existingTracks = await listMusicTracks();
  const knownFingerprints = new Map(existingTracks.map((track) => [track.fingerprint, track.id]));

  await requestMusicStoragePersistence();

  try {
    for (let index = 0; index < orderedFiles.length; index += 1) {
      const file = orderedFiles[index];
      onProgress?.({
        completed: index,
        total: orderedFiles.length,
        currentFileName: file.name,
      });

      const mediaKind = getMusicMediaKind(file);
      if (!mediaKind || file.size <= 0) {
        result.skipped += 1;
        result.messages.push(`ข้ามไฟล์ที่ไม่รองรับหรือว่าง: ${file.name}`);
        continue;
      }

      const relativePath = getRelativePath(file);
      const fingerprint = getTrackFingerprint(file, relativePath);
      const existingId = knownFingerprints.get(fingerprint);
      if (existingId) {
        result.reused += 1;
        playlistTrackIds.push(existingId);
        continue;
      }

      const metadata = await readMusicMetadata(file);
      if (!metadata) {
        result.skipped += 1;
        continue;
      }

      const track = createTrackRecord(file, relativePath, fingerprint, metadata);
      try {
        await saveMusicTrack(track);
      } catch (error) {
        result.failed += 1;
        throw error;
      }

      importedIds.push(track.id);
      knownFingerprints.set(fingerprint, track.id);
      playlistTrackIds.push(track.id);
      result.imported += 1;
    }

    if (folder && playlistTrackIds.length > 0) {
      const playlist = await upsertFolderPlaylist(
        folder.folderName,
        folder.folderPath,
        playlistTrackIds,
      );
      result.playlistId = playlist.id;
    }

    onProgress?.({
      completed: orderedFiles.length,
      total: orderedFiles.length,
      currentFileName: "",
    });
    return result;
  } catch (error) {
    await Promise.all(importedIds.map((id) => deleteMusicTrack(id).catch(() => undefined)));
    const detail =
      error instanceof DOMException && error.name === "QuotaExceededError"
        ? "พื้นที่จัดเก็บไม่พอ ลองลบไฟล์ที่ไม่ใช้แล้วนำเข้าใหม่"
        : error instanceof Error
          ? error.message
          : "บันทึกไฟล์ไม่สำเร็จ";
    throw new Error(`${detail} — ยกเลิกไฟล์ที่เพิ่มในรอบนี้แล้ว`);
  }
}

export function isSupportedMusicFile(file: File): boolean {
  return getMusicMediaKind(file) !== null;
}
