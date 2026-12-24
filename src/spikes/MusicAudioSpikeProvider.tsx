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
import { playClick, setGameSfxVolume } from "../feedback/feedbackEngine";
import "./music-audio-spike.css";

export type MusicAudioMode = "direct" | "web-audio";
type Graph = { context: AudioContext; gain: GainNode; analyser: AnalyserNode };
type SpikeContext = {
  mode: MusicAudioMode;
  setMode: (mode: MusicAudioMode) => void;
  fileName: string;
  hasTrack: boolean;
  isPlaying: boolean;
  isHidden: boolean;
  currentTime: number;
  duration: number;
  musicVolume: number;
  gameSfxVolume: number;
  contextState: string;
  visibilityState: DocumentVisibilityState;
  status: string;
  error: string;
  events: string[];
  analyser: AnalyserNode | null;
  selectFile: (file: File) => void;
  clearTrack: () => void;
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setMusicVolume: (value: number) => void;
  setSfxVolume: (value: number) => void;
  playSfxTest: () => void;
  setHidden: (value: boolean) => void;
};
const SpikeContext = createContext<SpikeContext | null>(null);

export function navigateSpikeRoute(path: string) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "auto" });
}
const clamp = (value: number) => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 1));

export function MusicAudioSpikeProvider({
  children,
  isSpikePage,
}: {
  children: ReactNode;
  isSpikePage: boolean;
}) {
  const directRef = useRef<HTMLAudioElement>(null);
  const routedRef = useRef<HTMLAudioElement>(null);
  const graphRef = useRef<Graph | null>(null);
  const urlRef = useRef<string | null>(null);
  const musicGainRef = useRef(1);

  const [mode, setModeState] = useState<MusicAudioMode>("direct");
  const [url, setUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [playing, setPlaying] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [musicVolume, setMusicVolumeState] = useState(1);
  const [sfxVolume, setSfxVolumeState] = useState(1);
  const [contextState, setContextState] = useState("not-created");
  const [visibility, setVisibility] = useState<DocumentVisibilityState>(
    () => document.visibilityState,
  );
  const [status, setStatus] = useState("เลือกไฟล์เสียงเพื่อเริ่มทดสอบ");
  const [error, setError] = useState("");
  const [events, setEvents] = useState<string[]>([]);

  const log = useCallback((event: string) => {
    setEvents((items) => [`${new Date().toLocaleTimeString()} · ${event}`, ...items].slice(0, 12));
  }, []);
  const activeAudio = useCallback(
    () => (mode === "direct" ? directRef.current : routedRef.current),
    [mode],
  );

  const setMode = useCallback(
    (next: MusicAudioMode) => {
      if (url) {
        setStatus("ล้างไฟล์ก่อนเปลี่ยนเส้นทางเสียง");
        return;
      }
      setModeState(next);
      setStatus(next === "direct" ? "เลือกไฟล์เพื่อทดสอบ Direct Media" : "เลือกไฟล์เพื่อทดสอบ Web Audio");
    },
    [url],
  );

  const selectFile = useCallback(
    (file: File) => {
      const valid =
        file.type.startsWith("audio/") || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(file.name);
      if (!valid) {
        setError("กรุณาเลือกไฟล์เสียงที่ Browser รองรับ");
        return;
      }
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const next = URL.createObjectURL(file);
      urlRef.current = next;
      setUrl(next);
      setFileName(file.name);
      setPlaying(false);
      setTime(0);
      setDuration(0);
      setError("");
      setStatus("โหลดไฟล์แล้ว กด Play เพื่อเริ่มทดสอบ");
      log("file.loaded");
    },
    [log],
  );

  const clearTrack = useCallback(() => {
    directRef.current?.pause();
    routedRef.current?.pause();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setUrl(null);
    setFileName("");
    setPlaying(false);
    setTime(0);
    setDuration(0);
    setError("");
    setStatus("เลือกไฟล์เสียงเพื่อเริ่มทดสอบ");
    log("file.cleared");
  }, [log]);

  const ensureGraph = useCallback(
    (audio: HTMLAudioElement): Graph | null => {
      if (graphRef.current) return graphRef.current;
      const w = window as Window & { webkitAudioContext?: typeof AudioContext };
      const Ctor = window.AudioContext ?? w.webkitAudioContext;
      if (!Ctor) {
        setContextState("unsupported");
        setError("อุปกรณ์ไม่รองรับ Web Audio API");
        return null;
      }
      try {
        const context = new Ctor();
        const source = context.createMediaElementSource(audio);
        const gain = context.createGain();
        const analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.78;
        gain.gain.setValueAtTime(musicGainRef.current, context.currentTime);
        graphRef.current = { context, gain, analyser };
        source.connect(gain);
        gain.connect(analyser);
        analyser.connect(context.destination);
        context.addEventListener("statechange", () => {
          setContextState(context.state);
          log(`audio-context.${context.state}`);
        });
        setContextState(context.state);
        setError("");
        log("audio-context.created");
        return graphRef.current;
      } catch {
        setContextState("error");
        setError("สร้าง Web Audio Graph ไม่สำเร็จ");
        log("audio-context.create-failed");
        return null;
      }
    },
    [log],
  );

  const play = useCallback(() => {
    const audio = activeAudio();
    if (!audio || !url) {
      setStatus("กรุณาเลือกไฟล์เสียงก่อน");
      return;
    }
    let resume = Promise.resolve();
    if (mode === "web-audio") {
      const graph = ensureGraph(audio);
      if (!graph) return;
      if (graph.context.state !== "running")
        resume = graph.context.resume().catch(() => setError("AudioContext Resume ไม่สำเร็จ"));
    }
    let playback: Promise<void>;
    try {
      playback = audio.play();
    } catch {
      setError("Browser ไม่อนุญาตให้เล่นเสียง");
      log("media.play-threw");
      return;
    }
    setStatus("กำลังเริ่มเล่น");
    void Promise.allSettled([resume, playback]).then((results) => {
      if (results[1]?.status === "rejected") {
        setError("เริ่มเล่นไม่สำเร็จ กรุณากด Play อีกครั้ง");
        log("media.play-rejected");
      } else {
        setError("");
        setStatus("ส่งคำสั่ง Play แล้ว โปรดตรวจสอบเสียงจริง");
        log("media.play-requested");
      }
    });
  }, [activeAudio, ensureGraph, log, mode, url]);

  const pause = useCallback(() => {
    activeAudio()?.pause();
    setStatus("Pause");
    log("media.pause-requested");
  }, [activeAudio, log]);
  const seek = useCallback(
    (value: number) => {
      const audio = activeAudio();
      if (!audio || !Number.isFinite(value)) return;
      const next = Math.min(Math.max(0, value), duration || value);
      audio.currentTime = next;
      setTime(next);
      log("media.seek");
    },
    [activeAudio, duration, log],
  );
  const setMusicVolume = useCallback(
    (value: number) => {
      const next = clamp(value);
      musicGainRef.current = next;
      setMusicVolumeState(next);
      if (mode === "web-audio" && graphRef.current)
        graphRef.current.gain.gain.setTargetAtTime(
          next,
          graphRef.current.context.currentTime,
          0.025,
        );
      if (mode === "direct" && directRef.current) directRef.current.volume = next;
    },
    [mode],
  );
  const setSfxVolume = useCallback((value: number) => {
    const next = clamp(value);
    setSfxVolumeState(next);
    setGameSfxVolume(next);
  }, []);
  const playSfxTest = useCallback(() => {
    playClick();
    log("game-sfx.test-cue");
  }, [log]);

  useEffect(() => {
    const audio = activeAudio();
    if (!audio) return;
    const metadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setTime(audio.currentTime || 0);
      log("media.metadata-loaded");
    };
    const timeUpdate = () => setTime(audio.currentTime || 0);
    const onPlay = () => {
      setPlaying(true);
      setStatus("Playing");
      log("media.playing");
    };
    const onPause = () => {
      setPlaying(false);
      setStatus("Paused");
      log("media.paused");
    };
    const onWait = () => {
      setStatus("Waiting for media data");
      log("media.waiting");
    };
    const onEnd = () => {
      setPlaying(false);
      setStatus("Ended");
      log("media.ended");
    };
    const onError = () => {
      setPlaying(false);
      setError("Browser อ่านไฟล์นี้ไม่ได้หรือ Codec ไม่รองรับ");
      log("media.error");
    };
    audio.addEventListener("loadedmetadata", metadata);
    audio.addEventListener("durationchange", metadata);
    audio.addEventListener("timeupdate", timeUpdate);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWait);
    audio.addEventListener("ended", onEnd);
    audio.addEventListener("error", onError);
    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) metadata();
    return () => {
      audio.removeEventListener("loadedmetadata", metadata);
      audio.removeEventListener("durationchange", metadata);
      audio.removeEventListener("timeupdate", timeUpdate);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWait);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("error", onError);
    };
  }, [activeAudio, log]);

  useEffect(() => {
    const changed = () => {
      setVisibility(document.visibilityState);
      log(`document.${document.visibilityState}`);
    };
    document.addEventListener("visibilitychange", changed);
    return () => document.removeEventListener("visibilitychange", changed);
  }, [log]);

  useEffect(() => {
    const session = navigator.mediaSession;
    if (!session || !url) return;
    try {
      if (typeof MediaMetadata !== "undefined")
        session.metadata = new MediaMetadata({
          title: fileName,
          artist: "1Z Audio Spike",
          album: "Local test",
        });
      session.setActionHandler("play", play);
      session.setActionHandler("pause", pause);
      session.setActionHandler("seekto", (details) => {
        if (typeof details.seekTime === "number") seek(details.seekTime);
      });
      log("media-session.handlers-ready");
    } catch {
      log("media-session.handlers-unavailable");
    }
    return () => {
      for (const action of ["play", "pause", "seekto"] as MediaSessionAction[]) {
        try {
          session.setActionHandler(action, null);
        } catch {
          /* optional */
        }
      }
    };
  }, [fileName, log, pause, play, seek, url]);

  useEffect(() => {
    if (mode === "direct" && directRef.current) directRef.current.volume = musicVolume;
    if (mode === "web-audio" && graphRef.current)
      graphRef.current.gain.gain.setTargetAtTime(
        musicVolume,
        graphRef.current.context.currentTime,
        0.025,
      );
  }, [mode, musicVolume]);

  useEffect(
    () => () => {
      directRef.current?.pause();
      routedRef.current?.pause();
      if (graphRef.current) void graphRef.current.context.close().catch(() => undefined);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      setGameSfxVolume(1);
    },
    [],
  );

  const value = useMemo<SpikeContext>(
    () => ({
      mode,
      setMode,
      fileName,
      hasTrack: Boolean(url),
      isPlaying: playing,
      isHidden: hidden,
      currentTime: time,
      duration,
      musicVolume,
      gameSfxVolume: sfxVolume,
      contextState,
      visibilityState: visibility,
      status,
      error,
      events,
      analyser: graphRef.current?.analyser ?? null,
      selectFile,
      clearTrack,
      play,
      pause,
      seek,
      setMusicVolume,
      setSfxVolume,
      playSfxTest,
      setHidden,
    }),
    [
      mode,
      setMode,
      fileName,
      url,
      playing,
      hidden,
      time,
      duration,
      musicVolume,
      sfxVolume,
      contextState,
      visibility,
      status,
      error,
      events,
      selectFile,
      clearTrack,
      play,
      pause,
      seek,
      setMusicVolume,
      setSfxVolume,
      playSfxTest,
    ],
  );

  const restore = useCallback(() => {
    setHidden(false);
    navigateSpikeRoute("/__spikes/music-audio");
  }, []);
  return (
    <SpikeContext.Provider value={value}>
      {children}
      {/* biome-ignore lint/a11y/useMediaCaption: Temporary local-audio test harness; no speech transcript is provided for owner-selected test media. */}
      <audio tabIndex={-1} ref={directRef} src={url ?? undefined} preload="metadata" />
      {/* biome-ignore lint/a11y/useMediaCaption: Temporary local-audio test harness; no speech transcript is provided for owner-selected test media. */}
      <audio tabIndex={-1} ref={routedRef} src={url ?? undefined} preload="metadata" />
      {!isSpikePage && url && (
        <button className="music-spike-return" type="button" onClick={restore}>
          <span className="music-spike-return-dot" />
          เปิดหน้า Audio Spike
        </button>
      )}
    </SpikeContext.Provider>
  );
}

export function useMusicAudioSpike() {
  const context = useContext(SpikeContext);
  if (!context) throw new Error("useMusicAudioSpike must be used within MusicAudioSpikeProvider");
  return context;
}
