import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { Icon } from "../../components/Icon";
import { navigateMusic, useMusicPlayer } from "../player/MusicPlayerProvider";
import {
  addTracksToPlaylist,
  createMusicPlaylist,
  deleteMusicPlaylist,
  deleteMusicTrack,
  getMusicStorageEstimate,
  listMusicPlaylists,
  listMusicTracks,
  moveTrackInPlaylist,
  removeTrackFromPlaylist,
  setTrackFavorite,
} from "./musicLibraryDb";
import { getFolderImportRoot, importMusicFiles } from "./importMusicFiles";
import type {
  MusicImportProgress,
  MusicPlaylistRecord,
  MusicStorageEstimate,
  MusicTrackRecord,
} from "./musicLibraryTypes";
import "./MusicLibraryPage.css";

type LibraryTab = "all" | "favorites" | "playlists";
type DeleteTarget =
  { kind: "track"; id: string; label: string } | { kind: "playlist"; id: string; label: string };

function TrackArtwork({ track }: { track: MusicTrackRecord }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!track.artwork) {
      setUrl(null);
      return;
    }
    const nextUrl = URL.createObjectURL(track.artwork);
    setUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [track.artwork]);

  return (
    <div className="music-library-artwork">
      {url ? (
        <img src={url} alt="" />
      ) : (
        <Icon name={track.mediaKind === "video" ? "video" : "music"} size={22} />
      )}
    </div>
  );
}

function formatBytes(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes)) return "ไม่ทราบ";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const value = bytes / (1024 * 1024);
  return value >= 1024 ? `${(value / 1024).toFixed(1)} GB` : `${value.toFixed(1)} MB`;
}

function formatDuration(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return "--:--";
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}

function navigateHome(): void {
  window.history.pushState({}, "", "/");
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "auto" });
}

export function MusicLibraryPage() {
  const { startQueue, addToQueue, playNext } = useMusicPlayer();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const isMountedRef = useRef(false);
  const [tracks, setTracks] = useState<MusicTrackRecord[]>([]);
  const [playlists, setPlaylists] = useState<MusicPlaylistRecord[]>([]);
  const [storage, setStorage] = useState<MusicStorageEstimate | null>(null);
  const [tab, setTab] = useState<LibraryTab>("all");
  const [activePlaylistId, setActivePlaylistId] = useState("");
  const [selectedTrackIds, setSelectedTrackIds] = useState<string[]>([]);
  const [playlistName, setPlaylistName] = useState("");
  const [playlistTargetId, setPlaylistTargetId] = useState("");
  const [search, setSearch] = useState("");
  const [progress, setProgress] = useState<MusicImportProgress | null>(null);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const refresh = useCallback(async () => {
    const [nextTracks, nextPlaylists, nextStorage] = await Promise.all([
      listMusicTracks(),
      listMusicPlaylists(),
      getMusicStorageEstimate(),
    ]);
    if (!isMountedRef.current) return;
    setTracks(nextTracks);
    setPlaylists(nextPlaylists);
    setStorage(nextStorage);
    setSelectedTrackIds((current) =>
      current.filter((id) => nextTracks.some((track) => track.id === id)),
    );
    setActivePlaylistId((current) =>
      current && nextPlaylists.some((playlist) => playlist.id === current)
        ? current
        : (nextPlaylists[0]?.id ?? ""),
    );
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    void refresh().catch((cause: unknown) => {
      if (isMountedRef.current) {
        setError(cause instanceof Error ? cause.message : "เปิดคลังเพลงไม่สำเร็จ");
      }
    });
    return () => {
      isMountedRef.current = false;
    };
  }, [refresh]);

  useEffect(() => {
    folderInputRef.current?.setAttribute("webkitdirectory", "");
    folderInputRef.current?.setAttribute("directory", "");
  }, []);

  const trackMap = useMemo(() => new Map(tracks.map((track) => [track.id, track])), [tracks]);
  const activePlaylist = playlists.find((playlist) => playlist.id === activePlaylistId) ?? null;
  const normalizedSearch = search.trim().toLocaleLowerCase("th");

  const visibleTracks = useMemo(() => {
    let source = tracks;
    if (tab === "favorites") source = source.filter((track) => track.isFavorite);
    if (tab === "playlists") {
      source = activePlaylist
        ? activePlaylist.trackIds
            .map((id) => trackMap.get(id))
            .filter((track): track is MusicTrackRecord => Boolean(track))
        : [];
    }
    if (!normalizedSearch) return source;
    return source.filter((track) =>
      [track.title, track.artist, track.album, track.fileName, track.relativePath]
        .filter(Boolean)
        .some((value) => value?.toLocaleLowerCase("th").includes(normalizedSearch)),
    );
  }, [activePlaylist, normalizedSearch, tab, trackMap, tracks]);

  const handleImport = async (files: File[], folderName: string | null) => {
    if (files.length === 0) return;
    setError("");
    setNotice("");
    setImporting(true);
    setProgress({ completed: 0, total: files.length, currentFileName: "" });
    try {
      const folder = folderName ? { folderName, folderPath: folderName } : null;
      const result = await importMusicFiles(files, folder, setProgress);
      await refresh();
      if (result.playlistId) {
        setTab("playlists");
        setActivePlaylistId(result.playlistId);
      } else {
        setTab("all");
      }
      setSelectedTrackIds([]);
      setNotice(
        `นำเข้าใหม่ ${result.imported} รายการ · พบของเดิม ${result.reused} รายการ · ข้าม ${result.skipped} รายการ`,
      );
      if (result.messages.length > 0)
        setNotice((current) => `${current} — ${result.messages.slice(0, 2).join(" / ")}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "นำเข้าไฟล์ไม่สำเร็จ");
      await refresh().catch(() => undefined);
    } finally {
      setImporting(false);
      setProgress(null);
    }
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    void handleImport(files, null);
  };

  const onFolderChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    const folderName = getFolderImportRoot(files);
    event.currentTarget.value = "";
    if (!folderName) {
      setError("เบราว์เซอร์นี้ไม่ส่งข้อมูลโฟลเดอร์ กรุณาลองเลือกโฟลเดอร์อีกครั้ง หรือเพิ่มไฟล์ทีละชุด");
      return;
    }
    void handleImport(files, folderName);
  };

  const toggleSelected = (trackId: string) => {
    setSelectedTrackIds((current) =>
      current.includes(trackId) ? current.filter((id) => id !== trackId) : [...current, trackId],
    );
  };

  const toggleSelectAll = () => {
    const allVisibleSelected =
      visibleTracks.length > 0 &&
      visibleTracks.every((track) => selectedTrackIds.includes(track.id));
    setSelectedTrackIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleTracks.some((track) => track.id === id))
        : Array.from(new Set([...current, ...visibleTracks.map((track) => track.id)])),
    );
  };

  const handleCreatePlaylist = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const playlist = await createMusicPlaylist(playlistName, selectedTrackIds);
      setPlaylistName("");
      setSelectedTrackIds([]);
      await refresh();
      setTab("playlists");
      setActivePlaylistId(playlist.id);
      setNotice(`สร้าง Playlist “${playlist.name}” แล้ว`);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "สร้าง Playlist ไม่สำเร็จ");
    }
  };

  const handleAddToPlaylist = async () => {
    if (!playlistTargetId || selectedTrackIds.length === 0) return;
    try {
      await addTracksToPlaylist(playlistTargetId, selectedTrackIds);
      const target = playlists.find((playlist) => playlist.id === playlistTargetId);
      setSelectedTrackIds([]);
      await refresh();
      setNotice(`เพิ่มเพลงลง Playlist “${target?.name ?? ""}” แล้ว`);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "เพิ่มเพลงลง Playlist ไม่สำเร็จ");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === "track") {
        await deleteMusicTrack(deleteTarget.id);
        setNotice("ลบเพลงออกจากคลัง 1Z แล้ว ไฟล์ต้นฉบับในอุปกรณ์ไม่ถูกลบ");
      } else {
        await deleteMusicPlaylist(deleteTarget.id);
        setNotice("ลบ Playlist แล้ว เพลงยังอยู่ในคลังเพลง");
      }
      setDeleteTarget(null);
      await refresh();
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ลบรายการไม่สำเร็จ");
    }
  };

  const handleFavorite = async (track: MusicTrackRecord) => {
    try {
      await setTrackFavorite(track.id, !track.isFavorite);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "บันทึกรายการโปรดไม่สำเร็จ");
    }
  };

  const handleRemoveFromPlaylist = async (trackId: string) => {
    if (!activePlaylist) return;
    await removeTrackFromPlaylist(activePlaylist.id, trackId);
    await refresh();
  };

  const handleMoveTrack = async (trackId: string, direction: "up" | "down") => {
    if (!activePlaylist) return;
    await moveTrackInPlaylist(activePlaylist.id, trackId, direction);
    await refresh();
  };

  const playTrack = async (track: MusicTrackRecord) => {
    if (track.mediaKind !== "audio") {
      setError("Phase นี้รองรับการเล่นไฟล์ Audio เท่านั้น");
      return;
    }
    const sourceTracks = visibleTracks.filter((item) => item.mediaKind === "audio");
    await startQueue(
      sourceTracks.map((item) => item.id),
      track.id,
      tab === "playlists" ? (activePlaylist?.id ?? null) : null,
      sourceTracks,
    );
    navigateMusic("/music/player");
  };

  const playVisibleTracks = async () => {
    const sourceTracks = visibleTracks.filter((item) => item.mediaKind === "audio");
    if (sourceTracks.length === 0) {
      setError("ไม่มีเพลง Audio ในรายการที่เลือก");
      return;
    }
    await startQueue(
      sourceTracks.map((item) => item.id),
      sourceTracks[0].id,
      tab === "playlists" ? (activePlaylist?.id ?? null) : null,
      sourceTracks,
    );
    navigateMusic("/music/player");
  };

  const storagePercent =
    storage?.usage !== null && storage?.usage !== undefined && storage?.quota
      ? Math.min(100, Math.round((storage.usage / storage.quota) * 100))
      : null;

  return (
    <main className="music-library-page">
      <div className="music-library-shell">
        <header className="music-library-header">
          <button className="music-library-back" type="button" onClick={navigateHome}>
            <Icon name="arrow-left" size={18} />
            หน้าแรก
          </button>
          <div className="music-library-header-actions">
            <p className="music-library-eyebrow">1Z / PHASE 11.2 · MUSIC LIBRARY</p>
            <button
              className="music-library-player-open"
              type="button"
              onClick={() => navigateMusic("/music/player")}
            >
              <Icon name="music" size={17} /> เปิด Music Player
            </button>
          </div>
          <h1>คลังเพลงของเรา</h1>
          <p className="music-library-intro">
            เพิ่มเพลงจากเครื่อง จัด Playlist และเก็บคลังเพลงส่วนตัวไว้ใน 1Z บนอุปกรณ์นี้
          </p>
        </header>

        <section
          className="music-library-import-panel"
          aria-labelledby="music-library-import-title"
        >
          <div className="music-library-import-copy">
            <p className="music-library-kicker">LOCAL COLLECTION</p>
            <h2 id="music-library-import-title">เพิ่มเพลงเข้าคลัง</h2>
            <p>ไฟล์จะถูกเก็บไว้ในพื้นที่ของ 1Z บนอุปกรณ์นี้ ไม่ได้อัปโหลดไป Server</p>
          </div>
          <div className="music-library-import-actions">
            <input
              ref={fileInputRef}
              className="music-library-visually-hidden"
              type="file"
              accept="audio/*,video/mp4,.mp3,.m4a,.aac,.wav,.ogg,.oga,.opus,.flac,.aif,.aiff,.mp4"
              multiple
              onChange={onFileChange}
              tabIndex={-1}
            />
            <input
              ref={folderInputRef}
              className="music-library-visually-hidden"
              type="file"
              accept="audio/*,video/mp4,.mp3,.m4a,.aac,.wav,.ogg,.oga,.opus,.flac,.aif,.aiff,.mp4"
              multiple
              onChange={onFolderChange}
              tabIndex={-1}
            />
            <button
              className="music-library-primary"
              type="button"
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
            >
              <Icon name="plus" size={18} />
              เลือกไฟล์เพลง
            </button>
            <button
              className="music-library-secondary"
              type="button"
              disabled={importing}
              onClick={() => folderInputRef.current?.click()}
            >
              <Icon name="folder" size={18} />
              เลือกทั้งโฟลเดอร์
            </button>
          </div>
          {importing && progress && (
            <div className="music-library-progress" role="status" aria-live="polite">
              <div className="music-library-progress-copy">
                <span>
                  กำลังนำเข้า {Math.min(progress.completed + 1, progress.total)} / {progress.total}
                </span>
                <span>{progress.currentFileName}</span>
              </div>
              <progress max={progress.total} value={progress.completed} />
            </div>
          )}
        </section>

        <section className="music-library-storage" aria-label="พื้นที่จัดเก็บ">
          <div className="music-library-storage-heading">
            <div>
              <p className="music-library-kicker">ON THIS DEVICE</p>
              <h2>พื้นที่จัดเก็บ</h2>
            </div>
            <strong>{formatBytes(storage?.usage ?? null)}</strong>
          </div>
          <div className="music-library-storage-track">
            <span style={{ width: storagePercent === null ? "0%" : `${storagePercent}%` }} />
          </div>
          <div className="music-library-storage-foot">
            <span>
              {storage?.quota
                ? `จากพื้นที่ประมาณ ${formatBytes(storage.quota)}`
                : "เบราว์เซอร์ไม่รายงานขนาดพื้นที่"}
            </span>
            <span>
              {storage?.persisted === true
                ? "เก็บข้อมูลแบบ Persistent"
                : storage?.persisted === false
                  ? "Browser ยังอาจล้างข้อมูลเมื่อพื้นที่เครื่องตึง"
                  : "สถานะพื้นที่จัดเก็บยังไม่พร้อม"}
            </span>
          </div>
          <p className="music-library-storage-disclaimer">
            ตัวเลขเป็นค่าประมาณของ 1Z ทั้ง Origin รวมไฟล์แอปและข้อมูลเว็บไซต์ ไม่ใช่เฉพาะเพลง
          </p>
        </section>

        {(notice || error) && (
          <div
            className={error ? "music-library-feedback is-error" : "music-library-feedback"}
            role={error ? "alert" : "status"}
          >
            {error || notice}
            <button
              type="button"
              aria-label="ปิดข้อความ"
              onClick={() => {
                setNotice("");
                setError("");
              }}
            >
              ปิด
            </button>
          </div>
        )}

        <section className="music-library-collection">
          <div className="music-library-collection-heading">
            <div>
              <p className="music-library-kicker">YOUR MUSIC</p>
              <h2>
                {tab === "playlists" ? "Playlist" : tab === "favorites" ? "เพลงโปรด" : "เพลงทั้งหมด"}
              </h2>
              <p>
                {tracks.length} รายการในคลัง · {playlists.length} Playlist
              </p>
            </div>
            <label className="music-library-search">
              <span className="music-library-visually-hidden">ค้นหาเพลง</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder="ค้นหาเพลง / ศิลปิน"
              />
            </label>
          </div>

          {visibleTracks.some((track) => track.mediaKind === "audio") && (
            <div className="music-library-play-all-row">
              <span>
                {visibleTracks.filter((track) => track.mediaKind === "audio").length} เพลงที่เล่นได้
              </span>
              <button
                type="button"
                className="music-library-play-all"
                onClick={() => void playVisibleTracks()}
              >
                <Icon name="music" size={16} /> เล่นรายการนี้
              </button>
            </div>
          )}

          <fieldset className="music-library-tabs">
            <legend>ประเภทคลังเพลง</legend>
            <button
              type="button"
              aria-pressed={tab === "all"}
              className={tab === "all" ? "is-active" : ""}
              onClick={() => {
                setTab("all");
                setSelectedTrackIds([]);
              }}
            >
              เพลงทั้งหมด
            </button>
            <button
              type="button"
              aria-pressed={tab === "favorites"}
              className={tab === "favorites" ? "is-active" : ""}
              onClick={() => {
                setTab("favorites");
                setSelectedTrackIds([]);
              }}
            >
              เพลงโปรด
            </button>
            <button
              type="button"
              aria-pressed={tab === "playlists"}
              className={tab === "playlists" ? "is-active" : ""}
              onClick={() => {
                setTab("playlists");
                setSelectedTrackIds([]);
              }}
            >
              Playlist
            </button>
          </fieldset>

          {tab === "playlists" && (
            <div className="music-library-playlists">
              {playlists.length === 0 ? (
                <p className="music-library-empty-inline">
                  ยังไม่มี Playlist เลือกเพลงด้านล่างแล้วสร้าง Playlist ได้เลย
                </p>
              ) : (
                playlists.map((playlist) => (
                  <div
                    className={
                      activePlaylistId === playlist.id
                        ? "music-library-playlist is-active"
                        : "music-library-playlist"
                    }
                    key={playlist.id}
                  >
                    <button type="button" onClick={() => setActivePlaylistId(playlist.id)}>
                      <span className="music-library-playlist-icon">
                        <Icon name={playlist.kind === "folder" ? "folder" : "list"} size={19} />
                      </span>
                      <span>
                        <strong>{playlist.name}</strong>
                        <small>
                          {playlist.trackIds.length} เพลง ·{" "}
                          {playlist.kind === "folder" ? "จากโฟลเดอร์" : "สร้างเอง"}
                        </small>
                      </span>
                    </button>
                    <button
                      className="music-library-playlist-delete"
                      type="button"
                      aria-label={`ลบ Playlist ${playlist.name}`}
                      onClick={() =>
                        setDeleteTarget({ kind: "playlist", id: playlist.id, label: playlist.name })
                      }
                    >
                      ลบ
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab !== "playlists" && tracks.length > 0 && (
            <div className="music-library-selection">
              <label>
                <input
                  type="checkbox"
                  checked={
                    visibleTracks.length > 0 &&
                    visibleTracks.every((track) => selectedTrackIds.includes(track.id))
                  }
                  onChange={toggleSelectAll}
                />{" "}
                เลือกทั้งหมดที่แสดง
              </label>
              {selectedTrackIds.length > 0 && <span>เลือก {selectedTrackIds.length} เพลง</span>}
            </div>
          )}

          {tab !== "playlists" && selectedTrackIds.length > 0 && (
            <div className="music-library-bulk-actions">
              <form onSubmit={handleCreatePlaylist}>
                <input
                  value={playlistName}
                  onChange={(event) => setPlaylistName(event.currentTarget.value)}
                  placeholder="ชื่อ Playlist ใหม่"
                  aria-label="ชื่อ Playlist ใหม่"
                  maxLength={60}
                />
                <button type="submit" disabled={!playlistName.trim()}>
                  สร้างจากเพลงที่เลือก
                </button>
              </form>
              {playlists.length > 0 && (
                <div className="music-library-add-existing">
                  <select
                    value={playlistTargetId}
                    onChange={(event) => setPlaylistTargetId(event.currentTarget.value)}
                    aria-label="เลือก Playlist ที่ต้องการเพิ่มเพลง"
                  >
                    <option value="">เพิ่มลง Playlist เดิม...</option>
                    {playlists.map((playlist) => (
                      <option value={playlist.id} key={playlist.id}>
                        {playlist.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!playlistTargetId}
                    onClick={() => void handleAddToPlaylist()}
                  >
                    เพิ่มเพลง
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === "playlists" && activePlaylist && (
            <div className="music-library-active-playlist">
              <div>
                <strong>{activePlaylist.name}</strong>
                <span>{activePlaylist.trackIds.length} เพลง</span>
              </div>
            </div>
          )}

          {visibleTracks.length === 0 ? (
            <div className="music-library-empty">
              <span className="music-library-empty-mark">
                <Icon name={tab === "playlists" ? "list" : "music"} size={30} />
              </span>
              <h3>
                {tab === "playlists" && !activePlaylist
                  ? "เลือก Playlist เพื่อดูเพลง"
                  : tab === "favorites"
                    ? "ยังไม่มีเพลงโปรด"
                    : tab === "playlists" && activePlaylist
                      ? "Playlist นี้ยังไม่มีเพลง"
                      : tracks.length === 0
                        ? "คลังเพลงยังว่างอยู่"
                        : "ไม่พบเพลงที่ค้นหา"}
              </h3>
              <p>
                {tracks.length === 0
                  ? "เลือกไฟล์เพลงหรือโฟลเดอร์จากอุปกรณ์เพื่อเริ่มสร้างคลังเพลงส่วนตัว"
                  : tab === "favorites"
                    ? "แตะรูปหัวใจข้างเพลงเพื่อเพิ่มเพลงโปรด"
                    : "เพลงที่นำเข้าจะอยู่ในอุปกรณ์นี้และพร้อมใช้ในขั้น Music Player"}
              </p>
              {tracks.length === 0 && (
                <button
                  className="music-library-primary"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Icon name="plus" size={18} /> เพิ่มเพลงแรก
                </button>
              )}
            </div>
          ) : (
            <div className="music-library-track-list">
              {visibleTracks.map((track, index) => {
                const inPlaylist = tab === "playlists" && activePlaylist;
                return (
                  <article
                    className={
                      inPlaylist ? "music-library-track is-in-playlist" : "music-library-track"
                    }
                    key={track.id}
                  >
                    {tab !== "playlists" && (
                      <input
                        type="checkbox"
                        aria-label={`เลือกเพลง ${track.title}`}
                        checked={selectedTrackIds.includes(track.id)}
                        onChange={() => toggleSelected(track.id)}
                      />
                    )}
                    <TrackArtwork track={track} />
                    <div className="music-library-track-copy">
                      <strong>{track.title}</strong>
                      <span>{track.artist || track.album || track.fileName}</span>
                      <small>{track.relativePath}</small>
                    </div>
                    <div className="music-library-track-meta">
                      <span>
                        {track.mediaKind === "video"
                          ? "MP4"
                          : track.mimeType.replace("audio/", "").toUpperCase()}
                      </span>
                      <span>
                        {formatDuration(track.durationSeconds)} · {formatBytes(track.size)}
                      </span>
                    </div>
                    <div className="music-library-track-actions">
                      {track.mediaKind === "audio" && (
                        <>
                          <button
                            type="button"
                            aria-label={`เล่น ${track.title}`}
                            onClick={() => void playTrack(track)}
                          >
                            เล่น
                          </button>
                          <button
                            type="button"
                            aria-label={`เพิ่ม ${track.title} ลงคิว`}
                            onClick={() => addToQueue(track.id)}
                          >
                            +คิว
                          </button>
                          <button
                            type="button"
                            aria-label={`เล่น ${track.title} ถัดไป`}
                            onClick={() => playNext(track.id)}
                          >
                            ถัดไป
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className={track.isFavorite ? "is-favorite" : ""}
                        aria-label={
                          track.isFavorite
                            ? `นำ ${track.title} ออกจากเพลงโปรด`
                            : `เพิ่ม ${track.title} เป็นเพลงโปรด`
                        }
                        onClick={() => void handleFavorite(track)}
                      >
                        <Icon name="heart" size={18} />
                      </button>
                      {inPlaylist ? (
                        <>
                          <button
                            type="button"
                            aria-label={`เลื่อน ${track.title} ขึ้น`}
                            disabled={index === 0}
                            onClick={() => void handleMoveTrack(track.id, "up")}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            aria-label={`เลื่อน ${track.title} ลง`}
                            disabled={index === visibleTracks.length - 1}
                            onClick={() => void handleMoveTrack(track.id, "down")}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            aria-label={`นำ ${track.title} ออกจาก Playlist`}
                            onClick={() => void handleRemoveFromPlaylist(track.id)}
                          >
                            นำออก
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          aria-label={`ลบ ${track.title} ออกจากคลัง`}
                          onClick={() =>
                            setDeleteTarget({ kind: "track", id: track.id, label: track.title })
                          }
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <p className="music-library-readonly-note">
            ข้อมูลเพลงและไฟล์ต้นฉบับเป็นแบบอ่านอย่างเดียว · 1Z จะไม่เขียน Tag กลับเข้าไฟล์
          </p>
        </section>

        <footer className="music-library-footer">
          <span>1Z MUSIC LIBRARY</span>
          <span>ไฟล์อยู่บนอุปกรณ์นี้ · ไม่ส่งขึ้น Server</span>
        </footer>
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title={deleteTarget.kind === "track" ? "ลบเพลงออกจากคลัง?" : "ลบ Playlist นี้?"}
          description={
            deleteTarget.kind === "track"
              ? `“${deleteTarget.label}” จะถูกลบเฉพาะสำเนาที่เก็บใน 1Z ไฟล์ต้นฉบับในอุปกรณ์จะไม่ถูกลบ และเพลงจะถูกนำออกจาก Playlist ที่เกี่ยวข้อง`
              : `“${deleteTarget.label}” จะถูกลบ แต่เพลงทั้งหมดจะยังอยู่ในคลังเพลง`
          }
          confirmLabel="ยืนยันลบ"
          cancelLabel="เก็บไว้"
          onConfirm={() => void confirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </main>
  );
}
