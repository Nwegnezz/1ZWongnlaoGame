import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getMusicPlayerState, getMusicTrack, listMusicTracks, saveMusicPlayerState, setTrackFavorite } from "../library/musicLibraryDb";
import type { MusicTrackRecord } from "../library/musicLibraryTypes";
import { createShuffledOrder, getNextTrackId, getPreviousTrackId, sanitizeMusicPlayerState, uniqueTrackIds } from "./musicPlayerModel";
import { DEFAULT_MUSIC_PLAYER_STATE, type MusicPlayerState } from "./musicPlayerTypes";
import { setGameSfxVolume, subscribeToImportantGameSfxActivity } from "../../feedback/feedbackEngine";

type PlaybackPath = "web-audio" | "direct";
type Graph = { context: AudioContext; musicGain: GainNode; analyser: AnalyserNode; duckGain: GainNode };
type PlayerContext = {
  state: MusicPlayerState; currentTrack: MusicTrackRecord | null; queueTracks: MusicTrackRecord[];
  isPlaying: boolean; currentTime: number; duration: number; error: string;
  playbackPath: PlaybackPath | null; analyser: AnalyserNode | null;
  startQueue: (ids: string[], currentId: string, playlistId?: string | null) => Promise<void>;
  play: () => Promise<void>; pause: () => void; next: () => Promise<void>; previous: () => Promise<void>;
  seek: (seconds: number) => void; toggleShuffle: () => void; cycleRepeat: () => void;
  addToQueue: (id: string) => void; playNext: (id: string) => void;
  moveQueueTrack: (id: string, direction: "up" | "down") => void;
  removeQueueTrack: (id: string) => void; clearQueue: () => void; toggleFavorite: () => Promise<void>;
  setMusicVolume: (value: number) => void; setGameSfxVolumeValue: (value: number) => void;
  setMixMode: (mode: MusicPlayerState["mixMode"]) => void; setDuckMultiplier: (value: number) => void;
  setVisualizer: (patch: Partial<MusicPlayerState["visualizer"]>) => void; hidePlayer: () => void;
};
const Context = createContext<PlayerContext | null>(null);
const clamp = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 1));

export function navigateMusic(path: string) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "auto" });
}

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const webAudioRef = useRef<HTMLAudioElement>(null);
  const directAudioRef = useRef<HTMLAudioElement>(null);
  const graphRef = useRef<Graph | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrackRef = useRef<MusicTrackRecord | null>(null);
  const stateRef = useRef<MusicPlayerState>(DEFAULT_MUSIC_PLAYER_STATE);
  const autoPausedRef = useRef(false);
  const manualPauseRef = useRef(false);
  const activityCountRef = useRef(0);
  const nextRef = useRef<() => Promise<void>>(async () => undefined);

  const [state, setState] = useState(DEFAULT_MUSIC_PLAYER_STATE);
  const [currentTrack, setCurrentTrack] = useState<MusicTrackRecord | null>(null);
  const [queueTracks, setQueueTracks] = useState<MusicTrackRecord[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [playbackPath, setPlaybackPath] = useState<PlaybackPath | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const commit = useCallback((next: MusicPlayerState) => {
    const value = { ...next, id: "current" as const };
    stateRef.current = value;
    setState(value);
    void saveMusicPlayerState(value).catch(() => setError("บันทึกสถานะ Music Player ไม่สำเร็จ"));
  }, []);

  const refreshQueue = useCallback(async (ids: string[]) => {
    const tracks = await listMusicTracks();
    const map = new Map(tracks.map((item) => [item.id, item]));
    setQueueTracks(ids.map((id) => map.get(id)).filter((item): item is MusicTrackRecord => Boolean(item)));
  }, []);

  const commitQueue = useCallback((next: MusicPlayerState) => {
    const ids = uniqueTrackIds(next.queueTrackIds);
    const shuffled = next.shuffleEnabled ? uniqueTrackIds(next.shuffledOrder).filter((id) => ids.includes(id)) : next.shuffledOrder;
    commit({ ...next, queueTrackIds: ids, shuffledOrder: shuffled });
    void refreshQueue(ids).catch(() => undefined);
  }, [commit, refreshQueue]);

  const prepareTrack = useCallback(async (id: string, position = 0) => {
    const track = await getMusicTrack(id);
    if (!track || track.mediaKind !== "audio") throw new Error("ไม่พบไฟล์ Audio ในคลังเพลง");
    const url = URL.createObjectURL(track.blob);
    const previous = objectUrlRef.current;
    webAudioRef.current?.pause();
    directAudioRef.current?.pause();
    for (const audio of [webAudioRef.current, directAudioRef.current]) {
      if (!audio) continue;
      audio.src = url;
      audio.load();
      if (position > 0) audio.addEventListener("loadedmetadata", () => {
        try { audio.currentTime = Math.min(position, Number.isFinite(audio.duration) ? audio.duration : position); } catch { /* wait for seekable data */ }
      }, { once: true });
    }
    objectUrlRef.current = url;
    if (previous) URL.revokeObjectURL(previous);
    currentTrackRef.current = track;
    setCurrentTrack(track);
    setCurrentTime(position);
    setDuration(track.durationSeconds ?? 0);
    setError("");
  }, []);

  const ensureGraph = useCallback((): Graph | null => {
    if (graphRef.current) return graphRef.current;
    const media = webAudioRef.current;
    if (!media) return null;
    const w = window as Window & { webkitAudioContext?: typeof AudioContext };
    const Constructor = window.AudioContext ?? w.webkitAudioContext;
    if (!Constructor) return null;
    try {
      const context = new Constructor();
      const source = context.createMediaElementSource(media);
      const musicGain = context.createGain();
      const analyserNode = context.createAnalyser();
      const duckGain = context.createGain();
      analyserNode.fftSize = 1024;
      analyserNode.smoothingTimeConstant = 0.78;
      musicGain.gain.value = stateRef.current.musicVolume;
      duckGain.gain.value = 1;
      source.connect(musicGain);
      musicGain.connect(analyserNode);
      analyserNode.connect(duckGain);
      duckGain.connect(context.destination);
      graphRef.current = { context, musicGain, analyser: analyserNode, duckGain };
      setAnalyser(analyserNode);
      return graphRef.current;
    } catch {
      return null;
    }
  }, []);

  const play = useCallback(async () => {
    const saved = stateRef.current;
    const id = saved.currentTrackId ?? saved.queueTrackIds[0];
    if (!id) { setError("เลือกเพลงจาก Music Library ก่อนเริ่มเล่น"); return; }
    try {
      if (!objectUrlRef.current || currentTrackRef.current?.id !== id) await prepareTrack(id, saved.positionSeconds);
      const primary = webAudioRef.current;
      if (!primary) throw new Error("ไม่พบตัวเล่นเสียง");
      const graph = ensureGraph();
      if (graph) {
        try {
          // Resume and media.play are called together from the explicit Play action.
          const resume = graph.context.state === "running" ? Promise.resolve() : graph.context.resume();
          const start = primary.play();
          activeAudioRef.current = primary;
          setPlaybackPath("web-audio");
          await Promise.all([resume, start]);
          manualPauseRef.current = false;
          autoPausedRef.current = false;
          setError("");
          return;
        } catch {
          primary.pause();
        }
      }
      const fallback = directAudioRef.current;
      if (!fallback) throw new Error("ไม่พบตัวเล่นเสียงสำรอง");
      fallback.volume = stateRef.current.musicVolume;
      fallback.currentTime = primary.currentTime || stateRef.current.positionSeconds;
      const start = fallback.play();
      activeAudioRef.current = fallback;
      setPlaybackPath("direct");
      await start;
      manualPauseRef.current = false;
      autoPausedRef.current = false;
      setError("กำลังใช้ Direct Media สำรอง; Volume และ Visualizer อาจมีข้อจำกัด");
    } catch (cause) {
      setIsPlaying(false);
      setError(cause instanceof Error ? cause.message : "เริ่มเล่นเพลงไม่สำเร็จ");
    }
  }, [ensureGraph, prepareTrack]);

  const pause = useCallback(() => {
    manualPauseRef.current = true;
    autoPausedRef.current = false;
    const audio = activeAudioRef.current;
    audio?.pause();
    const position = audio?.currentTime ?? currentTime;
    setCurrentTime(position);
    commit({ ...stateRef.current, positionSeconds: position });
  }, [commit, currentTime]);

  const selectAndPlay = useCallback(async (id: string, position = 0) => {
    manualPauseRef.current = false;
    autoPausedRef.current = false;
    commit({ ...stateRef.current, currentTrackId: id, positionSeconds: position });
    try { await prepareTrack(id, position); await play(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "เปิดเพลงไม่สำเร็จ"); }
  }, [commit, play, prepareTrack]);

  const next = useCallback(async () => {
    const id = getNextTrackId(stateRef.current);
    if (!id) {
      activeAudioRef.current?.pause();
      setIsPlaying(false);
      commit({ ...stateRef.current, positionSeconds: duration });
    } else await selectAndPlay(id, 0);
  }, [commit, duration, selectAndPlay]);
  const previous = useCallback(async () => {
    const elapsed = activeAudioRef.current?.currentTime ?? currentTime;
    const id = getPreviousTrackId(stateRef.current, elapsed);
    if (id) await selectAndPlay(id, 0);
  }, [currentTime, selectAndPlay]);
  nextRef.current = next;

  const startQueue = useCallback(async (ids: string[], trackId: string, playlistId: string | null = null) => {
    const all = await listMusicTracks();
    const audioIds = new Set(all.filter((track) => track.mediaKind === "audio").map((track) => track.id));
    const queueTrackIds = uniqueTrackIds(ids).filter((id) => audioIds.has(id));
    if (!queueTrackIds.length) { setError("ยังไม่มีไฟล์ Audio ที่เล่นได้ในรายการนี้"); return; }
    const selected = queueTrackIds.includes(trackId) ? trackId : queueTrackIds[0];
    const current = stateRef.current;
    commitQueue({
      ...current, currentTrackId: selected, positionSeconds: 0, queueTrackIds,
      shuffledOrder: current.shuffleEnabled ? createShuffledOrder(queueTrackIds, selected) : queueTrackIds,
      currentPlaylistId: playlistId,
    });
    await selectAndPlay(selected, 0);
  }, [commitQueue, selectAndPlay]);

  const seek = useCallback((seconds: number) => {
    const audio = activeAudioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const position = Math.max(0, Math.min(seconds, Number.isFinite(audio.duration) ? audio.duration : seconds));
    audio.currentTime = position;
    setCurrentTime(position);
    commit({ ...stateRef.current, positionSeconds: position });
  }, [commit]);

  const toggleShuffle = useCallback(() => {
    const current = stateRef.current;
    const enabled = !current.shuffleEnabled;
    commit({
      ...current, shuffleEnabled: enabled,
      shuffledOrder: enabled ? createShuffledOrder(current.queueTrackIds, current.currentTrackId) : current.queueTrackIds,
    });
  }, [commit]);

  const cycleRepeat = useCallback(() => {
    const current = stateRef.current;
    const modes = ["off", "all", "one"] as const;
    commit({ ...current, repeatMode: modes[(modes.indexOf(current.repeatMode) + 1) % modes.length]! });
  }, [commit]);

  const addToQueue = useCallback((id: string) => {
    const current = stateRef.current;
    if (current.queueTrackIds.includes(id)) return;
    commitQueue({
      ...current, queueTrackIds: [...current.queueTrackIds, id],
      shuffledOrder: current.shuffleEnabled ? [...current.shuffledOrder, id] : current.shuffledOrder,
    });
  }, [commitQueue]);

  const playNext = useCallback((id: string) => {
    const current = stateRef.current;
    const queueTrackIds = current.queueTrackIds.filter((item) => item !== id);
    const index = current.currentTrackId ? queueTrackIds.indexOf(current.currentTrackId) : -1;
    queueTrackIds.splice(Math.max(0, index + 1), 0, id);
    const shuffledOrder = current.shuffleEnabled
      ? [...(current.currentTrackId ? [current.currentTrackId] : []), ...createShuffledOrder(queueTrackIds.filter((item) => item !== current.currentTrackId), null)]
      : current.shuffledOrder;
    commitQueue({ ...current, queueTrackIds, shuffledOrder });
  }, [commitQueue]);

  const moveQueueTrack = useCallback((id: string, direction: "up" | "down") => {
    const current = stateRef.current;
    const queueTrackIds = [...current.queueTrackIds];
    const index = queueTrackIds.indexOf(id);
    const target = index + (direction === "up" ? -1 : 1);
    if (index < 0 || target < 0 || target >= queueTrackIds.length) return;
    [queueTrackIds[index], queueTrackIds[target]] = [queueTrackIds[target]!, queueTrackIds[index]!];
    commitQueue({
      ...current, queueTrackIds,
      shuffledOrder: current.shuffleEnabled ? createShuffledOrder(queueTrackIds, current.currentTrackId) : current.shuffledOrder,
    });
  }, [commitQueue]);

  const removeQueueTrack = useCallback((id: string) => {
    const current = stateRef.current;
    const queueTrackIds = current.queueTrackIds.filter((item) => item !== id);
    const shuffledOrder = current.shuffledOrder.filter((item) => item !== id);
    if (current.currentTrackId === id) {
      activeAudioRef.current?.pause();
      currentTrackRef.current = null;
      setCurrentTrack(null);
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(false);
      commit({ ...current, currentTrackId: null, positionSeconds: 0, queueTrackIds, shuffledOrder });
    } else commitQueue({ ...current, queueTrackIds, shuffledOrder });
  }, [commit, commitQueue]);

  const clearQueue = useCallback(() => {
    activeAudioRef.current?.pause();
    currentTrackRef.current = null;
    setCurrentTrack(null);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    commit({ ...stateRef.current, currentTrackId: null, positionSeconds: 0, queueTrackIds: [], shuffledOrder: [], currentPlaylistId: null });
  }, [commit]);

  const toggleFavorite = useCallback(async () => {
    const track = currentTrackRef.current;
    if (!track) return;
    const isFavorite = !track.isFavorite;
    await setTrackFavorite(track.id, isFavorite);
    const updated = { ...track, isFavorite };
    currentTrackRef.current = updated;
    setCurrentTrack(updated);
    setQueueTracks((items) => items.map((item) => item.id === updated.id ? updated : item));
    window.dispatchEvent(new CustomEvent("1z:music-library-changed"));
  }, []);

  const setMusicVolume = useCallback((value: number) => {
    const volume = clamp(value);
    const graph = graphRef.current;
    if (graph) graph.musicGain.gain.setTargetAtTime(volume, graph.context.currentTime, 0.025);
    if (activeAudioRef.current === directAudioRef.current && directAudioRef.current) directAudioRef.current.volume = volume;
    commit({ ...stateRef.current, musicVolume: volume });
  }, [commit]);

  const setGameSfxVolumeValue = useCallback((value: number) => {
    const volume = clamp(value);
    setGameSfxVolume(volume);
    commit({ ...stateRef.current, gameSfxVolume: volume });
  }, [commit]);

  const setMixMode = useCallback((mixMode: MusicPlayerState["mixMode"]) => {
    commit({ ...stateRef.current, mixMode });
    if (mixMode === "mix" && graphRef.current) {
      const graph = graphRef.current;
      graph.duckGain.gain.setTargetAtTime(1, graph.context.currentTime, 0.04);
    }
  }, [commit]);

  const setDuckMultiplier = useCallback((value: number) => {
    commit({ ...stateRef.current, duckMultiplier: clamp(value) });
  }, [commit]);

  const setVisualizer = useCallback((patch: Partial<MusicPlayerState["visualizer"]>) => {
    commit({ ...stateRef.current, visualizer: { ...stateRef.current.visualizer, ...patch } });
  }, [commit]);

  const hidePlayer = useCallback(() => navigateMusic("/"), []);

  useEffect(() => {
    let mounted = true;
    void Promise.all([getMusicPlayerState(), listMusicTracks()]).then(([saved, tracks]) => {
      if (!mounted) return;
      const valid = new Set(tracks.filter((track) => track.mediaKind === "audio").map((track) => track.id));
      const combined = saved
        ? { ...DEFAULT_MUSIC_PLAYER_STATE, ...saved, visualizer: { ...DEFAULT_MUSIC_PLAYER_STATE.visualizer, ...saved.visualizer } }
        : DEFAULT_MUSIC_PLAYER_STATE;
      const restored = sanitizeMusicPlayerState(combined, valid);
      stateRef.current = restored;
      setState(restored);
      setCurrentTime(restored.positionSeconds);
      setGameSfxVolume(restored.gameSfxVolume);
      setQueueTracks(restored.queueTrackIds.map((id) => tracks.find((track) => track.id === id)).filter((track): track is MusicTrackRecord => Boolean(track)));
      const active = tracks.find((track) => track.id === restored.currentTrackId);
      if (active) {
        currentTrackRef.current = active;
        setCurrentTrack(active);
        setDuration(active.durationSeconds ?? 0);
      }
    }).catch((cause: unknown) => {
      if (mounted) setError(cause instanceof Error ? cause.message : "กู้คืน Music Player ไม่สำเร็จ");
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const primary = webAudioRef.current;
    const fallback = directAudioRef.current;
    if (!primary || !fallback) return;
    const onPlay = (event: Event) => { if (event.currentTarget === activeAudioRef.current) setIsPlaying(true); };
    const onPause = (event: Event) => { if (event.currentTarget === activeAudioRef.current) setIsPlaying(false); };
    const onTime = (event: Event) => {
      if (event.currentTarget !== activeAudioRef.current) return;
      const audio = event.currentTarget as HTMLAudioElement;
      setCurrentTime(audio.currentTime || 0);
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onMetadata = (event: Event) => {
      if (event.currentTarget === activeAudioRef.current) {
        const audio = event.currentTarget as HTMLAudioElement;
        if (Number.isFinite(audio.duration)) setDuration(audio.duration);
      }
    };
    const onEnded = (event: Event) => { if (event.currentTarget === activeAudioRef.current) void nextRef.current(); };
    const onError = (event: Event) => {
      if (event.currentTarget === activeAudioRef.current) {
        setIsPlaying(false);
        setError("เบราว์เซอร์อ่านไฟล์เสียงนี้ไม่ได้ หรือ Codec ไม่รองรับ");
      }
    };
    for (const audio of [primary, fallback]) {
      audio.addEventListener("play", onPlay);
      audio.addEventListener("pause", onPause);
      audio.addEventListener("timeupdate", onTime);
      audio.addEventListener("loadedmetadata", onMetadata);
      audio.addEventListener("ended", onEnded);
      audio.addEventListener("error", onError);
    }
    return () => {
      for (const audio of [primary, fallback]) {
        audio.removeEventListener("play", onPlay);
        audio.removeEventListener("pause", onPause);
        audio.removeEventListener("timeupdate", onTime);
        audio.removeEventListener("loadedmetadata", onMetadata);
        audio.removeEventListener("ended", onEnded);
        audio.removeEventListener("error", onError);
      }
    };
  }, []);

  useEffect(() => subscribeToImportantGameSfxActivity((active) => {
    activityCountRef.current = Math.max(0, activityCountRef.current + (active ? 1 : -1));
    const busy = activityCountRef.current > 0;
    const saved = stateRef.current;
    if (saved.mixMode === "duck" && graphRef.current) {
      const graph = graphRef.current;
      const target = busy ? saved.duckMultiplier : 1;
      const end = graph.context.currentTime + (busy ? 0.12 : 0.35);
      graph.duckGain.gain.cancelScheduledValues(graph.context.currentTime);
      graph.duckGain.gain.setValueAtTime(graph.duckGain.gain.value, graph.context.currentTime);
      graph.duckGain.gain.linearRampToValueAtTime(target, end);
    }
    if (saved.mixMode === "pause") {
      if (busy && isPlaying && !autoPausedRef.current) {
        autoPausedRef.current = true;
        activeAudioRef.current?.pause();
      } else if (!busy && autoPausedRef.current && !manualPauseRef.current) {
        autoPausedRef.current = false;
        void play();
      }
    }
  }), [isPlaying, play]);

  useEffect(() => {
    if (!graphRef.current) return;
    const graph = graphRef.current;
    const target = state.mixMode === "duck" && activityCountRef.current > 0 ? state.duckMultiplier : 1;
    graph.duckGain.gain.setTargetAtTime(target, graph.context.currentTime, 0.04);
  }, [state.mixMode, state.duckMultiplier]);

  useEffect(() => {
    const savePosition = () => {
      const audio = activeAudioRef.current;
      if (audio) void saveMusicPlayerState({ ...stateRef.current, positionSeconds: audio.currentTime || 0 });
    };
    const interval = window.setInterval(savePosition, 5000);
    const onVisibility = () => { if (document.visibilityState === "hidden") savePosition(); };
    window.addEventListener("pagehide", savePosition);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("pagehide", savePosition);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.mediaSession) return;
    const session = navigator.mediaSession;
    let artworkUrl: string | null = null;
    try {
      if (currentTrack && typeof MediaMetadata !== "undefined") {
        const artwork: MediaImage[] = [];
        if (currentTrack.artwork) {
          artworkUrl = URL.createObjectURL(currentTrack.artwork);
          artwork.push({ src: artworkUrl, sizes: "512x512" });
        }
        session.metadata = new MediaMetadata({
          title: currentTrack.title,
          artist: currentTrack.artist ?? "",
          album: currentTrack.album ?? "",
          artwork,
        });
      } else session.metadata = null;
      session.playbackState = isPlaying ? "playing" : "paused";
      const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
        ["play", () => { void play(); }],
        ["pause", pause],
        ["previoustrack", () => { void previous(); }],
        ["nexttrack", () => { void next(); }],
        ["seekto", (details) => { if (typeof details.seekTime === "number") seek(details.seekTime); }],
      ];
      for (const [action, handler] of handlers) {
        try { session.setActionHandler(action, handler); } catch { /* optional */ }
      }
      if (typeof session.setPositionState === "function" && duration > 0) {
        try { session.setPositionState({ duration, playbackRate: 1, position: Math.min(currentTime, duration) }); } catch { /* optional */ }
      }
    } catch {
      setError((old) => old || "Media Session บางความสามารถไม่รองรับบนเบราว์เซอร์นี้");
    }
    return () => { if (artworkUrl) URL.revokeObjectURL(artworkUrl); };
  }, [currentTrack, currentTime, duration, isPlaying, next, pause, play, previous, seek]);

  useEffect(() => {
    const onDeleted = (event: Event) => {
      const id = (event as CustomEvent<{ trackId?: string }>).detail?.trackId;
      if (!id) return;
      const saved = stateRef.current;
      if (saved.currentTrackId === id) {
        activeAudioRef.current?.pause();
        currentTrackRef.current = null;
        setCurrentTrack(null);
        setCurrentTime(0);
        setDuration(0);
        setIsPlaying(false);
      }
      const queueTrackIds = saved.queueTrackIds.filter((trackId) => trackId !== id);
      const shuffledOrder = saved.shuffledOrder.filter((trackId) => trackId !== id);
      commit({
        ...saved,
        currentTrackId: saved.currentTrackId === id ? null : saved.currentTrackId,
        positionSeconds: saved.currentTrackId === id ? 0 : saved.positionSeconds,
        queueTrackIds,
        shuffledOrder,
      });
      void refreshQueue(queueTrackIds);
    };
    const onLibraryChanged = () => { void refreshQueue(stateRef.current.queueTrackIds); };
    window.addEventListener("1z:music-library-track-deleted", onDeleted);
    window.addEventListener("1z:music-library-changed", onLibraryChanged);
    return () => {
      window.removeEventListener("1z:music-library-track-deleted", onDeleted);
      window.removeEventListener("1z:music-library-changed", onLibraryChanged);
    };
  }, [commit, refreshQueue]);

  useEffect(() => () => {
    activeAudioRef.current?.pause();
    webAudioRef.current?.pause();
    directAudioRef.current?.pause();
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    if (graphRef.current) void graphRef.current.context.close().catch(() => undefined);
  }, []);

  const value = useMemo<PlayerContext>(() => ({
    state, currentTrack, queueTracks, isPlaying, currentTime, duration, error, playbackPath, analyser,
    startQueue, play, pause, next, previous, seek, toggleShuffle, cycleRepeat, addToQueue, playNext,
    moveQueueTrack, removeQueueTrack, clearQueue, toggleFavorite, setMusicVolume,
    setGameSfxVolumeValue, setMixMode, setDuckMultiplier, setVisualizer, hidePlayer,
  }), [
    state, currentTrack, queueTracks, isPlaying, currentTime, duration, error, playbackPath, analyser,
    startQueue, play, pause, next, previous, seek, toggleShuffle, cycleRepeat, addToQueue, playNext,
    moveQueueTrack, removeQueueTrack, clearQueue, toggleFavorite, setMusicVolume, setGameSfxVolumeValue,
    setMixMode, setDuckMultiplier, setVisualizer, hidePlayer,
  ]);

  return (
    <Context.Provider value={value}>
      {children}
      {/* biome-ignore lint/a11y/useMediaCaption: Local music files contain no dialogue; track metadata is exposed through the Player and Media Session. */}
      <audio ref={webAudioRef} preload="metadata" playsInline className="music-player-audio" />
      {/* biome-ignore lint/a11y/useMediaCaption: Local music files contain no dialogue; track metadata is exposed through the Player and Media Session. */}
      <audio ref={directAudioRef} preload="metadata" playsInline className="music-player-audio" />
    </Context.Provider>
  );
}

export function useMusicPlayer(): PlayerContext {
  const context = useContext(Context);
  if (!context) throw new Error("useMusicPlayer must be used within MusicPlayerProvider");
  return context;
}
