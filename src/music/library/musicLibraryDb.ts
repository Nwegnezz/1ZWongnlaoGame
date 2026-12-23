import type {
  MusicPlaylistRecord,
  MusicStorageEstimate,
  MusicTrackRecord,
} from "./musicLibraryTypes";
import type { MusicPlayerState } from "../player/musicPlayerTypes";

export const MUSIC_LIBRARY_DB_NAME = "1z.music.library.v1";
const MUSIC_LIBRARY_DB_VERSION = 2;
const TRACKS_STORE = "tracks";
const PLAYLISTS_STORE = "playlists";
const PLAYER_STATE_STORE = "playerState";

type StoredMusicTrackRecord = Omit<MusicTrackRecord, "blob" | "artwork"> & {
  blob: ArrayBuffer | Blob;
  artwork: ArrayBuffer | Blob | null;
  artworkMimeType?: string;
};

function createId(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

let databasePromise: Promise<IDBDatabase> | null = null;

export function openMusicLibraryDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("อุปกรณ์นี้ไม่รองรับ IndexedDB"));
  }
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(MUSIC_LIBRARY_DB_NAME, MUSIC_LIBRARY_DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(TRACKS_STORE)) {
        const tracks = database.createObjectStore(TRACKS_STORE, { keyPath: "id" });
        tracks.createIndex("importedAt", "importedAt", { unique: false });
        tracks.createIndex("fingerprint", "fingerprint", { unique: false });
        tracks.createIndex("isFavorite", "isFavorite", { unique: false });
      }
      if (!database.objectStoreNames.contains(PLAYLISTS_STORE)) {
        const playlists = database.createObjectStore(PLAYLISTS_STORE, { keyPath: "id" });
        playlists.createIndex("name", "name", { unique: false });
        playlists.createIndex("kind", "kind", { unique: false });
        playlists.createIndex("folderPath", "folderPath", { unique: false });
      }
      // Version 2 is additive: never recreate, rename or clear the existing Library stores.
      if (!database.objectStoreNames.contains(PLAYER_STATE_STORE)) {
        database.createObjectStore(PLAYER_STATE_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => {
        database.close();
        databasePromise = null;
      };
      resolve(database);
    };
    request.onerror = () => {
      databasePromise = null;
      reject(request.error ?? new Error("เปิดคลังเพลงไม่สำเร็จ"));
    };
    request.onblocked = () => {
      databasePromise = null;
      reject(new Error("ฐานข้อมูลเพลงถูกเปิดค้างจากหน้าต่างอื่น กรุณาปิดแท็บ 1Z ที่เปิดซ้ำ"));
    };
  });
  return databasePromise;
}

function requestResult<T>(
  request: IDBRequest<T>,
  transactionCompletion?: Promise<void>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      const requestError = request.error ?? new Error("อ่านฐานข้อมูลไม่สำเร็จ");
      if (!transactionCompletion) {
        reject(requestError);
        return;
      }

      // Let the transaction finish aborting before the import flow starts its rollback.
      void transactionCompletion.then(
        () => reject(requestError),
        () => reject(requestError),
      );
    };
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    let requestError: DOMException | null = null;

    // Request errors bubble through the transaction before it aborts. Capture the
    // originating request error, but do not reject until the transaction is terminal.
    const onError = (event: Event) => {
      const request = event.target as IDBRequest<unknown> | null;
      requestError ??= request?.error ?? null;
    };
    const cleanup = () => {
      transaction.removeEventListener("error", onError);
      transaction.removeEventListener("complete", onComplete);
      transaction.removeEventListener("abort", onAbort);
    };
    const onComplete = () => {
      cleanup();
      resolve();
    };
    const onAbort = () => {
      cleanup();
      reject(requestError ?? transaction.error ?? new Error("ฐานข้อมูลยกเลิกการบันทึกโดยไม่ระบุสาเหตุ"));
    };

    transaction.addEventListener("error", onError);
    transaction.addEventListener("complete", onComplete, { once: true });
    transaction.addEventListener("abort", onAbort, { once: true });
  });
}

function readBlobAsArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === "function") return blob.arrayBuffer();
  if (typeof FileReader === "undefined") {
    return Promise.reject(new Error("เบราว์เซอร์ไม่สามารถอ่านข้อมูล Blob เป็น ArrayBuffer ได้"));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error("อ่านข้อมูลไฟล์เพลงเป็น ArrayBuffer ไม่สำเร็จ"));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error("อ่านข้อมูลไฟล์เพลงไม่สำเร็จ"));
    reader.onabort = () => reject(new Error("การอ่านข้อมูลไฟล์เพลงถูกยกเลิก"));
    reader.readAsArrayBuffer(blob);
  });
}

async function serializeMusicTrack(track: MusicTrackRecord): Promise<StoredMusicTrackRecord> {
  const [blob, artwork] = await Promise.all([
    readBlobAsArrayBuffer(track.blob),
    track.artwork ? readBlobAsArrayBuffer(track.artwork) : Promise.resolve(null),
  ]);

  return {
    ...track,
    blob,
    artwork,
    ...(track.artwork ? { artworkMimeType: track.artwork.type } : {}),
  };
}

function isBlob(value: ArrayBuffer | Blob): value is Blob {
  return (
    typeof value === "object" &&
    value !== null &&
    "size" in value &&
    typeof value.size === "number" &&
    "type" in value &&
    typeof value.type === "string" &&
    "slice" in value &&
    typeof value.slice === "function"
  );
}

function restoreMusicTrack(track: StoredMusicTrackRecord): MusicTrackRecord {
  const { blob: storedBlob, artwork: storedArtwork, artworkMimeType, ...metadata } = track;
  const blob = isBlob(storedBlob)
    ? storedBlob
    : new Blob([storedBlob], { type: track.mimeType });
  const artwork = storedArtwork
    ? isBlob(storedArtwork)
      ? storedArtwork
      : new Blob([storedArtwork], { type: artworkMimeType ?? "" })
    : null;

  return { ...metadata, blob, artwork };
}

function getErrorName(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    typeof error.name === "string"
  ) {
    return error.name;
  }
  return "UnknownError";
}

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "ไม่ทราบรายละเอียดข้อผิดพลาด";
}

function withOperationContext(operation: string, error: unknown): Error {
  const contextualError = new Error(`${operation}: ${getErrorMessage(error)}`, { cause: error });
  contextualError.name = getErrorName(error);
  return contextualError;
}

export async function getMusicTrack(trackId: string): Promise<MusicTrackRecord | undefined> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(TRACKS_STORE, "readonly");
  const done = transactionDone(transaction);
  const track = await requestResult(
    transaction.objectStore(TRACKS_STORE).get(trackId) as IDBRequest<
      StoredMusicTrackRecord | undefined
    >,
    done,
  );
  await done;
  return track ? restoreMusicTrack(track) : undefined;
}

export async function getMusicPlayerState(): Promise<MusicPlayerState | undefined> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(PLAYER_STATE_STORE, "readonly");
  const done = transactionDone(transaction);
  const state = await requestResult(
    transaction.objectStore(PLAYER_STATE_STORE).get("current") as IDBRequest<
      MusicPlayerState | undefined
    >,
    done,
  );
  await done;
  return state;
}

export async function saveMusicPlayerState(state: MusicPlayerState): Promise<void> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(PLAYER_STATE_STORE, "readwrite");
  const done = transactionDone(transaction);
  transaction.objectStore(PLAYER_STATE_STORE).put({ ...state, id: "current" });
  await done;
}

export async function listMusicTracks(): Promise<MusicTrackRecord[]> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(TRACKS_STORE, "readonly");
  const done = transactionDone(transaction);
  const tracks = await requestResult(
    transaction.objectStore(TRACKS_STORE).getAll() as IDBRequest<StoredMusicTrackRecord[]>,
    done,
  );
  await done;
  return tracks
    .map(restoreMusicTrack)
    .sort((a, b) => a.title.localeCompare(b.title, "th"));
}

export async function listMusicPlaylists(): Promise<MusicPlaylistRecord[]> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(PLAYLISTS_STORE, "readonly");
  const done = transactionDone(transaction);
  const playlists = await requestResult(
    transaction.objectStore(PLAYLISTS_STORE).getAll() as IDBRequest<MusicPlaylistRecord[]>,
    done,
  );
  await done;
  return playlists.sort((a, b) => a.name.localeCompare(b.name, "th"));
}

export async function findTrackByFingerprint(
  fingerprint: string,
): Promise<MusicTrackRecord | undefined> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(TRACKS_STORE, "readonly");
  const done = transactionDone(transaction);
  const track = await requestResult(
    transaction.objectStore(TRACKS_STORE).index("fingerprint").get(fingerprint) as IDBRequest<
      StoredMusicTrackRecord | undefined
    >,
    done,
  );
  await done;
  return track ? restoreMusicTrack(track) : undefined;
}

export async function saveMusicTrack(track: MusicTrackRecord): Promise<void> {
  try {
    // Convert Blob/File payloads before opening the transaction. IndexedDB receives
    // only ArrayBuffer values, avoiding WebKit's Blob/File structured-clone path.
    const storedTrack = await serializeMusicTrack(track);
    const database = await openMusicLibraryDatabase();
    const transaction = database.transaction(TRACKS_STORE, "readwrite");
    const done = transactionDone(transaction);
    transaction.objectStore(TRACKS_STORE).put(storedTrack);
    await done;
  } catch (error) {
    throw withOperationContext("บันทึกไฟล์เพลง", error);
  }
}

export async function createMusicPlaylist(
  name: string,
  trackIds: string[],
): Promise<MusicPlaylistRecord> {
  const normalizedName = name.trim();
  const uniqueTrackIds = Array.from(new Set(trackIds));
  if (!normalizedName) throw new Error("กรุณาตั้งชื่อ Playlist");
  if (uniqueTrackIds.length === 0) throw new Error("เลือกเพลงอย่างน้อย 1 เพลงก่อนสร้าง Playlist");

  const now = Date.now();
  const playlist: MusicPlaylistRecord = {
    id: createId(),
    name: normalizedName,
    kind: "manual",
    folderPath: null,
    trackIds: uniqueTrackIds,
    createdAt: now,
    updatedAt: now,
  };
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(PLAYLISTS_STORE, "readwrite");
  const done = transactionDone(transaction);
  transaction.objectStore(PLAYLISTS_STORE).add(playlist);
  await done;
  return playlist;
}

export async function upsertFolderPlaylist(
  name: string,
  folderPath: string,
  trackIds: string[],
): Promise<MusicPlaylistRecord> {
  try {
    const normalizedName = name.trim() || "เพลงจากโฟลเดอร์";
    const database = await openMusicLibraryDatabase();
    const transaction = database.transaction(PLAYLISTS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(PLAYLISTS_STORE);
    const all = await requestResult(store.getAll() as IDBRequest<MusicPlaylistRecord[]>, done);
    const existing = all.find(
      (playlist) => playlist.kind === "folder" && playlist.folderPath === folderPath,
    );
    const now = Date.now();
    const playlist: MusicPlaylistRecord = existing
      ? {
          ...existing,
          name: normalizedName,
          trackIds: Array.from(new Set(trackIds)),
          updatedAt: now,
        }
      : {
          id: createId(),
          name: normalizedName,
          kind: "folder",
          folderPath,
          trackIds: Array.from(new Set(trackIds)),
          createdAt: now,
          updatedAt: now,
        };
    store.put(playlist);
    await done;
    return playlist;
  } catch (error) {
    throw withOperationContext("บันทึก Playlist จากโฟลเดอร์", error);
  }
}

export async function addTracksToPlaylist(playlistId: string, trackIds: string[]): Promise<void> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(PLAYLISTS_STORE, "readwrite");
  const done = transactionDone(transaction);
  const store = transaction.objectStore(PLAYLISTS_STORE);
  const playlist = await requestResult(
    store.get(playlistId) as IDBRequest<MusicPlaylistRecord | undefined>,
    done,
  );
  if (!playlist) {
    await done;
    throw new Error("ไม่พบ Playlist ที่เลือก");
  }
  store.put({
    ...playlist,
    trackIds: Array.from(new Set([...playlist.trackIds, ...trackIds])),
    updatedAt: Date.now(),
  });
  await done;
}

export async function removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<void> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(PLAYLISTS_STORE, "readwrite");
  const done = transactionDone(transaction);
  const store = transaction.objectStore(PLAYLISTS_STORE);
  const playlist = await requestResult(
    store.get(playlistId) as IDBRequest<MusicPlaylistRecord | undefined>,
    done,
  );
  if (playlist) {
    store.put({
      ...playlist,
      trackIds: playlist.trackIds.filter((id) => id !== trackId),
      updatedAt: Date.now(),
    });
  }
  await done;
}

export async function moveTrackInPlaylist(
  playlistId: string,
  trackId: string,
  direction: "up" | "down",
): Promise<void> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(PLAYLISTS_STORE, "readwrite");
  const done = transactionDone(transaction);
  const store = transaction.objectStore(PLAYLISTS_STORE);
  const playlist = await requestResult(
    store.get(playlistId) as IDBRequest<MusicPlaylistRecord | undefined>,
    done,
  );
  if (!playlist) {
    await done;
    throw new Error("ไม่พบ Playlist ที่เลือก");
  }
  const trackIds = [...playlist.trackIds];
  const currentIndex = trackIds.indexOf(trackId);
  const targetIndex = currentIndex + (direction === "up" ? -1 : 1);
  if (currentIndex >= 0 && targetIndex >= 0 && targetIndex < trackIds.length) {
    [trackIds[currentIndex], trackIds[targetIndex]] = [
      trackIds[targetIndex],
      trackIds[currentIndex],
    ];
    store.put({ ...playlist, trackIds, updatedAt: Date.now() });
  }
  await done;
}

export async function deleteMusicPlaylist(playlistId: string): Promise<void> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction([PLAYLISTS_STORE, PLAYER_STATE_STORE], "readwrite");
  const done = transactionDone(transaction);
  transaction.objectStore(PLAYLISTS_STORE).delete(playlistId);

  const playerStateStore = transaction.objectStore(PLAYER_STATE_STORE);
  const stateRequest = playerStateStore.get("current") as IDBRequest<MusicPlayerState | undefined>;
  stateRequest.onsuccess = () => {
    const state = stateRequest.result;
    if (state?.currentPlaylistId === playlistId) {
      playerStateStore.put({ ...state, currentPlaylistId: null });
    }
  };

  await done;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("1z:music-library-changed"));
  }
}

export async function setTrackFavorite(trackId: string, isFavorite: boolean): Promise<void> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(TRACKS_STORE, "readwrite");
  const done = transactionDone(transaction);
  const store = transaction.objectStore(TRACKS_STORE);
  const track = await requestResult(
    store.get(trackId) as IDBRequest<StoredMusicTrackRecord | undefined>,
    done,
  );
  if (track) store.put({ ...track, isFavorite });
  await done;
}

export async function deleteMusicTrack(trackId: string): Promise<void> {
  const database = await openMusicLibraryDatabase();
  const transaction = database.transaction(
    [TRACKS_STORE, PLAYLISTS_STORE, PLAYER_STATE_STORE],
    "readwrite",
  );
  const done = transactionDone(transaction);
  transaction.objectStore(TRACKS_STORE).delete(trackId);

  const playlistsStore = transaction.objectStore(PLAYLISTS_STORE);
  const playlistsRequest = playlistsStore.getAll() as IDBRequest<MusicPlaylistRecord[]>;
  playlistsRequest.onsuccess = () => {
    for (const playlist of playlistsRequest.result) {
      if (playlist.trackIds.includes(trackId)) {
        playlistsStore.put({
          ...playlist,
          trackIds: playlist.trackIds.filter((id) => id !== trackId),
          updatedAt: Date.now(),
        });
      }
    }
  };

  const playerStateStore = transaction.objectStore(PLAYER_STATE_STORE);
  const playerStateRequest = playerStateStore.get("current") as IDBRequest<
    MusicPlayerState | undefined
  >;
  playerStateRequest.onsuccess = () => {
    const playerState = playerStateRequest.result;
    if (!playerState) return;
    playerStateStore.put({
      ...playerState,
      currentTrackId: playerState.currentTrackId === trackId ? null : playerState.currentTrackId,
      positionSeconds: playerState.currentTrackId === trackId ? 0 : playerState.positionSeconds,
      queueTrackIds: playerState.queueTrackIds.filter((id) => id !== trackId),
      shuffledOrder: playerState.shuffledOrder.filter((id) => id !== trackId),
      currentPlaylistId: playerState.currentPlaylistId,
    });
  };

  await done;
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("1z:music-library-track-deleted", { detail: { trackId } }),
    );
  }
}

export async function getMusicStorageEstimate(): Promise<MusicStorageEstimate> {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
    return { usage: null, quota: null, persisted: null, persistenceSupported: false };
  }
  const storage = navigator.storage;
  const [estimate, persisted] = await Promise.all([
    storage.estimate().catch(() => ({}) as StorageEstimate),
    storage.persisted?.().catch(() => null) ?? Promise.resolve(null),
  ]);
  return {
    usage: typeof estimate.usage === "number" ? estimate.usage : null,
    quota: typeof estimate.quota === "number" ? estimate.quota : null,
    persisted,
    persistenceSupported: typeof storage.persist === "function",
  };
}

export async function requestMusicStoragePersistence(): Promise<boolean | null> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) return null;
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
