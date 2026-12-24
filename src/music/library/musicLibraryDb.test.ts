import "fake-indexeddb/auto";
import { Blob as NodeBlob } from "node:buffer";
import { describe, expect, it, vi } from "vitest";
import {
  addTracksToPlaylist,
  createMusicPlaylist,
  deleteMusicTrack,
  deleteMusicPlaylist,
  findTrackByFingerprint,
  getMusicPlayerState,
  getMusicTrack,
  listMusicPlaylists,
  listMusicTracks,
  moveTrackInPlaylist,
  openMusicLibraryDatabase,
  removeTrackFromPlaylist,
  saveMusicPlayerState,
  saveMusicTrack,
  setTrackFavorite,
  MUSIC_LIBRARY_DB_NAME,
} from "./musicLibraryDb";
import type { MusicTrackRecord, MusicPlaylistRecord } from "./musicLibraryTypes";
import { DEFAULT_MUSIC_PLAYER_STATE } from "../player/musicPlayerTypes";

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
  it("upgrades the Phase 11.2 v1 database additively and preserves tracks and playlists", async () => {
    const track = makeTrack("db-v1-migration");
    const playlist: MusicPlaylistRecord = {
      id: "legacy-playlist",
      name: "Legacy Playlist",
      kind: "manual",
      folderPath: null,
      trackIds: [track.id],
      createdAt: 1,
      updatedAt: 2,
    };
    await seedVersionOneLibrary(track, playlist);

    const migratedTrack = await getMusicTrack(track.id);
    const migratedPlaylists = await listMusicPlaylists();
    const database = await openMusicLibraryDatabase();

    expect(database.version).toBe(2);
    expect(database.objectStoreNames.contains("tracks")).toBe(true);
    expect(database.objectStoreNames.contains("playlists")).toBe(true);
    expect(database.objectStoreNames.contains("playerState")).toBe(true);
    expect(migratedTrack?.blob.size).toBe(track.blob.size);
    expect(migratedTrack?.title).toBe(track.title);
    expect(migratedPlaylists).toEqual([playlist]);

    const playerState = {
      ...DEFAULT_MUSIC_PLAYER_STATE,
      currentTrackId: track.id,
      queueTrackIds: [track.id],
      shuffledOrder: [track.id],
      positionSeconds: 12,
    };
    await saveMusicPlayerState(playerState);
    expect(await getMusicPlayerState()).toMatchObject(playerState);
  });
  it("stores media and artwork bytes as ArrayBuffer and restores Blob values for consumers", async () => {
    const track = makeTrack("db-array-buffer-roundtrip", {
      blob: new NodeBlob(["original-mp3-bytes"], { type: "audio/mpeg" }) as unknown as Blob,
      artwork: new NodeBlob(["original-cover-bytes"], { type: "image/jpeg" }) as unknown as Blob,
    });

    await saveMusicTrack(track);

    const stored = await readStoredTrack(track.id);
    expect(Object.prototype.toString.call(stored.blob)).toBe("[object ArrayBuffer]");
    expect(Object.prototype.toString.call(stored.artwork)).toBe("[object ArrayBuffer]");
    expect(stored.artworkMimeType).toBe("image/jpeg");
    expect(new TextDecoder().decode(stored.blob as ArrayBuffer)).toBe("original-mp3-bytes");
    expect(new TextDecoder().decode(stored.artwork as ArrayBuffer)).toBe("original-cover-bytes");

    const loaded = await getMusicTrack(track.id);
    expect(loaded?.blob).toBeInstanceOf(Blob);
    expect(loaded?.blob.type).toBe("audio/mpeg");
    expect(await readBlobText(loaded?.blob)).toBe("original-mp3-bytes");
    expect(loaded?.artwork).toBeInstanceOf(Blob);
    expect(loaded?.artwork?.type).toBe("image/jpeg");
    expect(await readBlobText(loaded?.artwork)).toBe("original-cover-bytes");

    const listed = (await listMusicTracks()).find((item) => item.id === track.id);
    expect(listed?.blob).toBeInstanceOf(Blob);
    expect(await readBlobText(listed?.blob)).toBe("original-mp3-bytes");

    const found = await findTrackByFingerprint(track.fingerprint);
    expect(found?.blob).toBeInstanceOf(Blob);
    expect(await readBlobText(found?.blob)).toBe("original-mp3-bytes");
  });

  it("reads legacy Blob-backed records without rewriting or migrating them", async () => {
    const track = makeTrack("db-legacy-blob", {
      artwork: new NodeBlob(["legacy-cover"], { type: "image/png" }) as unknown as Blob,
    });
    const database = await openMusicLibraryDatabase();
    const transaction = database.transaction("tracks", "readwrite");
    const completed = new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
    });
    transaction.objectStore("tracks").put(track);
    await completed;

    const loaded = await getMusicTrack(track.id);
    expect(loaded?.blob).toBeInstanceOf(NodeBlob);
    expect(await readBlobText(loaded?.blob)).toBe("mp3");
    expect(loaded?.artwork).toBeInstanceOf(NodeBlob);
    expect(loaded?.artwork?.type).toBe("image/png");
    expect(await readBlobText(loaded?.artwork)).toBe("legacy-cover");

    const stored = await readStoredTrack(track.id);
    expect(stored.blob).toBeInstanceOf(NodeBlob);
    expect(stored.artwork).toBeInstanceOf(NodeBlob);
  });

  it("restores the original Blob and read-only metadata from IndexedDB", async () => {
    const track = makeTrack("db-store-roundtrip");
    await saveMusicTrack(track);

    const result = await listMusicTracks();
    const stored = result.find((item) => item.id === track.id);
    expect(stored?.fileName).toBe(track.fileName);
    expect(stored?.title).toBe(track.title);
    expect(stored?.blob.size).toBe(3);
    expect(stored?.blob.type).toBe("audio/mpeg");
  });

  it("waits for transaction abort and preserves the originating request error", async () => {
    const database = await openMusicLibraryDatabase();
    const conflictingId = "00000000000000000000000000000000";
    const seededPlaylist: MusicPlaylistRecord = {
      id: conflictingId,
      name: "Existing Playlist",
      kind: "manual",
      folderPath: null,
      trackIds: ["existing-track"],
      createdAt: 1,
      updatedAt: 1,
    };
    const seedTransaction = database.transaction("playlists", "readwrite");
    const seedDone = new Promise<void>((resolve, reject) => {
      seedTransaction.oncomplete = () => resolve();
      seedTransaction.onabort = () => reject(seedTransaction.error);
      seedTransaction.onerror = () => reject(seedTransaction.error);
    });
    seedTransaction.objectStore("playlists").add(seededPlaylist);
    await seedDone;

    const randomValuesSpy = vi.spyOn(globalThis.crypto, "getRandomValues");
    randomValuesSpy.mockImplementation((array) => {
      (array as Uint8Array).fill(0);
      return array;
    });

    try {
      await expect(
        createMusicPlaylist("Conflicting Playlist", ["existing-track"]),
      ).rejects.toMatchObject({
        name: "ConstraintError",
      });
    } finally {
      randomValuesSpy.mockRestore();
    }

    expect((await listMusicPlaylists()).find((playlist) => playlist.id === conflictingId)).toEqual(
      seededPlaylist,
    );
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
    await saveMusicPlayerState({
      ...DEFAULT_MUSIC_PLAYER_STATE,
      currentTrackId: track.id,
      queueTrackIds: [track.id],
      shuffledOrder: [track.id],
      positionSeconds: 28,
    });

    await deleteMusicTrack(track.id);
    expect(await getMusicPlayerState()).toMatchObject({
      currentTrackId: null,
      positionSeconds: 0,
      queueTrackIds: [],
      shuffledOrder: [],
    });
    expect((await listMusicTracks()).some((item) => item.id === track.id)).toBe(false);
    const saved = (await listMusicPlaylists()).find((item) => item.id === playlist.id);
    expect(saved?.trackIds).not.toContain(track.id);
  });

  it("clears a deleted Playlist reference while preserving its tracks and Queue", async () => {
    const track = makeTrack("db-delete-playlist-track");
    await saveMusicTrack(track);
    const playlist = await createMusicPlaylist("Playlist ที่ลบ", [track.id]);
    await saveMusicPlayerState({
      ...DEFAULT_MUSIC_PLAYER_STATE,
      currentTrackId: track.id,
      queueTrackIds: [track.id],
      shuffledOrder: [track.id],
      currentPlaylistId: playlist.id,
    });

    await deleteMusicPlaylist(playlist.id);

    expect(await getMusicPlayerState()).toMatchObject({
      currentTrackId: track.id,
      queueTrackIds: [track.id],
      currentPlaylistId: null,
    });
    expect((await listMusicTracks()).some((item) => item.id === track.id)).toBe(true);
    expect((await listMusicPlaylists()).some((item) => item.id === playlist.id)).toBe(false);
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

async function readStoredTrack(trackId: string): Promise<Record<string, unknown>> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction("tracks", "readonly");
  return new Promise((resolve, reject) => {
    const request = transaction.objectStore("tracks").get(trackId) as IDBRequest<
      Record<string, unknown> | undefined
    >;
    request.onsuccess = () => {
      if (!request.result) {
        reject(new Error(`Stored track not found: ${trackId}`));
        return;
      }
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
}

async function seedVersionOneLibrary(track: MusicTrackRecord, playlist: MusicPlaylistRecord) {
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(MUSIC_LIBRARY_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      const tracks = db.createObjectStore("tracks", { keyPath: "id" });
      tracks.createIndex("importedAt", "importedAt", { unique: false });
      tracks.createIndex("fingerprint", "fingerprint", { unique: false });
      tracks.createIndex("isFavorite", "isFavorite", { unique: false });
      const playlists = db.createObjectStore("playlists", { keyPath: "id" });
      playlists.createIndex("name", "name", { unique: false });
      playlists.createIndex("kind", "kind", { unique: false });
      playlists.createIndex("folderPath", "folderPath", { unique: false });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  const transaction = database.transaction(["tracks", "playlists"], "readwrite");
  const completed = new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
  transaction.objectStore("tracks").put(track);
  transaction.objectStore("playlists").put(playlist);
  await completed;
  database.close();
}
