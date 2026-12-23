import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getMusicImportErrorMessage,
  importMusicFiles,
  getFolderImportRoot,
  getTrackFingerprint,
} from "./importMusicFiles";
import * as musicLibraryDb from "./musicLibraryDb";
import { listMusicPlaylists, listMusicTracks } from "./musicLibraryDb";

async function readBlobText(blob: Blob | null | undefined): Promise<string | null> {
  if (!blob) return null;
  if ("text" in blob && typeof blob.text === "function") return blob.text();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(new TextDecoder().decode(reader.result));
      } else {
        reject(new Error("Blob text read did not return an ArrayBuffer"));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error("Blob text read failed"));
    reader.readAsArrayBuffer(blob);
  });
}

function makeFile(name: string, relativePath: string, lastModified = 123): File {
  const file = new File(["music bytes"], name, { type: "audio/mpeg", lastModified });
  Object.defineProperty(file, "webkitRelativePath", { configurable: true, value: relativePath });
  return file;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Music Library import", () => {
  it("maps IndexedDB write errors to actionable import messages", () => {
    expect(
      getMusicImportErrorMessage(new DOMException("Quota reached", "QuotaExceededError")),
    ).toContain("พื้นที่จัดเก็บ");
    expect(
      getMusicImportErrorMessage(new DOMException("Cannot clone Blob", "DataCloneError")),
    ).toContain("DataCloneError");
    expect(
      getMusicImportErrorMessage(
        new DOMException("Transaction is inactive", "TransactionInactiveError"),
      ),
    ).toContain("TransactionInactiveError");
    expect(
      getMusicImportErrorMessage(new DOMException("Transaction aborted", "AbortError")),
    ).toContain("AbortError");
    expect(getMusicImportErrorMessage(new Error("unexpected failure"))).toContain(
      "unexpected failure",
    );
  });

  it("rolls back only the failed import batch and preserves previously stored tracks", async () => {
    await importMusicFiles([makeFile("already-kept.mp3", "already-kept.mp3")], null);
    const existingIds = (await listMusicTracks()).map((track) => track.id).sort();
    const saveTrack = musicLibraryDb.saveMusicTrack;

    vi.spyOn(musicLibraryDb, "saveMusicTrack")
      .mockImplementationOnce((track) => saveTrack(track))
      .mockImplementationOnce(async () => {
        throw new DOMException("Simulated storage quota", "QuotaExceededError");
      });

    await expect(
      importMusicFiles(
        [
          makeFile("01-new-track.mp3", "01-new-track.mp3"),
          makeFile("02-failing-track.mp3", "02-failing-track.mp3"),
        ],
        null,
      ),
    ).rejects.toThrow("พื้นที่จัดเก็บ");

    const remainingIds = (await listMusicTracks()).map((track) => track.id).sort();
    expect(remainingIds).toEqual(existingIds);
  });

  it("keeps folder-relative paths and detects the selected folder root", () => {
    const files = [
      makeFile("song-b.mp3", "Road Mix/02/song-b.mp3"),
      makeFile("song-a.mp3", "Road Mix/01/song-a.mp3"),
    ];
    expect(getFolderImportRoot(files)).toBe("Road Mix");
    expect(getTrackFingerprint(files[0], "Road Mix/02/song-b.mp3")).toContain("Road Mix/02");
  });

  it("imports audio files into local IndexedDB and creates a folder playlist in path order", async () => {
    const files = [
      makeFile("song-b.mp3", "Road Mix/02/song-b.mp3"),
      makeFile("song-a.mp3", "Road Mix/01/song-a.mp3"),
    ];
    const result = await importMusicFiles(files, {
      folderName: "Road Mix",
      folderPath: "Road Mix",
    });

    const tracks = await listMusicTracks();
    const playlist = (await listMusicPlaylists()).find((item) => item.id === result.playlistId);

    expect(result.imported).toBe(2);
    expect(result.playlistId).toBeTruthy();
    const importedSong = tracks.find((track) => track.relativePath === "Road Mix/01/song-a.mp3");
    expect(importedSong).toBeTruthy();
    expect(importedSong?.blob).toBeInstanceOf(Blob);
    expect(await readBlobText(importedSong?.blob)).toBe("music bytes");
    expect(importedSong?.artwork).toBeNull();
    expect(playlist?.name).toBe("Road Mix");
    expect(playlist?.kind).toBe("folder");
    expect(playlist?.trackIds).toHaveLength(2);
    const orderedTitles = playlist?.trackIds.map(
      (id) => tracks.find((track) => track.id === id)?.title,
    );
    expect(orderedTitles).toEqual(["song-a", "song-b"]);
  });

  it("reuses an already imported file and updates the same folder playlist", async () => {
    const firstSelection = [makeFile("same.mp3", "One Folder/same.mp3")];
    const first = await importMusicFiles(firstSelection, {
      folderName: "One Folder",
      folderPath: "One Folder",
    });
    const second = await importMusicFiles(firstSelection, {
      folderName: "One Folder",
      folderPath: "One Folder",
    });

    expect(first.imported).toBe(1);
    expect(second.imported).toBe(0);
    expect(second.reused).toBe(1);
    expect(second.playlistId).toBe(first.playlistId);
    expect(
      (await listMusicTracks()).filter((track) => track.relativePath === "One Folder/same.mp3"),
    ).toHaveLength(1);
  });

  it("skips unsupported files without failing supported imports", async () => {
    const supported = makeFile("accepted.mp3", "accepted.mp3");
    const unsupported = new File(["text"], "notes.txt", { type: "text/plain" });
    const result = await importMusicFiles([unsupported, supported], null);

    expect(result.imported).toBe(1);
    expect(result.skipped).toBe(1);
  });
});
