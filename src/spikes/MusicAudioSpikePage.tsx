import { useEffect, useRef, type ChangeEvent } from "react";
import { Icon } from "../components/Icon";
import { navigateSpikeRoute, useMusicAudioSpike } from "./MusicAudioSpikeProvider";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}

function SpectrumCanvas({
  analyser,
  playing,
}: {
  analyser: AnalyserNode | null;
  playing: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyser || !playing || document.visibilityState !== "visible") return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let animationId = 0;
    const frequencies = new Uint8Array(analyser.frequencyBinCount);
    const waveform = new Uint8Array(analyser.fftSize);

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      if (
        canvas.width !== Math.round(width * scale) ||
        canvas.height !== Math.round(height * scale)
      ) {
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
      }
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#191814";
      context.fillRect(0, 0, width, height);
      analyser.getByteFrequencyData(frequencies);
      analyser.getByteTimeDomainData(waveform);

      context.save();
      context.translate(width / 2, height * 0.47);
      const inner = Math.min(width, height) * 0.18;
      for (let index = 0; index < 64; index += 1) {
        const bin = frequencies[Math.floor((index / 64) * frequencies.length)] ?? 0;
        const energy = bin / 255;
        const angle = (index / 64) * Math.PI * 2 - Math.PI / 2;
        const outer = inner + 7 + energy * Math.min(width, height) * 0.2;
        context.beginPath();
        context.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
        context.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
        context.lineWidth = index % 8 === 0 ? 3 : 2;
        context.strokeStyle = index % 8 === 0 ? "#B95740" : "#E4B64F";
        context.globalAlpha = 0.3 + energy * 0.7;
        context.stroke();
      }
      context.restore();

      context.beginPath();
      const waveWidth = width * 0.72;
      const left = (width - waveWidth) / 2;
      const baseline = height * 0.83;
      for (let index = 0; index < waveform.length; index += 1) {
        const x = left + (index / Math.max(1, waveform.length - 1)) * waveWidth;
        const y = baseline + ((waveform[index] ?? 128) - 128) * 0.18;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.globalAlpha = 0.8;
      context.strokeStyle = "#F2EBDD";
      context.lineWidth = 1.5;
      context.stroke();
      context.globalAlpha = 1;
      animationId = window.requestAnimationFrame(draw);
    };

    const visibilityChanged = () => {
      window.cancelAnimationFrame(animationId);
      if (document.visibilityState === "visible") animationId = window.requestAnimationFrame(draw);
    };
    animationId = window.requestAnimationFrame(draw);
    document.addEventListener("visibilitychange", visibilityChanged);
    return () => {
      window.cancelAnimationFrame(animationId);
      document.removeEventListener("visibilitychange", visibilityChanged);
    };
  }, [analyser, playing]);

  return (
    <canvas
      className="music-spike-visualizer"
      ref={canvasRef}
      role="img"
      aria-label="Circular Spectrum และ Waveform จาก Audio Analyser"
    />
  );
}

export function MusicAudioSpikePage() {
  const {
    mode,
    setMode,
    fileName,
    hasTrack,
    isPlaying,
    currentTime,
    duration,
    musicVolume,
    gameSfxVolume,
    contextState,
    visibilityState,
    status,
    error,
    events,
    analyser,
    selectFile,
    clearTrack,
    play,
    pause,
    seek,
    setMusicVolume,
    setSfxVolume,
    playSfxTest,
    setHidden,
  } = useMusicAudioSpike();
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHidden(false);
  }, [setHidden]);

  const select = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file) selectFile(file);
    event.currentTarget.value = "";
  };
  const hidePlayer = () => {
    setHidden(true);
    navigateSpikeRoute("/");
  };

  return (
    <main className="music-spike-page">
      <div className="music-spike-shell">
        <header className="music-spike-header">
          <div className="music-spike-header-actions">
            <button
              className="music-spike-back"
              type="button"
              onClick={() => navigateSpikeRoute("/")}
            >
              <Icon name="arrow-left" size={18} /> หน้าแรก
            </button>
            <button
              className="music-spike-back"
              type="button"
              onClick={() => navigateSpikeRoute("/music/library")}
            >
              <Icon name="music" size={18} /> เปิด Music Library
            </button>
          </div>
          <p className="music-spike-eyebrow">1Z / PHASE 11.1 · TECHNICAL SPIKE</p>
          <h1>Music Audio Spike</h1>
          <p>ทดสอบการเล่นไฟล์เสียง, Background Playback, Volume Bus และ Audio Analyser</p>
        </header>

        <section className="music-spike-panel">
          <div className="music-spike-section-heading">
            <div>
              <p className="music-spike-kicker">01 / PLAYBACK PATH</p>
              <h2>เลือกเส้นทางเสียง</h2>
            </div>
            <span
              className={mode === "web-audio" ? "music-spike-badge is-active" : "music-spike-badge"}
            >
              {mode === "web-audio" ? "WEB AUDIO" : "DIRECT MEDIA"}
            </span>
          </div>
          <fieldset className="music-spike-mode-switch">
            <legend>เส้นทางการเล่นเสียง</legend>
            <button
              type="button"
              className={mode === "direct" ? "is-selected" : ""}
              disabled={hasTrack}
              onClick={() => setMode("direct")}
            >
              Direct Media
            </button>
            <button
              type="button"
              className={mode === "web-audio" ? "is-selected" : ""}
              disabled={hasTrack}
              onClick={() => setMode("web-audio")}
            >
              Web Audio + Analyser
            </button>
          </fieldset>
          <p className="music-spike-helper">
            Direct Media ต่อ HTML Audio เข้าระบบเสียงโดยตรง ส่วน Web Audio ต่อ Media Element → Music Gain
            → Analyser → Output
          </p>
        </section>

        <section className="music-spike-panel">
          <div className="music-spike-section-heading">
            <div>
              <p className="music-spike-kicker">02 / LOCAL FILE</p>
              <h2>เลือกไฟล์เสียงทดสอบ</h2>
            </div>
            <span className="music-spike-metric">LOCAL ONLY</span>
          </div>
          <input
            ref={fileRef}
            className="music-spike-file-input"
            type="file"
            accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac"
            onChange={select}
          />
          <div className="music-spike-file-actions">
            <button
              className="music-spike-primary"
              type="button"
              onClick={() => fileRef.current?.click()}
            >
              เลือกไฟล์จากเครื่อง
            </button>
            <button
              className="music-spike-secondary"
              type="button"
              disabled={!hasTrack}
              onClick={clearTrack}
            >
              ล้างไฟล์
            </button>
          </div>
          <p className="music-spike-file-name">{fileName || "ยังไม่ได้เลือกไฟล์"}</p>
          <p className="music-spike-helper">
            ไฟล์ถูกเล่นในอุปกรณ์ ไม่ได้อัปโหลดไป Server ใช้ไฟล์ที่คุณมีสิทธิ์ใช้งาน
          </p>
        </section>

        <section className="music-spike-player-panel">
          <div className="music-spike-record" aria-hidden="true">
            <div
              className={
                isPlaying ? "music-spike-record-disc is-spinning" : "music-spike-record-disc"
              }
            >
              <div className="music-spike-record-label">
                <span>1Z</span>
              </div>
            </div>
          </div>
          <div className="music-spike-track-info">
            <p className="music-spike-kicker">LOCAL AUDIO TEST</p>
            <h2>{fileName || "ยังไม่มีเพลง"}</h2>
            <p>{status}</p>
          </div>
          <div className="music-spike-seek">
            <input
              aria-label="ตำแหน่งเพลง"
              type="range"
              min={0}
              max={Math.max(duration, 0.1)}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              disabled={!hasTrack || !duration}
              onChange={(event) => seek(Number(event.currentTarget.value))}
            />
            <div>
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
          <div className="music-spike-transport">
            <button
              className="music-spike-play"
              type="button"
              disabled={!hasTrack}
              onClick={isPlaying ? pause : play}
            >
              {isPlaying ? "Pause" : "Play"}
            </button>
            <button
              className="music-spike-secondary"
              type="button"
              disabled={!hasTrack}
              onClick={hidePlayer}
            >
              ซ่อน Player แล้วยังเล่นต่อ
            </button>
          </div>
          {error && (
            <p className="music-spike-error" role="alert">
              {error}
            </p>
          )}
        </section>

        <section className="music-spike-panel">
          <div className="music-spike-section-heading">
            <div>
              <p className="music-spike-kicker">03 / AUDIO ANALYSER</p>
              <h2>Visualizer Signal</h2>
            </div>
            <span className="music-spike-metric">{analyser ? "CONNECTED" : "NOT CONNECTED"}</span>
          </div>
          {mode === "web-audio" ? (
            <SpectrumCanvas analyser={analyser} playing={isPlaying} />
          ) : (
            <div className="music-spike-visualizer-placeholder">
              Direct Media ไม่มี Audio Analyser ในเส้นทางนี้
            </div>
          )}
          <p className="music-spike-helper">
            ทดสอบ Circular Spectrum และ Waveform จากเสียงจริง ยังไม่ใช่ Visualizer ฉบับส่งมอบ
          </p>
        </section>

        <section className="music-spike-panel">
          <div className="music-spike-section-heading">
            <div>
              <p className="music-spike-kicker">04 / SEPARATE VOLUME</p>
              <h2>ทดสอบ Volume แยก</h2>
            </div>
          </div>
          <label className="music-spike-slider">
            <span>
              <strong>Music Volume</strong>
              <output>{Math.round(musicVolume * 100)}%</output>
            </span>
            <input
              aria-label="Music Volume"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={musicVolume}
              onChange={(event) => setMusicVolume(Number(event.currentTarget.value))}
            />
          </label>
          <label className="music-spike-slider">
            <span>
              <strong>Game SFX Volume</strong>
              <output>{Math.round(gameSfxVolume * 100)}%</output>
            </span>
            <input
              aria-label="Game SFX Volume"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={gameSfxVolume}
              onChange={(event) => setSfxVolume(Number(event.currentTarget.value))}
            />
          </label>
          <div className="music-spike-file-actions">
            <button className="music-spike-secondary" type="button" onClick={playSfxTest}>
              ทดสอบเสียง Game SFX
            </button>
            <button
              className="music-spike-secondary"
              type="button"
              onClick={() => {
                setMusicVolume(1);
                setSfxVolume(1);
              }}
            >
              คืนค่า 100%
            </button>
          </div>
          {mode === "direct" && (
            <p className="music-spike-warning">
              Direct Media: iOS Safari อาจไม่อนุญาตให้ JavaScript ควบคุม Volume ของ Media Element
              แยกจากระบบเสียง
            </p>
          )}
        </section>

        <section className="music-spike-panel">
          <div className="music-spike-section-heading">
            <div>
              <p className="music-spike-kicker">05 / LIFECYCLE</p>
              <h2>สถานะอุปกรณ์และ Media Session</h2>
            </div>
          </div>
          <div className="music-spike-status-grid">
            <div>
              <span>Playback</span>
              <strong>{isPlaying ? "Playing" : "Paused"}</strong>
            </div>
            <div>
              <span>AudioContext</span>
              <strong>{contextState}</strong>
            </div>
            <div>
              <span>Visibility</span>
              <strong>{visibilityState}</strong>
            </div>
            <div>
              <span>Media Session</span>
              <strong>{"mediaSession" in navigator ? "Available" : "Unavailable"}</strong>
            </div>
          </div>
          <p className="music-spike-helper">
            สถานะ Playing ไม่ใช่หลักฐานว่าได้ยินเสียงจริง ต้องฟังจากอุปกรณ์เมื่อสลับแอปและล็อกหน้าจอ
          </p>
          <div className="music-spike-event-log" aria-live="polite">
            {events.length ? (
              events.map((event) => <span key={event}>{event}</span>)
            ) : (
              <span>ยังไม่มี Event</span>
            )}
          </div>
        </section>

        <section className="music-spike-panel">
          <div className="music-spike-section-heading">
            <div>
              <p className="music-spike-kicker">06 / ROUTE PERSISTENCE</p>
              <h2>ทดสอบเปลี่ยนหน้า</h2>
            </div>
          </div>
          <p className="music-spike-helper">
            Audio Element อยู่ระดับ App Shell; เปลี่ยน Route แล้วตัวเล่นต้องไม่ถูกถอดออกจาก DOM
          </p>
          <div className="music-spike-file-actions">
            <button
              className="music-spike-secondary"
              type="button"
              onClick={() => navigateSpikeRoute("/")}
            >
              ไปหน้า Home
            </button>
            <button
              className="music-spike-secondary"
              type="button"
              onClick={() => navigateSpikeRoute("/games/spin-wheel")}
            >
              ไปหน้า Spin Wheel
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
