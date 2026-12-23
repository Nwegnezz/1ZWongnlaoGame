import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { navigateMusic, useMusicPlayer } from "./MusicPlayerProvider";
import type { MusicTrackRecord } from "../library/musicLibraryTypes";
import { formatTrackTitle, getTrackByline } from "./musicPlayerPresentation";
import { createArtworkDisplayAsset } from "./musicPlayerArtwork";
import type { ArtworkDisplayAsset } from "./musicPlayerArtwork";
import "./MusicPlayerPage.css";

const formatTime = (seconds: number) =>
  Number.isFinite(seconds) && seconds >= 0
    ? `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60)
        .toString()
        .padStart(2, "0")}`
    : "0:00";

function getVinylElementSnapshot(label: string, element: HTMLElement | null) {
  if (!element) return { label, present: false };

  const style = window.getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  const properties = [
    "display",
    "position",
    "width",
    "height",
    "overflow",
    "overflow-x",
    "overflow-y",
    "border-radius",
    "clip-path",
    "-webkit-clip-path",
    "transform",
    "transform-origin",
    "object-fit",
    "object-position",
    "contain",
    "isolation",
    "mask-image",
    "-webkit-mask-image",
    "animation-name",
    "will-change",
  ];

  return {
    label,
    present: true,
    tagName: element.tagName,
    className: element.className,
    rect: {
      x: Math.round(rect.x * 10) / 10,
      y: Math.round(rect.y * 10) / 10,
      width: Math.round(rect.width * 10) / 10,
      height: Math.round(rect.height * 10) / 10,
    },
    computed: Object.fromEntries(
      properties.map((property) => [
        property,
        style.getPropertyValue(property).trim() || "(empty)",
      ]),
    ),
  };
}

function TrackCover({ track, playing }: { track: MusicTrackRecord | null; playing: boolean }) {
  const [displayArtwork, setDisplayArtwork] = useState<ArtworkDisplayAsset | null>(null);
  const [diagnostics, setDiagnostics] = useState<string | null>(null);
  const url = displayArtwork?.url ?? null;
  const recordRef = useRef<HTMLDivElement>(null);
  const vinylRef = useRef<HTMLDivElement>(null);
  const rotorRef = useRef<HTMLDivElement>(null);
  const artworkRef = useRef<HTMLImageElement>(null);
  const showVinylDiagnostics =
    import.meta.env.DEV && new URLSearchParams(window.location.search).get("debug") === "vinyl";

  useEffect(() => {
    if (!track?.artwork) {
      setDisplayArtwork(null);
      return;
    }

    let active = true;
    let displayUrl: string | null = null;
    setDisplayArtwork(null);

    void createArtworkDisplayAsset(track.artwork).then((asset) => {
      if (!active) {
        URL.revokeObjectURL(asset.url);
        return;
      }

      displayUrl = asset.url;
      setDisplayArtwork(asset);
    });

    return () => {
      active = false;
      if (displayUrl) URL.revokeObjectURL(displayUrl);
    };
  }, [track?.artwork]);

  const captureVinylDiagnostics = useCallback(() => {
    if (!showVinylDiagnostics) return;

    const artwork = artworkRef.current;
    const parentChain: ReturnType<typeof getVinylElementSnapshot>[] = [];
    let ancestor: HTMLElement | null = artwork;
    while (ancestor && parentChain.length < 6) {
      parentChain.push(getVinylElementSnapshot(`ancestor-${parentChain.length}`, ancestor));
      ancestor = ancestor.parentElement;
    }

    let artworkPixelAnalysis:
      | {
          readable: true;
          width: number;
          height: number;
          nonTransparentBounds: { x: number; y: number; width: number; height: number } | null;
          transparentPixelPercent: number;
        }
      | { readable: false; reason: string }
      | null = null;

    if (artwork?.complete && artwork.naturalWidth > 0 && artwork.naturalHeight > 0) {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = artwork.naturalWidth;
        canvas.height = artwork.naturalHeight;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("2D canvas context unavailable");

        context.drawImage(artwork, 0, 0);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        let minX = canvas.width;
        let minY = canvas.height;
        let maxX = -1;
        let maxY = -1;
        let transparentPixels = 0;

        for (let y = 0; y < canvas.height; y += 1) {
          for (let x = 0; x < canvas.width; x += 1) {
            const alpha = pixels[(y * canvas.width + x) * 4 + 3];
            if (alpha <= 16) {
              transparentPixels += 1;
            } else {
              minX = Math.min(minX, x);
              minY = Math.min(minY, y);
              maxX = Math.max(maxX, x);
              maxY = Math.max(maxY, y);
            }
          }
        }

        artworkPixelAnalysis = {
          readable: true,
          width: canvas.width,
          height: canvas.height,
          nonTransparentBounds:
            maxX >= minX && maxY >= minY
              ? { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 }
              : null,
          transparentPixelPercent:
            Math.round((transparentPixels / (canvas.width * canvas.height)) * 1000) / 10,
        };
      } catch (error) {
        artworkPixelAnalysis = {
          readable: false,
          reason: error instanceof Error ? error.message : String(error),
        };
      }
    }

    const report = {
      capturedAt: new Date().toISOString(),
      route: window.location.pathname,
      userAgent: navigator.userAgent,
      viewport: {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        devicePixelRatio: window.devicePixelRatio,
        visualViewport: window.visualViewport
          ? {
              width: Math.round(window.visualViewport.width * 10) / 10,
              height: Math.round(window.visualViewport.height * 10) / 10,
              scale: window.visualViewport.scale,
            }
          : null,
      },
      state: {
        playing,
        artworkLoaded: artwork?.complete ?? false,
        naturalWidth: artwork?.naturalWidth ?? 0,
        naturalHeight: artwork?.naturalHeight ?? 0,
      },
      artworkSource: displayArtwork
        ? {
            sourceWidth: displayArtwork.sourceWidth,
            sourceHeight: displayArtwork.sourceHeight,
            croppedForDisplay: displayArtwork.cropped,
            cropBounds: displayArtwork.cropBounds,
          }
        : null,
      artworkPixelAnalysis,
      layers: [
        getVinylElementSnapshot("record", recordRef.current),
        getVinylElementSnapshot("vinyl-static-clip", vinylRef.current),
        getVinylElementSnapshot("rotating-inner-rotor", rotorRef.current),
        getVinylElementSnapshot("artwork-img", artwork),
      ],
      artworkAncestorChain: parentChain,
    };

    const formatted = JSON.stringify(report, null, 2);
    setDiagnostics(formatted);
    console.info("[1Z Vinyl diagnostics]", report);
  }, [displayArtwork, playing, showVinylDiagnostics]);

  useEffect(() => {
    if (!showVinylDiagnostics) return;
    const frameId = window.requestAnimationFrame(captureVinylDiagnostics);
    return () => window.cancelAnimationFrame(frameId);
  }, [captureVinylDiagnostics, showVinylDiagnostics]);

  return (
    <>
      <div
        ref={recordRef}
        className="music-player-record"
        role="img"
        aria-label="แผ่นเสียงพร้อมปกอัลบั้ม"
      >
        <div ref={vinylRef} className="music-player-vinyl">
          <div ref={rotorRef} className="music-player-vinyl-rotor" data-playing={playing}>
            {url ? (
              <img
                ref={artworkRef}
                className="music-player-vinyl-artwork"
                src={url}
                alt=""
                onLoad={captureVinylDiagnostics}
                onError={captureVinylDiagnostics}
              />
            ) : (
              <div className="music-player-vinyl-fallback">1Z</div>
            )}
            <div className="music-player-vinyl-grooves" aria-hidden="true" />
            <div className="music-player-vinyl-spindle" aria-hidden="true" />
          </div>
        </div>
      </div>
      {diagnostics ? <pre className="music-player-vinyl-diagnostics">{diagnostics}</pre> : null}
    </>
  );
}

function SignalVisualizer({
  analyser,
  playing,
  mode,
}: {
  analyser: AnalyserNode | null;
  playing: boolean;
  mode: "spectrum" | "waveform";
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !analyser || !playing || document.visibilityState !== "visible") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const freq = new Uint8Array(analyser.frequencyBinCount);
    const wave = new Uint8Array(analyser.fftSize);
    let frame = 0;
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (mode === "spectrum") {
        analyser.getByteFrequencyData(freq);
        const cx = w / 2;
        const cy = h / 2;
        const size = Math.min(w, h);
        const innerRadius = size * 0.482;
        const maxExtension = Math.min(7, size * 0.016);
        const bars = 56;

        for (let i = 0; i < bars; i += 1) {
          const energy = (freq[Math.floor((i / bars) * freq.length)] ?? 0) / 255;
          const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
          const outerRadius = Math.min(size * 0.498, innerRadius + 2 + energy * maxExtension);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * innerRadius, cy + Math.sin(angle) * innerRadius);
          ctx.lineTo(cx + Math.cos(angle) * outerRadius, cy + Math.sin(angle) * outerRadius);
          ctx.strokeStyle = i % 4 === 0 ? "#B95740" : "#E4B64F";
          ctx.globalAlpha = 0.3 + energy * 0.65;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        analyser.getByteTimeDomainData(wave);
        ctx.beginPath();
        const left = w * 0.015;
        const width = w * 0.97;
        const baseline = h * 0.5;
        for (let i = 0; i < wave.length; i += 1) {
          const x = left + (i / Math.max(1, wave.length - 1)) * width;
          const y = baseline + ((wave[i] ?? 128) - 128) * 0.16;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "#E4B64F";
        ctx.globalAlpha = 0.76;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      frame = requestAnimationFrame(draw);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (document.visibilityState === "visible") frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [analyser, playing, mode]);

  return (
    <canvas
      ref={ref}
      className={`music-player-visualizer music-player-visualizer--${mode}`}
      role="img"
      aria-label={mode === "spectrum" ? "สเปกตรัมเสียงรอบแผ่นเสียง" : "คลื่นเสียงเพลง"}
    />
  );
}

export function MusicPlayerPage() {
  const player = useMusicPlayer();
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  const [queueOpen, setQueueOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!media) return;
    const update = () => setReducedMotion(media.matches);
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  const { state, currentTrack, queueTracks } = player;
  const currentQueueIndex = queueTracks.findIndex((track) => track.id === state.currentTrackId);
  const repeatLabel =
    state.repeatMode === "one"
      ? "เล่นเพลงนี้ซ้ำ"
      : state.repeatMode === "all"
        ? "เล่นคิวซ้ำทั้งหมด"
        : "ไม่เล่นซ้ำ";
  const openQueueTrack = (id: string) => {
    void player.playQueueTrack(id);
  };

  return (
    <main className="music-player-page">
      <div className="music-player-shell">
        <header className="music-player-topbar">
          <button
            type="button"
            className="music-player-icon-button music-player-topbar-button"
            aria-label="กลับไปคลังเพลง"
            title="คลังเพลง"
            onClick={() => navigateMusic("/music/library")}
          >
            <Icon name="arrow-left" size={22} />
          </button>
          <span>1Z / MUSIC PLAYER</span>
          <button
            type="button"
            className="music-player-hide-button"
            aria-label="ซ่อน Player และกลับหน้า Home เพลงจะเล่นต่อ"
            title="ซ่อน Player — เพลงจะเล่นต่อ"
            onClick={player.hidePlayer}
          >
            <Icon name="eye-off" size={19} />
            <span>ซ่อน Player</span>
          </button>
        </header>

        {!currentTrack ? (
          <section className="music-player-empty">
            <div className="music-player-empty-record">1Z</div>
            <h1>พร้อมเปิดเพลงหรือยัง?</h1>
            <p>เลือกเพลงจากคลังเพลงในอุปกรณ์นี้เพื่อเริ่มฟัง</p>
            <button
              type="button"
              className="music-player-icon-button music-player-empty-action"
              aria-label="เปิด Music Library"
              title="เปิด Music Library"
              onClick={() => navigateMusic("/music/library")}
            >
              <Icon name="music" size={28} />
            </button>
            {player.error && (
              <p className="music-player-status" role="alert">
                {player.error}
              </p>
            )}
          </section>
        ) : (
          <>
            <section className="music-player-main">
              <div className="music-player-art-column">
                <div className="music-player-art-stage">
                  {state.visualizer.ambient && player.isPlaying && !reducedMotion && (
                    <div
                      className="music-player-ambient"
                      style={{ opacity: state.visualizer.ambientIntensity }}
                      aria-hidden="true"
                    />
                  )}
                  {state.visualizer.particles && player.isPlaying && !reducedMotion && (
                    <div
                      className="music-player-particles"
                      style={{ opacity: state.visualizer.particleIntensity }}
                      aria-hidden="true"
                    >
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                  )}
                  <TrackCover track={currentTrack} playing={player.isPlaying && !reducedMotion} />
                  {player.playbackPath === "web-audio" &&
                    state.visualizer.spectrum &&
                    player.analyser && (
                      <SignalVisualizer
                        analyser={player.analyser}
                        playing={player.isPlaying && !reducedMotion}
                        mode="spectrum"
                      />
                    )}
                </div>
                {player.playbackPath === "web-audio" &&
                  state.visualizer.waveform &&
                  player.analyser && (
                    <SignalVisualizer
                      analyser={player.analyser}
                      playing={player.isPlaying && !reducedMotion}
                      mode="waveform"
                    />
                  )}
              </div>

              <div className="music-player-controls">
                <p className="music-player-kicker">
                  {state.currentPlaylistId ? "PLAYLIST SESSION" : "LOCAL MUSIC"}
                </p>
                <h1>{formatTrackTitle(currentTrack.title, currentTrack.artist)}</h1>
                <p className="music-player-artist">{getTrackByline(currentTrack)}</p>
                <div className="music-player-seek">
                  <input
                    aria-label="ตำแหน่งเพลง"
                    type="range"
                    min="0"
                    max={Math.max(player.duration, 0.1)}
                    step="0.1"
                    value={Math.min(player.currentTime, player.duration || 0)}
                    disabled={!player.duration}
                    onChange={(event) => player.seek(Number(event.currentTarget.value))}
                  />
                  <div>
                    <span>{formatTime(player.currentTime)}</span>
                    <span>{formatTime(player.duration)}</span>
                  </div>
                </div>
                <fieldset className="music-player-transport">
                  <legend className="music-player-visually-hidden">ควบคุมเพลง</legend>
                  <button
                    type="button"
                    className="music-player-icon-button"
                    aria-label="สุ่มเพลง"
                    title="สุ่มเพลง"
                    aria-pressed={state.shuffleEnabled}
                    data-active={state.shuffleEnabled}
                    onClick={player.toggleShuffle}
                  >
                    <Icon name="shuffle" size={21} />
                  </button>
                  <button
                    type="button"
                    className="music-player-icon-button"
                    aria-label="เพลงก่อนหน้า"
                    title="เพลงก่อนหน้า"
                    onClick={() => void player.previous()}
                  >
                    <Icon name="skip-back" size={23} />
                  </button>
                  <button
                    type="button"
                    className="music-player-icon-button music-player-play"
                    aria-label={player.isPlaying ? "หยุดเพลง" : "เล่นเพลง"}
                    title={player.isPlaying ? "หยุดเพลง" : "เล่นเพลง"}
                    onClick={() => void (player.isPlaying ? player.pause() : player.play())}
                  >
                    <Icon name={player.isPlaying ? "pause" : "play"} size={27} />
                  </button>
                  <button
                    type="button"
                    className="music-player-icon-button"
                    aria-label="เพลงถัดไป"
                    title="เพลงถัดไป"
                    onClick={() => void player.next()}
                  >
                    <Icon name="skip-forward" size={23} />
                  </button>
                  <button
                    type="button"
                    className="music-player-icon-button"
                    aria-label={repeatLabel}
                    title={repeatLabel}
                    aria-pressed={state.repeatMode !== "off"}
                    data-active={state.repeatMode !== "off"}
                    onClick={player.cycleRepeat}
                  >
                    <Icon name={state.repeatMode === "one" ? "repeat-one" : "repeat"} size={21} />
                  </button>
                </fieldset>
                <fieldset className="music-player-secondary-actions">
                  <legend className="music-player-visually-hidden">การจัดการเพลง</legend>
                  <button
                    type="button"
                    className={
                      currentTrack.isFavorite
                        ? "music-player-icon-button is-favorite"
                        : "music-player-icon-button"
                    }
                    aria-label={currentTrack.isFavorite ? "นำออกจากเพลงโปรด" : "เพิ่มเพลงโปรด"}
                    title={currentTrack.isFavorite ? "เพลงโปรด" : "เพิ่มเพลงโปรด"}
                    aria-pressed={currentTrack.isFavorite}
                    onClick={() => void player.toggleFavorite()}
                  >
                    <Icon name="heart" size={21} />
                  </button>
                  <button
                    type="button"
                    className="music-player-icon-button music-player-queue-trigger"
                    aria-label={`เปิดคิวเพลง มี ${queueTracks.length} รายการ`}
                    title="คิวเพลง"
                    aria-expanded={queueOpen}
                    onClick={() => {
                      setQueueOpen((open) => !open);
                      setSettingsOpen(false);
                    }}
                  >
                    <Icon name="list-music" size={22} />
                    <span className="music-player-icon-count" aria-hidden="true">
                      {queueTracks.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="music-player-icon-button"
                    aria-label="ตั้งค่าเสียงและภาพ"
                    title="ตั้งค่าเสียงและภาพ"
                    aria-expanded={settingsOpen}
                    onClick={() => {
                      setSettingsOpen((open) => !open);
                      setQueueOpen(false);
                    }}
                  >
                    <Icon name="sliders" size={22} />
                  </button>
                </fieldset>
                <p className="music-player-status" role="status">
                  {player.error || (player.isPlaying ? "กำลังเล่น" : "หยุดเล่น")}
                  {player.playbackPath === "direct"
                    ? " · Direct Media สำรอง — Visualizer และ Duck อาจไม่พร้อมใช้"
                    : player.playbackPath === "web-audio"
                      ? " · Web Audio"
                      : ""}
                </p>
              </div>
            </section>

            {queueOpen && (
              <div className="music-player-overlay">
                <button
                  type="button"
                  className="music-player-overlay-scrim"
                  aria-label="ปิดคิวเพลง"
                  onClick={() => setQueueOpen(false)}
                />
                <section
                  className="music-player-panel music-player-queue-panel"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="music-player-queue-title"
                >
                  <header>
                    <h2 id="music-player-queue-title">คิวเพลง</h2>
                    <div className="music-player-panel-actions">
                      <button
                        type="button"
                        className="music-player-icon-button"
                        aria-label="ล้างคิวเพลง"
                        title="ล้างคิวเพลง"
                        onClick={player.clearQueue}
                      >
                        <Icon name="trash-2" size={20} />
                      </button>
                      <button
                        type="button"
                        className="music-player-icon-button"
                        aria-label="ปิดคิวเพลง"
                        title="ปิด"
                        onClick={() => setQueueOpen(false)}
                      >
                        <Icon name="x" size={21} />
                      </button>
                    </div>
                  </header>
                  <ol className="music-player-queue">
                    {queueTracks.map((track, index) => (
                      <li
                        key={track.id}
                        className={track.id === state.currentTrackId ? "is-current" : ""}
                      >
                        <span>{index + 1}</span>
                        <button
                          type="button"
                          className="music-player-queue-track"
                          aria-label={`เล่น ${track.title}`}
                          onClick={() => openQueueTrack(track.id)}
                        >
                          <strong>{track.title}</strong>
                          <small>{track.artist || track.fileName}</small>
                        </button>
                        <button
                          type="button"
                          className="music-player-icon-button"
                          disabled={index <= currentQueueIndex + 1}
                          onClick={() => player.moveQueueTrack(track.id, "up")}
                          aria-label={`เลื่อน ${track.title} ขึ้น`}
                          title="เลื่อนขึ้น"
                        >
                          <Icon name="chevron-up" size={18} />
                        </button>
                        <button
                          type="button"
                          className="music-player-icon-button"
                          disabled={index <= currentQueueIndex || index === queueTracks.length - 1}
                          onClick={() => player.moveQueueTrack(track.id, "down")}
                          aria-label={`เลื่อน ${track.title} ลง`}
                          title="เลื่อนลง"
                        >
                          <Icon name="chevron-down" size={18} />
                        </button>
                        <button
                          type="button"
                          className="music-player-icon-button"
                          onClick={() => player.removeQueueTrack(track.id)}
                          aria-label={`นำ ${track.title} ออกจากคิว`}
                          title="นำออกจากคิว"
                        >
                          <Icon name="x" size={18} />
                        </button>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
            )}

            {settingsOpen && (
              <div className="music-player-overlay">
                <button
                  type="button"
                  className="music-player-overlay-scrim"
                  aria-label="ปิดการตั้งค่าเสียงและภาพ"
                  onClick={() => setSettingsOpen(false)}
                />
                <section
                  className="music-player-panel music-player-settings"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="music-player-settings-title"
                >
                  <header>
                    <h2 id="music-player-settings-title">เสียงและ Visualizer</h2>
                    <button
                      type="button"
                      className="music-player-icon-button"
                      aria-label="ปิดการตั้งค่า"
                      title="ปิด"
                      onClick={() => setSettingsOpen(false)}
                    >
                      <Icon name="x" size={21} />
                    </button>
                  </header>
                  <label className="music-player-slider">
                    <span>
                      Music Volume <output>{Math.round(state.musicVolume * 100)}%</output>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={state.musicVolume}
                      onChange={(event) => player.setMusicVolume(Number(event.currentTarget.value))}
                    />
                  </label>
                  <label className="music-player-slider">
                    <span>
                      Game SFX Volume <output>{Math.round(state.gameSfxVolume * 100)}%</output>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={state.gameSfxVolume}
                      onChange={(event) =>
                        player.setGameSfxVolumeValue(Number(event.currentTarget.value))
                      }
                    />
                  </label>
                  <fieldset className="music-player-mode-options">
                    <legend>เสียงเกมกับเพลง</legend>
                    {(["mix", "duck", "pause"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        className="music-player-icon-button"
                        aria-label={
                          mode === "mix"
                            ? "Mix เล่นพร้อมกัน"
                            : mode === "duck"
                              ? "Duck ลดเสียงเพลง"
                              : "Pause พักเพลง"
                        }
                        title={mode === "mix" ? "Mix" : mode === "duck" ? "Duck" : "Pause"}
                        aria-pressed={state.mixMode === mode}
                        data-active={state.mixMode === mode}
                        disabled={mode === "duck" && player.playbackPath === "direct"}
                        onClick={() => player.setMixMode(mode)}
                      >
                        <Icon
                          name={
                            mode === "mix"
                              ? "layers"
                              : mode === "duck"
                                ? "volume-1"
                                : "pause-circle"
                          }
                          size={22}
                        />
                      </button>
                    ))}
                  </fieldset>
                  <p className="music-player-mode-description">
                    {state.mixMode === "mix"
                      ? "เล่นเพลงและเสียงเกมพร้อมกันตามระดับเสียงที่ตั้งไว้"
                      : state.mixMode === "duck"
                        ? "ลดเสียงเพลงชั่วคราวระหว่างเสียงเกมสำคัญ แล้วคืนระดับเดิมเมื่อเสียงจบ"
                        : "พักเพลงระหว่างเสียงเกมสำคัญ และเล่นต่อเมื่อเสียงจบ หากคุณไม่ได้กดหยุดเอง"}
                  </p>
                  {player.playbackPath === "direct" && (
                    <p className="music-player-status">
                      เส้นทาง Direct Media สำรองอาจมีข้อจำกัดด้านการควบคุมระดับเสียงและ Visualizer; Duck
                      ไม่พร้อมใช้
                    </p>
                  )}
                  {state.mixMode === "duck" && (
                    <label className="music-player-slider">
                      <span>
                        ระดับเพลงระหว่างเสียงเกม{" "}
                        <output>{Math.round(state.duckMultiplier * 100)}%</output>
                      </span>
                      <input
                        type="range"
                        min="0.15"
                        max="0.7"
                        step="0.05"
                        value={state.duckMultiplier}
                        onChange={(event) =>
                          player.setDuckMultiplier(Number(event.currentTarget.value))
                        }
                      />
                    </label>
                  )}
                  <fieldset>
                    <legend>Visualizer</legend>
                    <label>
                      <input
                        type="checkbox"
                        checked={state.visualizer.spectrum}
                        onChange={(event) =>
                          player.setVisualizer({ spectrum: event.currentTarget.checked })
                        }
                      />
                      Circular Spectrum
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={state.visualizer.waveform}
                        onChange={(event) =>
                          player.setVisualizer({ waveform: event.currentTarget.checked })
                        }
                      />
                      Waveform
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={state.visualizer.particles}
                        disabled={reducedMotion}
                        onChange={(event) =>
                          player.setVisualizer({ particles: event.currentTarget.checked })
                        }
                      />
                      Particle Effects
                    </label>
                    <label className="music-player-slider">
                      <span>
                        ความเข้ม Particle{" "}
                        <output>{Math.round(state.visualizer.particleIntensity * 100)}%</output>
                      </span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={state.visualizer.particleIntensity}
                        disabled={reducedMotion || !state.visualizer.particles}
                        onChange={(event) =>
                          player.setVisualizer({
                            particleIntensity: Number(event.currentTarget.value),
                          })
                        }
                      />
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={state.visualizer.ambient}
                        disabled={reducedMotion}
                        onChange={(event) =>
                          player.setVisualizer({ ambient: event.currentTarget.checked })
                        }
                      />
                      Ambient Lighting
                    </label>
                    <label className="music-player-slider">
                      <span>
                        ความเข้มแสง{" "}
                        <output>{Math.round(state.visualizer.ambientIntensity * 100)}%</output>
                      </span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={state.visualizer.ambientIntensity}
                        disabled={reducedMotion || !state.visualizer.ambient}
                        onChange={(event) =>
                          player.setVisualizer({
                            ambientIntensity: Number(event.currentTarget.value),
                          })
                        }
                      />
                    </label>
                  </fieldset>
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
