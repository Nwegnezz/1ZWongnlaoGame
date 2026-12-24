import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getMusicPlayerState,
  getMusicTrack,
  listMusicTracks,
  saveMusicPlayerState,
  setTrackFavorite,
} from "../library/musicLibraryDb";
import type { MusicTrackRecord } from "../library/musicLibraryTypes";
import {
  createShuffledUpcomingOrder,
  getNextTrackId,
  getPreviousTrackId,
  insertTrackAfterCurrent,
  moveTrackWithinPlaybackOrder,
  sanitizeMusicPlayerState,
  uniqueTrackIds,
} from "./musicPlayerModel";
import { DEFAULT_MUSIC_PLAYER_STATE, type MusicPlayerState } from "./musicPlayerTypes";
import {
  setGameSfxVolume,
  subscribeToImportantGameSfxActivity,
} from "../../feedback/feedbackEngine";

type PlaybackPath = "web-audio" | "direct";
type Graph = {
  context: AudioContext;
  musicGain: GainNode;
  analyser: AnalyserNode;
  duckGain: GainNode;
};

function isAudioContextRunning(context: AudioContext): boolean {
  return context.state === "running";
}
type PlayerContext = {
  state: MusicPlayerState;
  currentTrack: MusicTrackRecord | null;
  queueTracks: MusicTrackRecord[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  error: string;
  playbackPath: PlaybackPath | null;
  analyser: AnalyserNode | null;
  startQueue: (
    ids: string[],
    currentId: string,
    playlistId?: string | null,
    sourceTracks?: MusicTrackRecord[],
  ) => Promise<void>;
  play: () => Promise<void>;
  pause: () => void;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  seek: (seconds: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  addToQueue: (id: string) => void;
  playNext: (id: string) => void;
  playQueueTrack: (id: string) => Promise<void>;
  moveQueueTrack: (id: string, direction: "up" | "down") => void;
  removeQueueTrack: (id: string) => void;
  clearQueue: () => void;
  toggleFavorite: () => Promise<void>;
  setMusicVolume: (value: number) => void;
  setGameSfxVolumeValue: (value: number) => void;
  setMixMode: (mode: MusicPlayerState["mixMode"]) => void;
  setDuckMultiplier: (value: number) => void;
  setVisualizer: (patch: Partial<MusicPlayerState["visualizer"]>) => void;
  hidePlayer: () => void;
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
  const playbackIntentRef = useRef(false);
  const activityCountRef = useRef(0);
  const nextRef = useRef<() => Promise<void>>(async () => undefined);
  const settingsSaveTimerRef = useRef<number | null>(null);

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
    if (settingsSaveTimerRef.current !== null) {
      window.clearTimeout(settingsSaveTimerRef.current);
      settingsSaveTimerRef.current = null;
    }
    void saveMusicPlayerState(value).catch(() => setError("บันทึกสถานะ Music Player ไม่สำเร็จ"));
  }, []);

  const commitDebounced = useCallback((next: MusicPlayerState) => {
    const value = { ...next, id: "current" as const };
    stateRef.current = value;
    setState(value);
    if (settingsSaveTimerRef.current !== null) {
      window.clearTimeout(settingsSaveTimerRef.current);
    }
    settingsSaveTimerRef.current = window.setTimeout(() => {
      settingsSaveTimerRef.current = null;
      void saveMusicPlayerState(value).catch(() => setError("บันทึกสถานะ Music Player ไม่สำเร็จ"));
    }, 220);
  }, []);

  const refreshQueue = useCallback(async (ids: string[]) => {
    const tracks = await listMusicTracks();
    const map = new Map(tracks.map((item) => [item.id, item]));
    setQueueTracks(
      ids.map((id) => map.get(id)).filter((item): item is MusicTrackRecord => Boolean(item)),
    );
  }, []);

  const commitQueue = useCallback(
    (next: MusicPlayerState) => {
      const ids = uniqueTrackIds(next.queueTrackIds);
      const shuffled = next.shuffleEnabled
        ? uniqueTrackIds(next.shuffledOrder).filter((id) => ids.includes(id))
        : next.shuffledOrder;
      const normalized = { ...next, queueTrackIds: ids, shuffledOrder: shuffled };
      commit(normalized);
      void refreshQueue(
        normalized.shuffleEnabled ? normalized.shuffledOrder : normalized.queueTrackIds,
      ).catch(() => undefined);
    },
    [commit, refreshQueue],
  );

  const clearActiveMedia = useCallback(() => {
    activeAudioRef.current?.pause();
    activeAudioRef.current = null;
    for (const audio of [webAudioRef.current, directAudioRef.current]) {
      if (!audio) continue;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    currentTrackRef.current = null;
    setPlaybackPath(null);
    setAnalyser(graphRef.current?.analyser ?? null);
  }, []);

  const prepareTrackRecord = useCallback((track: MusicTrackRecord, position = 0) => {
    if (track.mediaKind !== "audio") throw new Error("ไม่พบไฟล์ Audio ในคลังเพลง");
    const url = URL.createObjectURL(track.blob);
    const previous = objectUrlRef.current;
    webAudioRef.current?.pause();
    directAudioRef.current?.pause();
    for (const audio of [webAudioRef.current, directAudioRef.current]) {
      if (!audio) continue;
      audio.src = url;
      audio.load();
      if (position > 0) {
        audio.addEventListener(
          "loadedmetadata",
          () => {
            try {
              audio.currentTime = Math.min(
                position,
                Number.isFinite(audio.duration) ? audio.duration : position,
              );
            } catch {
              // Wait until the browser exposes a seekable range.
            }
          },
          { once: true },
        );
      }
    }
    objectUrlRef.current = url;
    if (previous) URL.revokeObjectURL(previous);
    currentTrackRef.current = track;
    setCurrentTrack(track);
    setCurrentTime(position);
    setDuration(track.durationSeconds ?? 0);
    setError("");
  }, []);

  const prepareTrack = useCallback(
    async (id: string, position = 0) => {
      const track = await getMusicTrack(id);
      if (!track) throw new Error("ไม่พบเพลงในคลังเพลง");
      prepareTrackRecord(track, position);
      return track;
    },
    [prepareTrackRecord],
  );

  const switchToDirectMedia = useCallback(
    async (reason: "background" | "recovery", allowPaused = false): Promise<boolean> => {
      const primary = webAudioRef.current;
      const fallback = directAudioRef.current;
      if (!primary || !fallback || activeAudioRef.current !== primary) return false;
      if (!playbackIntentRef.current || (primary.paused && !allowPaused)) return false;

      const position = Number.isFinite(primary.currentTime)
        ? primary.currentTime
        : stateRef.current.positionSeconds;

      // Mute the routed element while Direct Media starts so the two paths never overlap audibly.
      primary.muted = true;
      fallback.muted = false;
      fallback.volume = stateRef.current.musicVolume;
      try {
        try {
          fallback.currentTime = Math.max(0, position);
        } catch {
          fallback.addEventListener(
            "loadedmetadata",
            () => {
              try {
                fallback.currentTime = Math.max(0, position);
              } catch {
                // The browser may not expose a seekable range yet.
              }
            },
            { once: true },
          );
        }

        await fallback.play();
        if (fallback.paused) throw new Error("Direct Media did not start");

        activeAudioRef.current = fallback;
        primary.pause();
        primary.muted = false;
        setPlaybackPath("direct");
        setCurrentTime(fallback.currentTime || position);
        setIsPlaying(true);

        if (stateRef.current.mixMode === "duck") {
          commitDebounced({ ...stateRef.current, mixMode: "mix" });
        }
        setError(
          reason === "background"
            ? "สลับเป็น Direct Media เพื่อช่วยเล่นเพลงต่อเมื่อแอปอยู่เบื้องหลัง · Visualizer และ Duck อาจไม่พร้อมใช้"
            : "กลับมาเล่นผ่าน Direct Media เนื่องจาก Web Audio ถูกพัก · Visualizer และ Duck อาจไม่พร้อมใช้",
        );
        return true;
      } catch {
        primary.muted = false;
        fallback.pause();
        fallback.muted = false;
        setError("เบราว์เซอร์ยังไม่อนุญาตให้กู้คืนเสียงอัตโนมัติ แตะ Play เพื่อเริ่มเพลงต่อ");
        return false;
      }
    },
    [commitDebounced],
  );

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
      context.addEventListener("statechange", () => {
        if (
          !isAudioContextRunning(context) &&
          document.visibilityState === "hidden" &&
          playbackIntentRef.current &&
          !autoPausedRef.current &&
          activityCountRef.current === 0
        ) {
          void switchToDirectMedia("background", true);
        }
      });
      setAnalyser(analyserNode);
      return graphRef.current;
    } catch {
      return null;
    }
  }, [switchToDirectMedia]);

  const play = useCallback(async () => {
    const saved = stateRef.current;
    const id = saved.currentTrackId ?? saved.queueTrackIds[0];
    if (!id) {
      setError("เลือกเพลงจาก Music Library ก่อนเริ่มเล่น");
      return;
    }
    playbackIntentRef.current = true;
    try {
      if (!objectUrlRef.current || currentTrackRef.current?.id !== id) {
        const cachedTrack = currentTrackRef.current?.id === id ? currentTrackRef.current : null;
        if (cachedTrack) prepareTrackRecord(cachedTrack, saved.positionSeconds);
        else await prepareTrack(id, saved.positionSeconds);
      }

      const primary = webAudioRef.current;
      const fallback = directAudioRef.current;
      if (!primary || !fallback) throw new Error("ไม่พบตัวเล่นเสียง");

      // Once background recovery has moved playback to Direct Media, keep that same
      // element for subsequent Play/Pause actions to avoid creating a second audible path.
      if (activeAudioRef.current === fallback && playbackPath === "direct") {
        fallback.muted = false;
        fallback.volume = stateRef.current.musicVolume;
        const start = fallback.play();
        await start;
        activeAudioRef.current = fallback;
        setPlaybackPath("direct");
        setIsPlaying(true);
        manualPauseRef.current = false;
        autoPausedRef.current = false;
        setError("กำลังเล่นผ่าน Direct Media สำรอง · Visualizer และ Duck อาจมีข้อจำกัด");
        return;
      }

      const graph = ensureGraph();
      if (graph) {
        try {
          const resume =
            graph.context.state === "running" ? Promise.resolve() : graph.context.resume();
          const start = primary.play();
          activeAudioRef.current = primary;
          setPlaybackPath("web-audio");
          await Promise.all([resume, start]);
          if (!isAudioContextRunning(graph.context)) throw new Error("AudioContext is not running");
          manualPauseRef.current = false;
          autoPausedRef.current = false;
          setIsPlaying(true);
          setError("");
          return;
        } catch {
          primary.pause();
        }
      }

      fallback.muted = false;
      fallback.volume = stateRef.current.musicVolume;
      fallback.currentTime = primary.currentTime || stateRef.current.positionSeconds;
      const start = fallback.play();
      activeAudioRef.current = fallback;
      setPlaybackPath("direct");
      await start;
      manualPauseRef.current = false;
      autoPausedRef.current = false;
      setIsPlaying(true);
      if (stateRef.current.mixMode === "duck") {
        commitDebounced({ ...stateRef.current, mixMode: "mix" });
        setError("กำลังใช้ Direct Media สำรอง; Duck ไม่รองรับในเส้นทางนี้ จึงเปลี่ยนเป็น Mix");
      } else {
        setError("กำลังใช้ Direct Media สำรอง; Visualizer อาจมีข้อจำกัด");
      }
    } catch (cause) {
      playbackIntentRef.current = false;
      setIsPlaying(false);
      setError(cause instanceof Error ? cause.message : "เริ่มเล่นเพลงไม่สำเร็จ");
    }
  }, [commitDebounced, ensureGraph, playbackPath, prepareTrack, prepareTrackRecord]);

  const pause = useCallback(() => {
    manualPauseRef.current = true;
    playbackIntentRef.current = false;
    autoPausedRef.current = false;
    const audio = activeAudioRef.current;
    audio?.pause();
    const position = audio?.currentTime ?? currentTime;
    setCurrentTime(position);
    commitDebounced({ ...stateRef.current, positionSeconds: position });
  }, [commitDebounced, currentTime]);

  const selectAndPlay = useCallback(
    async (id: string, position = 0, knownTrack?: MusicTrackRecord) => {
      playbackIntentRef.current = true;
      manualPauseRef.current = false;
      autoPausedRef.current = false;
      commit({ ...stateRef.current, currentTrackId: id, positionSeconds: position });
      try {
        if (knownTrack) prepareTrackRecord(knownTrack, position);
        else await prepareTrack(id, position);
        await play();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "เปิดเพลงไม่สำเร็จ");
      }
    },
    [commit, play, prepareTrack, prepareTrackRecord],
  );

  const next = useCallback(async () => {
    const id = getNextTrackId(stateRef.current);
    if (!id) {
      playbackIntentRef.current = false;
      activeAudioRef.current?.pause();
      setIsPlaying(false);
      commit({ ...stateRef.current, positionSeconds: duration });
    } else {
      const track = queueTracks.find((item) => item.id === id);
      await selectAndPlay(id, 0, track);
    }
  }, [commit, duration, queueTracks, selectAndPlay]);
  const playQueueTrack = useCallback(
    async (id: string) => {
      if (!stateRef.current.queueTrackIds.includes(id)) return;
      const track = queueTracks.find((item) => item.id === id);
      await selectAndPlay(id, 0, track);
    },
    [queueTracks, selectAndPlay],
  );

  const previous = useCallback(async () => {
    const elapsed = activeAudioRef.current?.currentTime ?? currentTime;
    const id = getPreviousTrackId(stateRef.current, elapsed);
    if (id) {
      const track = queueTracks.find((item) => item.id === id);
      await selectAndPlay(id, 0, track);
    }
  }, [currentTime, queueTracks, selectAndPlay]);
  nextRef.current = next;

  const startQueue = useCallback(
    async (
      ids: string[],
      trackId: string,
      playlistId: string | null = null,
      sourceTracks?: MusicTrackRecord[],
    ) => {
      // Library passes records it already loaded, so Audio.play() can run within the
      // original tap gesture instead of waiting for another IndexedDB read.
      const availableTracks = sourceTracks ?? (await listMusicTracks());
      const trackMap = new Map(
        availableTracks
          .filter((track) => track.mediaKind === "audio")
          .map((track) => [track.id, track]),
      );
      const queueTrackIds = uniqueTrackIds(ids).filter((id) => trackMap.has(id));
      if (!queueTrackIds.length) {
        setError("ยังไม่มีไฟล์ Audio ที่เล่นได้ในรายการนี้");
        return;
      }
      const selected = queueTrackIds.includes(trackId) ? trackId : queueTrackIds[0];
      const selectedTrack = trackMap.get(selected);
      if (!selectedTrack) return;
      const current = stateRef.current;
      commitQueue({
        ...current,
        currentTrackId: selected,
        positionSeconds: 0,
        queueTrackIds,
        shuffledOrder: current.shuffleEnabled
          ? createShuffledUpcomingOrder(queueTrackIds, selected)
          : queueTrackIds,
        currentPlaylistId: playlistId,
      });
      await selectAndPlay(selected, 0, selectedTrack);
    },
    [commitQueue, selectAndPlay],
  );

  const seek = useCallback(
    (seconds: number) => {
      const audio = activeAudioRef.current;
      if (!audio || !Number.isFinite(seconds)) return;
      const position = Math.max(
        0,
        Math.min(seconds, Number.isFinite(audio.duration) ? audio.duration : seconds),
      );
      audio.currentTime = position;
      setCurrentTime(position);
      commit({ ...stateRef.current, positionSeconds: position });
    },
    [commit],
  );

  const toggleShuffle = useCallback(() => {
    const current = stateRef.current;
    const enabled = !current.shuffleEnabled;
    commitQueue({
      ...current,
      shuffleEnabled: enabled,
      shuffledOrder: enabled
        ? createShuffledUpcomingOrder(current.queueTrackIds, current.currentTrackId)
        : current.queueTrackIds,
    });
  }, [commitQueue]);

  const cycleRepeat = useCallback(() => {
    const current = stateRef.current;
    const modes = ["off", "all", "one"] as const;
    commit({
      ...current,
      repeatMode: modes[(modes.indexOf(current.repeatMode) + 1) % modes.length]!,
    });
  }, [commit]);

  const addToQueue = useCallback(
    (id: string) => {
      const current = stateRef.current;
      if (current.queueTrackIds.includes(id)) return;
      commitQueue({
        ...current,
        queueTrackIds: [...current.queueTrackIds, id],
        shuffledOrder: current.shuffleEnabled
          ? [...current.shuffledOrder, id]
          : current.shuffledOrder,
      });
    },
    [commitQueue],
  );

  const playNext = useCallback(
    (id: string) => {
      const current = stateRef.current;
      const queueTrackIds = insertTrackAfterCurrent(
        current.queueTrackIds,
        current.currentTrackId,
        id,
      );
      const shuffledOrder = current.shuffleEnabled
        ? insertTrackAfterCurrent(
            current.shuffledOrder.length ? current.shuffledOrder : current.queueTrackIds,
            current.currentTrackId,
            id,
          )
        : current.shuffledOrder;
      commitQueue({ ...current, queueTrackIds, shuffledOrder });
    },
    [commitQueue],
  );

  const moveQueueTrack = useCallback(
    (id: string, direction: "up" | "down") => {
      const current = stateRef.current;
      if (current.shuffleEnabled) {
        const shuffledOrder = moveTrackWithinPlaybackOrder(
          current.shuffledOrder,
          id,
          direction,
          current.currentTrackId,
        );
        commitQueue({ ...current, shuffledOrder });
        return;
      }
      const queueTrackIds = moveTrackWithinPlaybackOrder(
        current.queueTrackIds,
        id,
        direction,
        current.currentTrackId,
      );
      commitQueue({ ...current, queueTrackIds });
    },
    [commitQueue],
  );

  const removeQueueTrack = useCallback(
    (id: string) => {
      const current = stateRef.current;
      const queueTrackIds = current.queueTrackIds.filter((item) => item !== id);
      const shuffledOrder = current.shuffledOrder.filter((item) => item !== id);
      if (current.currentTrackId === id) {
        playbackIntentRef.current = false;
        clearActiveMedia();
        setCurrentTrack(null);
        setCurrentTime(0);
        setDuration(0);
        setIsPlaying(false);
        commitQueue({
          ...current,
          currentTrackId: null,
          positionSeconds: 0,
          queueTrackIds,
          shuffledOrder,
        });
      } else commitQueue({ ...current, queueTrackIds, shuffledOrder });
    },
    [clearActiveMedia, commitQueue],
  );

  const clearQueue = useCallback(() => {
    playbackIntentRef.current = false;
    clearActiveMedia();
    setCurrentTrack(null);
    setQueueTracks([]);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    commit({
      ...stateRef.current,
      currentTrackId: null,
      positionSeconds: 0,
      queueTrackIds: [],
      shuffledOrder: [],
      currentPlaylistId: null,
    });
  }, [clearActiveMedia, commit]);

  const toggleFavorite = useCallback(async () => {
    const track = currentTrackRef.current;
    if (!track) return;
    const isFavorite = !track.isFavorite;
    await setTrackFavorite(track.id, isFavorite);
    const updated = { ...track, isFavorite };
    currentTrackRef.current = updated;
    setCurrentTrack(updated);
    setQueueTracks((items) => items.map((item) => (item.id === updated.id ? updated : item)));
    window.dispatchEvent(new CustomEvent("1z:music-library-changed"));
  }, []);

  const setMusicVolume = useCallback(
    (value: number) => {
      const volume = clamp(value);
      const graph = graphRef.current;
      if (graph) graph.musicGain.gain.setTargetAtTime(volume, graph.context.currentTime, 0.025);
      if (activeAudioRef.current === directAudioRef.current && directAudioRef.current)
        directAudioRef.current.volume = volume;
      commitDebounced({ ...stateRef.current, musicVolume: volume });
    },
    [commitDebounced],
  );

  const setGameSfxVolumeValue = useCallback(
    (value: number) => {
      const volume = clamp(value);
      setGameSfxVolume(volume);
      commitDebounced({ ...stateRef.current, gameSfxVolume: volume });
    },
    [commitDebounced],
  );

  const setMixMode = useCallback(
    (requestedMode: MusicPlayerState["mixMode"]) => {
      const activeDirectMedia = activeAudioRef.current === directAudioRef.current;
      if (requestedMode === "duck" && activeDirectMedia) {
        setError("Duck ใช้ไม่ได้กับ Direct Media บนอุปกรณ์นี้ กรุณาเลือก Mix หรือ Pause");
        return;
      }
      const mixMode = requestedMode;
      const previousMode = stateRef.current.mixMode;
      commitDebounced({ ...stateRef.current, mixMode });
      if (graphRef.current) {
        const graph = graphRef.current;
        const target =
          mixMode === "duck" && activityCountRef.current > 0 ? stateRef.current.duckMultiplier : 1;
        graph.duckGain.gain.setTargetAtTime(target, graph.context.currentTime, 0.04);
      }
      if (
        mixMode === "pause" &&
        activityCountRef.current > 0 &&
        isPlaying &&
        !autoPausedRef.current
      ) {
        autoPausedRef.current = true;
        activeAudioRef.current?.pause();
      } else if (
        previousMode === "pause" &&
        mixMode !== "pause" &&
        autoPausedRef.current &&
        !manualPauseRef.current
      ) {
        autoPausedRef.current = false;
        void play();
      }
    },
    [commitDebounced, isPlaying, play],
  );

  const setDuckMultiplier = useCallback(
    (value: number) => {
      commitDebounced({ ...stateRef.current, duckMultiplier: clamp(value) });
    },
    [commitDebounced],
  );

  const setVisualizer = useCallback(
    (patch: Partial<MusicPlayerState["visualizer"]>) => {
      commitDebounced({
        ...stateRef.current,
        visualizer: { ...stateRef.current.visualizer, ...patch },
      });
    },
    [commitDebounced],
  );

  const hidePlayer = useCallback(() => navigateMusic("/"), []);

  useEffect(() => {
    let mounted = true;
    void Promise.all([getMusicPlayerState(), listMusicTracks()])
      .then(([saved, tracks]) => {
        if (!mounted) return;
        const valid = new Set(
          tracks.filter((track) => track.mediaKind === "audio").map((track) => track.id),
        );
        const combined = saved
          ? {
              ...DEFAULT_MUSIC_PLAYER_STATE,
              ...saved,
              visualizer: { ...DEFAULT_MUSIC_PLAYER_STATE.visualizer, ...saved.visualizer },
            }
          : DEFAULT_MUSIC_PLAYER_STATE;
        const restored = sanitizeMusicPlayerState(combined, valid);
        stateRef.current = restored;
        setState(restored);
        setCurrentTime(restored.positionSeconds);
        setGameSfxVolume(restored.gameSfxVolume);
        const restoredOrder = restored.shuffleEnabled
          ? restored.shuffledOrder
          : restored.queueTrackIds;
        setQueueTracks(
          restoredOrder
            .map((id) => tracks.find((track) => track.id === id))
            .filter((track): track is MusicTrackRecord => Boolean(track)),
        );
        const active = tracks.find((track) => track.id === restored.currentTrackId);
        if (active) {
          currentTrackRef.current = active;
          setCurrentTrack(active);
          setDuration(active.durationSeconds ?? 0);
        }
      })
      .catch((cause: unknown) => {
        if (mounted) setError(cause instanceof Error ? cause.message : "กู้คืน Music Player ไม่สำเร็จ");
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const primary = webAudioRef.current;
    const fallback = directAudioRef.current;
    if (!primary || !fallback) return;
    const onPlay = (event: Event) => {
      if (event.currentTarget === activeAudioRef.current) setIsPlaying(true);
    };
    const onPause = (event: Event) => {
      if (event.currentTarget !== activeAudioRef.current) return;
      setIsPlaying(false);
      if (
        event.currentTarget === primary &&
        document.visibilityState === "hidden" &&
        playbackIntentRef.current &&
        !autoPausedRef.current &&
        activityCountRef.current === 0
      ) {
        void switchToDirectMedia("background", true);
      }
    };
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
    const onEnded = (event: Event) => {
      if (event.currentTarget === activeAudioRef.current) void nextRef.current();
    };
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
  }, [switchToDirectMedia]);

  useEffect(
    () =>
      subscribeToImportantGameSfxActivity((active) => {
        activityCountRef.current = Math.max(0, activityCountRef.current + (active ? 1 : -1));
        const busy = activityCountRef.current > 0;
        const saved = stateRef.current;
        if (
          saved.mixMode === "duck" &&
          graphRef.current &&
          activeAudioRef.current === webAudioRef.current
        ) {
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
      }),
    [isPlaying, play],
  );

  useEffect(() => {
    if (!graphRef.current) return;
    const graph = graphRef.current;
    const target =
      state.mixMode === "duck" && activityCountRef.current > 0 ? state.duckMultiplier : 1;
    graph.duckGain.gain.setTargetAtTime(target, graph.context.currentTime, 0.04);
  }, [state.mixMode, state.duckMultiplier]);

  useEffect(() => {
    const recoverAudioContext = async () => {
      if (document.visibilityState !== "visible" || !playbackIntentRef.current) return;
      if (
        autoPausedRef.current ||
        (stateRef.current.mixMode === "pause" && activityCountRef.current > 0)
      ) {
        return;
      }

      const activeAudio = activeAudioRef.current;
      const fallback = directAudioRef.current;
      const primary = webAudioRef.current;

      if (activeAudio === fallback && fallback) {
        if (fallback.paused) {
          try {
            await fallback.play();
            setIsPlaying(true);
            setError("กลับมาเล่นผ่าน Direct Media สำรอง · Visualizer และ Duck อาจมีข้อจำกัด");
          } catch {
            setError("เพลงถูกพักโดยระบบ แตะ Play เพื่อเล่นต่อ");
          }
        }
        return;
      }

      if (!primary || activeAudio !== primary) return;
      const graph = graphRef.current;
      if (graph && !isAudioContextRunning(graph.context)) {
        try {
          await graph.context.resume();
        } catch {
          // Continue to the Direct Media fallback below.
        }
        if (!isAudioContextRunning(graph.context)) {
          const switched = await switchToDirectMedia("recovery", true);
          if (!switched) setError("เสียงถูกพักโดยระบบ แตะ Play เพื่อเริ่มเพลงต่อ");
          return;
        }
      }

      if (primary.paused) {
        try {
          await primary.play();
          setIsPlaying(true);
          setError("");
        } catch {
          const switched = await switchToDirectMedia("recovery", true);
          if (!switched) setError("เสียงถูกพักโดยระบบ แตะ Play เพื่อเริ่มเพลงต่อ");
        }
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void recoverAudioContext();
        return;
      }

      const graph = graphRef.current;
      const primary = webAudioRef.current;
      if (
        graph &&
        primary &&
        activeAudioRef.current === primary &&
        !isAudioContextRunning(graph.context) &&
        playbackIntentRef.current &&
        !autoPausedRef.current &&
        activityCountRef.current === 0
      ) {
        void switchToDirectMedia("background", true);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [switchToDirectMedia]);

  useEffect(() => {
    const savePosition = () => {
      const audio = activeAudioRef.current;
      if (audio)
        void saveMusicPlayerState({ ...stateRef.current, positionSeconds: audio.currentTime || 0 });
    };
    const interval = window.setInterval(savePosition, 5000);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") savePosition();
    };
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
      } else {
        session.metadata = null;
      }
    } catch {
      setError((old) => old || "Media Metadata ไม่รองรับบนเบราว์เซอร์นี้");
    }
    return () => {
      if (artworkUrl) URL.revokeObjectURL(artworkUrl);
    };
  }, [currentTrack]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.mediaSession) return;
    const session = navigator.mediaSession;
    session.playbackState = isPlaying ? "playing" : "paused";
    const handlers: [MediaSessionAction, MediaSessionActionHandler | null][] = currentTrack
      ? [
          [
            "play",
            () => {
              void play();
            },
          ],
          ["pause", pause],
          [
            "previoustrack",
            () => {
              void previous();
            },
          ],
          [
            "nexttrack",
            () => {
              void next();
            },
          ],
          [
            "seekto",
            (details) => {
              if (typeof details.seekTime === "number") seek(details.seekTime);
            },
          ],
        ]
      : [
          ["play", null],
          ["pause", null],
          ["previoustrack", null],
          ["nexttrack", null],
          ["seekto", null],
        ];
    for (const [action, handler] of handlers) {
      try {
        session.setActionHandler(action, handler);
      } catch {
        /* optional */
      }
    }
    return () => {
      for (const [action] of handlers) {
        try {
          session.setActionHandler(action, null);
        } catch {
          /* optional */
        }
      }
    };
  }, [currentTrack, isPlaying, next, pause, play, previous, seek]);

  useEffect(() => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaSession?.setPositionState ||
      duration <= 0
    )
      return;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: 1,
        position: Math.min(currentTime, duration),
      });
    } catch {
      // The browser may not support position state for this media session.
    }
  }, [currentTime, duration]);

  useEffect(() => {
    const onDeleted = (event: Event) => {
      const id = (event as CustomEvent<{ trackId?: string }>).detail?.trackId;
      if (!id) return;
      const saved = stateRef.current;
      if (saved.currentTrackId === id) {
        playbackIntentRef.current = false;
        clearActiveMedia();
        setCurrentTrack(null);
        setCurrentTime(0);
        setDuration(0);
        setIsPlaying(false);
      }
      const queueTrackIds = saved.queueTrackIds.filter((trackId) => trackId !== id);
      const shuffledOrder = saved.shuffledOrder.filter((trackId) => trackId !== id);
      commitQueue({
        ...saved,
        currentTrackId: saved.currentTrackId === id ? null : saved.currentTrackId,
        positionSeconds: saved.currentTrackId === id ? 0 : saved.positionSeconds,
        queueTrackIds,
        shuffledOrder,
      });
    };
    const onLibraryChanged = () => {
      const current = stateRef.current;
      const queueOrder = current.shuffleEnabled ? current.shuffledOrder : current.queueTrackIds;
      void Promise.all([refreshQueue(queueOrder), getMusicPlayerState()]).then(([, persisted]) => {
        if (persisted && persisted.currentPlaylistId !== stateRef.current.currentPlaylistId) {
          const updated = {
            ...stateRef.current,
            currentPlaylistId: persisted.currentPlaylistId,
          };
          stateRef.current = updated;
          setState(updated);
        }
      });
    };
    window.addEventListener("1z:music-library-track-deleted", onDeleted);
    window.addEventListener("1z:music-library-changed", onLibraryChanged);
    return () => {
      window.removeEventListener("1z:music-library-track-deleted", onDeleted);
      window.removeEventListener("1z:music-library-changed", onLibraryChanged);
    };
  }, [clearActiveMedia, commitQueue, refreshQueue]);

  useEffect(
    () => () => {
      if (settingsSaveTimerRef.current !== null) {
        window.clearTimeout(settingsSaveTimerRef.current);
        void saveMusicPlayerState(stateRef.current).catch(() => undefined);
      }
      activeAudioRef.current?.pause();
      webAudioRef.current?.pause();
      directAudioRef.current?.pause();
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (graphRef.current) void graphRef.current.context.close().catch(() => undefined);
    },
    [],
  );

  const value = useMemo<PlayerContext>(
    () => ({
      state,
      currentTrack,
      queueTracks,
      isPlaying,
      currentTime,
      duration,
      error,
      playbackPath,
      analyser,
      startQueue,
      play,
      pause,
      next,
      previous,
      seek,
      toggleShuffle,
      cycleRepeat,
      addToQueue,
      playNext,
      playQueueTrack,
      moveQueueTrack,
      removeQueueTrack,
      clearQueue,
      toggleFavorite,
      setMusicVolume,
      setGameSfxVolumeValue,
      setMixMode,
      setDuckMultiplier,
      setVisualizer,
      hidePlayer,
    }),
    [
      state,
      currentTrack,
      queueTracks,
      isPlaying,
      currentTime,
      duration,
      error,
      playbackPath,
      analyser,
      startQueue,
      play,
      pause,
      next,
      previous,
      seek,
      toggleShuffle,
      cycleRepeat,
      addToQueue,
      playNext,
      playQueueTrack,
      moveQueueTrack,
      removeQueueTrack,
      clearQueue,
      toggleFavorite,
      setMusicVolume,
      setGameSfxVolumeValue,
      setMixMode,
      setDuckMultiplier,
      setVisualizer,
      hidePlayer,
    ],
  );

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
