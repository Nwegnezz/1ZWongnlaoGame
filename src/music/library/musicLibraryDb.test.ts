import "fake-indexeddb/auto";
import { Blob as NodeBlob } from "node:buffer";
import { describe, expect, it } from "vitest";
import {
  addTracksToPlaylist,
  createMusicPlaylist,
  deleteMusicTrack,
  listMusicPlaylists,
  listMusicTracks,
  moveTrackInPlaylist,
  removeTrackFromPlaylist,
  saveMusicTrack,
  setTrackFavorite,
} from "./musicLibraryDb";
import type { MusicTrackRecord } from "./musicLibraryTypes";

function makeTrack(id: string, overrides: Partial<MusicTrackRecord> = {}): MusicTrackRecord {
  return {
    id,
    fingerprint: `fingerprint-${id}`,
    fileName: `${id}.mp3`,
    relativePath: `${id}.mp3`,
    mimeType: "audio/mpeg",
    mediaKind: "audio",
    size: 3,
    lastModified: 1,
    importedAt: Date.now(),
    blob: new NodeBlob(["mp3"], { type: "audio/mpeg" }) as unknown as Blob,
    title: id,
    artist: null,
    album: null,
    year: null,
    durationSeconds: null,
    artwork: null,
    isFavorite: false,
    ...overrides,
  };
}

describe("Music Library IndexedDB", () => {
  it("stores the original Blob and read-only metadata in IndexedDB", async () => {
    const track = makeTrack("db-store-roundtrip");
    await saveMusicTrack(track);

    const result = await listMusicTracks();
    const stored = result.find((item) => item.id === track.id);
    expect(stored?.fileName).toBe(track.fileName);
    expect(stored?.title).toBe(track.title);
    expect(stored?.blob.size).toBe(3);
    expect(stored?.blob.type).toBe("audio/mpeg");
  });

  it("creates playlists, adds tracks, and reorders tracks", async () => {
    const first = makeTrack("db-playlist-first");
    const second = makeTrack("db-playlist-second");
    await saveMusicTrack(first);
    await saveMusicTrack(second);

    const playlist = await createMusicPlaylist("ทดสอบ Playlist", [first.id]);
    await addTracksToPlaylist(playlist.id, [second.id, first.id]);
    await moveTrackInPlaylist(playlist.id, second.id, "up");

    const saved = (await listMusicPlaylists()).find((item) => item.id === playlist.id);
    expect(saved?.trackIds).toEqual([second.id, first.id]);
  });

  it("updates favorites and removes a deleted track from every playlist", async () => {
    const track = makeTrack("db-delete-reference");
    await saveMusicTrack(track);
    const playlist = await createMusicPlaylist("รายการลบทดสอบ", [track.id]);

    await setTrackFavorite(track.id, true);
    expect((await listMusicTracks()).find((item) => item.id === track.id)?.isFavorite).toBe(true);

    await deleteMusicTrack(track.id);
    expect((await listMusicTracks()).some((item) => item.id === track.id)).toBe(false);
    const saved = (await listMusicPlaylists()).find((item) => item.id === playlist.id);
    expect(saved?.trackIds).not.toContain(track.id);
  });

  it("removes a song from a playlist without deleting the library track", async () => {
    const track = makeTrack("db-remove-from-list");
    await saveMusicTrack(track);
    const playlist = await createMusicPlaylist("นำออกแต่ไม่ลบ", [track.id]);

    await removeTrackFromPlaylist(playlist.id, track.id);

    expect((await listMusicTracks()).some((item) => item.id === track.id)).toBe(true);
    expect((await listMusicPlaylists()).find((item) => item.id === playlist.id)?.trackIds).toEqual(
      [],
    );
  });
});
