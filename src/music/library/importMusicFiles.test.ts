import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { importMusicFiles, getFolderImportRoot, getTrackFingerprint } from "./importMusicFiles";
import { listMusicPlaylists, listMusicTracks } from "./musicLibraryDb";

function makeFile(name: string, relativePath: string, lastModified = 123): File {
  const file = new File(["music bytes"], name, { type: "audio/mpeg", lastModified });
  Object.defineProperty(file, "webkitRelativePath", { configurable: true, value: relativePath });
  return file;
}

describe("Music Library import", () => {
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
    expect(tracks.some((track) => track.relativePath === "Road Mix/01/song-a.mp3")).toBe(true);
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
