import { parseBlob, selectCover } from "music-metadata";
import type { MusicMediaKind } from "./musicLibraryTypes";

const AUDIO_EXTENSIONS = new Set([
  ".mp3",
  ".m4a",
  ".aac",
  ".wav",
  ".ogg",
  ".oga",
  ".opus",
  ".flac",
  ".aif",
  ".aiff",
]);
const VIDEO_EXTENSIONS = new Set([".mp4"]);

const MIME_BY_EXTENSION: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".oga": "audio/ogg",
  ".opus": "audio/opus",
  ".flac": "audio/flac",
  ".aif": "audio/aiff",
  ".aiff": "audio/aiff",
  ".mp4": "video/mp4",
};

export type ParsedMusicMetadata = {
  title: string;
  artist: string | null;
  album: string | null;
  year: number | null;
  durationSeconds: number | null;
  artwork: Blob | null;
  mimeType: string;
  mediaKind: MusicMediaKind;
};

export function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  return lastDot >= 0 ? fileName.slice(lastDot).toLowerCase() : "";
}

export function getMusicMediaKind(file: File): MusicMediaKind | null {
  const extension = getFileExtension(file.name);
  if (file.type.startsWith("audio/") || AUDIO_EXTENSIONS.has(extension)) return "audio";
  if (file.type === "video/mp4" || VIDEO_EXTENSIONS.has(extension)) return "video";
  return null;
}

export function getMusicMimeType(file: File): string {
  return file.type || MIME_BY_EXTENSION[getFileExtension(file.name)] || "application/octet-stream";
}

export function fallbackTrackTitle(fileName: string): string {
  const extension = getFileExtension(fileName);
  return extension ? fileName.slice(0, -extension.length) : fileName;
}

export async function readMusicMetadata(file: File): Promise<ParsedMusicMetadata | null> {
  const mediaKind = getMusicMediaKind(file);
  if (!mediaKind) return null;

  const fallback: ParsedMusicMetadata = {
    title: fallbackTrackTitle(file.name),
    artist: null,
    album: null,
    year: null,
    durationSeconds: null,
    artwork: null,
    mimeType: getMusicMimeType(file),
    mediaKind,
  };

  if (mediaKind === "video") return fallback;

  try {
    const metadata = await parseBlob(file);
    const picture = selectCover(metadata.common.picture);
    const artwork = picture
      ? new Blob(
          [
            picture.data.buffer.slice(
              picture.data.byteOffset,
              picture.data.byteOffset + picture.data.byteLength,
            ) as ArrayBuffer,
          ],
          { type: picture.format },
        )
      : null;

    return {
      ...fallback,
      title: metadata.common.title?.trim() || fallback.title,
      artist: metadata.common.artist?.trim() || null,
      album: metadata.common.album?.trim() || null,
      year: metadata.common.year ?? null,
      durationSeconds:
        typeof metadata.format.duration === "number" && Number.isFinite(metadata.format.duration)
          ? metadata.format.duration
          : null,
      artwork,
    };
  } catch {
    // Keep the original file. Missing or malformed tags must not block importing a usable media file.
    return fallback;
  }
}
