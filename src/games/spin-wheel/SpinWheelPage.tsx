import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { FeedbackControls } from "../../components/FeedbackControls";
import { useGameFeedback } from "../../feedback/FeedbackProvider";
import { stopGameSounds } from "../../feedback/feedbackEngine";
import {
  countWheelSegmentBoundariesCrossed,
  getWheelEntryGraphemeCount,
  getWheelTargetRotation,
  normalizeWheelEntry,
  parseWheelBulkEntries,
  RESULT_REVEAL_DELAY_MS,
  selectWheelWinnerIndex,
  SPIN_DURATION_MS,
  SPIN_FALLBACK_GRACE_MS,
  validateWheelEntries,
  WHEEL_TICK_FULL_SPEED_DEGREES_PER_SECOND,
} from "./model";
import { loadWheelEntries, saveWheelEntries } from "./storage";
import "./spin-wheel.css";

function normalizeWheelDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

function readRotorRotation(element: HTMLElement): number | null {
  const transform = window.getComputedStyle(element).transform;
  if (!transform || transform === "none") return null;
  const match = /^matrix(3d)?\(([^)]+)\)$/u.exec(transform);
  if (!match) return null;

  const values = match[2].split(",").map(Number);
  if (values.length !== 6 && values.length !== 16) return null;
  return normalizeWheelDegrees(Math.atan2(values[1], values[0]) * 180 / Math.PI);
}

function getClockwiseAngleDelta(previous: number, current: number): number {
  let delta = normalizeWheelDegrees(current - previous);
  if (delta > 180) delta -= 360;
  return delta;
}

const SEGMENT_COLORS = ["#F2EBDD", "#E4B64F", "#B95740", "#777A53", "#E7DDC8"] as const;

type WheelView = "setup" | "wheel";
type WheelEntryDraft = { id: number; value: string };
type BulkImportMode = "append" | "replace";

function createWheelGradient(entryCount: number): string {
  const angle = 360 / entryCount;
  const stops = Array.from({ length: entryCount }, (_, index) => {
    const color = SEGMENT_COLORS[index % SEGMENT_COLORS.length];
    return `${color} ${index * angle}deg ${(index + 1) * angle}deg`;
  });
  return `conic-gradient(from 0deg, ${stops.join(", ")})`;
}

function createSpokePath(entryCount: number): string {
  return Array.from({ length: entryCount }, (_, index) => {
    const angle = ((index * 360 / entryCount) - 90) * Math.PI / 180;
    const x = 100 + Math.cos(angle) * 99;
    const y = 100 + Math.sin(angle) * 99;
    return `M 100 100 L ${x.toFixed(3)} ${y.toFixed(3)}`;
  }).join(" ");
}

function createMarkerPaths(entryCount: number): { solid: string; cross: string } {
  const radius = Math.max(0.55, Math.min(3.2, 14 / Math.sqrt(entryCount)));
  const markDistance = 70;
  const solid: string[] = [];
  const cross: string[] = [];

  for (let index = 0; index < entryCount; index += 1) {
    const angle = ((index + 0.5) * 360 / entryCount - 90) * Math.PI / 180;
    const x = 100 + Math.cos(angle) * markDistance;
    const y = 100 + Math.sin(angle) * markDistance;

    if (index % 3 === 0) {
      solid.push(
        `M ${(x - radius).toFixed(3)} ${y.toFixed(3)} A ${radius} ${radius} 0 1 0 ${(x + radius).toFixed(3)} ${y.toFixed(3)} A ${radius} ${radius} 0 1 0 ${(x - radius).toFixed(3)} ${y.toFixed(3)} Z`
      );
    } else if (index % 3 === 1) {
      solid.push(
        `M ${x.toFixed(3)} ${(y - radius * 1.2).toFixed(3)} L ${(x + radius * 1.2).toFixed(3)} ${y.toFixed(3)} L ${x.toFixed(3)} ${(y + radius * 1.2).toFixed(3)} L ${(x - radius * 1.2).toFixed(3)} ${y.toFixed(3)} Z`
      );
    } else {
      cross.push(
        `M ${(x - radius).toFixed(3)} ${(y - radius).toFixed(3)} L ${(x + radius).toFixed(3)} ${(y + radius).toFixed(3)} M ${(x + radius).toFixed(3)} ${(y - radius).toFixed(3)} L ${(x - radius).toFixed(3)} ${(y + radius).toFixed(3)}`
      );
    }
  }

  return { solid: solid.join(" "), cross: cross.join(" ") };
}

function createWinnerPath(winnerIndex: number, entryCount: number): string {
  const angle = 360 / entryCount;
  const start = (winnerIndex * angle - 90) * Math.PI / 180;
  const end = ((winnerIndex + 1) * angle - 90) * Math.PI / 180;
  const startX = 100 + Math.cos(start) * 99;
  const startY = 100 + Math.sin(start) * 99;
  const endX = 100 + Math.cos(end) * 99;
  const endY = 100 + Math.sin(end) * 99;
  const largeArc = angle > 180 ? 1 : 0;

  return `M 100 100 L ${startX.toFixed(3)} ${startY.toFixed(3)} A 99 99 0 ${largeArc} 1 ${endX.toFixed(3)} ${endY.toFixed(3)} Z`;
}

export function SpinWheelPage({ onBack }: { onBack: () => void }) {
  const initialStorage = useMemo(() => loadWheelEntries(), []);
  const { unlockAudio, playClick, playWheelTick, playWin, triggerHaptic } = useGameFeedback();
  const rotorRef = useRef<HTMLDivElement | null>(null);
  const spinStartRotationRef = useRef(0);
  const nextEntryIdRef = useRef(0);
  const [entries, setEntries] = useState<WheelEntryDraft[]>(() => (
    initialStorage.entries.map((value) => ({ id: nextEntryIdRef.current++, value }))
  ));
  const [storageAvailable, setStorageAvailable] = useState(initialStorage.storageAvailable);
  const [view, setView] = useState<WheelView>("setup");
  const [rotation, setRotation] = useState(0);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isResultPending, setIsResultPending] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const pendingWinnerRef = useRef<number | null>(null);
  const reducedMotionPendingRef = useRef(false);
  const spinFallbackTimeoutRef = useRef<number | null>(null);
  const resultRevealTimeoutRef = useRef<number | null>(null);
  const spinRoundRef = useRef(0);
  const [bulkText, setBulkText] = useState("");
  const [bulkMode, setBulkMode] = useState<BulkImportMode>("append");
  const [bulkPreviewItems, setBulkPreviewItems] = useState<WheelEntryDraft[]>([]);
  const [bulkPreviewVisible, setBulkPreviewVisible] = useState(false);
  const [bulkMessage, setBulkMessage] = useState("");

  const entryValues = useMemo(() => entries.map((entry) => entry.value), [entries]);
  const validation = useMemo(() => validateWheelEntries(entryValues), [entryValues]);
  const bulkBaseEntries = bulkMode === "append" ? entryValues : [];
  const bulkPreviewValidation = useMemo(
    () => validateWheelEntries([
      ...(bulkMode === "append" ? entryValues : []),
      ...bulkPreviewItems.map((entry) => entry.value)
    ]),
    [entryValues, bulkMode, bulkPreviewItems]
  );
  const bulkPreviewErrors = bulkPreviewItems.map((_, index) => (
    bulkPreviewValidation.errors[bulkBaseEntries.length + index] ?? null
  ));
  const bulkExistingErrorCount = bulkPreviewValidation.errors
    .slice(0, bulkBaseEntries.length)
    .filter(Boolean).length;
  const bulkCanImport = bulkPreviewVisible
    && bulkPreviewItems.length > 0
    && bulkPreviewValidation.valid;
  const wheelGradient = useMemo(() => (
    view === "wheel" && entries.length >= 2 ? createWheelGradient(entries.length) : ""
  ), [view, entries.length]);
  const spokePath = useMemo(() => (
    view === "wheel" ? createSpokePath(entries.length) : ""
  ), [view, entries.length]);
  const markerPaths = useMemo(() => (
    view === "wheel" ? createMarkerPaths(entries.length) : { solid: "", cross: "" }
  ), [view, entries.length]);
  const winnerPath = useMemo(() => (
    winnerIndex === null ? "" : createWinnerPath(winnerIndex, entries.length)
  ), [winnerIndex, entries.length]);
  const winner = winnerIndex === null ? null : entryValues[winnerIndex] ?? null;
  const isWheelBusy = isSpinning || isResultPending;
  const winnerTextSize = winner ? Math.max(12, 17 - Math.max(0, getWheelEntryGraphemeCount(winner) - 12) * 0.15) : undefined;

  useEffect(() => () => {
    stopGameSounds();
    if (spinFallbackTimeoutRef.current !== null) {
      window.clearTimeout(spinFallbackTimeoutRef.current);
    }
    if (resultRevealTimeoutRef.current !== null) {
      window.clearTimeout(resultRevealTimeoutRef.current);
    }
  }, []);

  useEffect(() => {
    if (!validation.valid) return;
    const saved = saveWheelEntries(entryValues);
    setStorageAvailable((current) => current === saved ? current : saved);
  }, [entryValues, validation.valid]);

  useEffect(() => {
    if (!isSpinning) return;

    let frameId = 0;
    let previousWrappedRotation = normalizeWheelDegrees(spinStartRotationRef.current);
    let observedRotation = spinStartRotationRef.current;
    let previousFrameTime: number | null = null;
    let lastHapticTime = Number.NEGATIVE_INFINITY;

    const trackRotor = (timestamp: number) => {
      if (pendingWinnerRef.current === null) return;

      const rotor = rotorRef.current;
      if (rotor) {
        const currentWrappedRotation = readRotorRotation(rotor);
        if (currentWrappedRotation !== null) {
          const delta = getClockwiseAngleDelta(previousWrappedRotation, currentWrappedRotation);
          const elapsed = previousFrameTime === null ? 16.67 : Math.max(1, timestamp - previousFrameTime);

          if (delta > 0.01) {
            const nextObservedRotation = observedRotation + delta;
            const segmentAngle = 360 / entries.length;
            const crossedBoundaries = countWheelSegmentBoundariesCrossed(
              observedRotation,
              nextObservedRotation,
              entries.length,
            );
            const speedDegreesPerSecond = (delta / elapsed) * 1_000;
            const speedRatio = Math.min(
              1,
              Math.max(0, speedDegreesPerSecond / WHEEL_TICK_FULL_SPEED_DEGREES_PER_SECOND),
            );

            for (let index = 0; index < crossedBoundaries; index += 1) {
              playWheelTick(speedRatio);
            }

            if (
              crossedBoundaries > 0 &&
              speedRatio < 0.7 &&
              Math.floor(nextObservedRotation / segmentAngle) % 4 === 0 &&
              timestamp - lastHapticTime >= 420
            ) {
              triggerHaptic([5]);
              lastHapticTime = timestamp;
            }

            observedRotation = nextObservedRotation;
            previousWrappedRotation = currentWrappedRotation;
          }
        }
      }

      previousFrameTime = timestamp;
      frameId = window.requestAnimationFrame(trackRotor);
    };

    frameId = window.requestAnimationFrame(trackRotor);
    return () => window.cancelAnimationFrame(frameId);
  }, [isSpinning, entries.length, playWheelTick, triggerHaptic]);

  const addEntry = () => setEntries((current) => [
    ...current,
    { id: nextEntryIdRef.current++, value: "" }
  ]);

  const updateEntry = (id: number, value: string) => {
    setEntries((current) => current.map((entry) => (
      entry.id === id ? { ...entry, value } : entry
    )));
  };

  const removeEntry = (id: number) => {
    setEntries((current) => current.filter((entry) => entry.id !== id));
  };

  const buildBulkPreview = () => {
    const parsedEntries = parseWheelBulkEntries(bulkText);

    if (parsedEntries.length === 0) {
      setBulkPreviewItems([]);
      setBulkPreviewVisible(false);
      setBulkMessage("ยังไม่พบภารกิจ ลองวางข้อความที่มีอย่างน้อยหนึ่งบรรทัด");
      return;
    }

    setBulkPreviewItems(parsedEntries.map((value) => ({
      id: nextEntryIdRef.current++,
      value
    })));
    setBulkPreviewVisible(true);
    setBulkMessage("");
  };

  const updateBulkEntry = (id: number, value: string) => {
    setBulkPreviewItems((current) => current.map((entry) => (
      entry.id === id ? { ...entry, value } : entry
    )));
  };

  const removeBulkEntry = (id: number) => {
    setBulkPreviewItems((current) => current.filter((entry) => entry.id !== id));
  };

  const cancelBulkPreview = () => {
    setBulkPreviewVisible(false);
    setBulkMessage("");
  };

  const confirmBulkImport = () => {
    if (!bulkCanImport) return;

    const importedEntries = bulkPreviewItems.map((entry) => ({
      ...entry,
      value: normalizeWheelEntry(entry.value)
    }));

    if (bulkMode === "append") {
      setEntries((current) => [...current, ...importedEntries]);
    } else {
      setEntries(importedEntries);
    }

    setBulkMessage("นำเข้า " + importedEntries.length + " ภารกิจแล้ว");
    setBulkText("");
    setBulkPreviewItems([]);
    setBulkPreviewVisible(false);
    setBulkMode("append");
  };

  const openWheel = () => {
    if (!validation.valid) return;
    setEntries((current) => current.map((entry) => ({ ...entry, value: normalizeWheelEntry(entry.value) })));
    setWinnerIndex(null);
    setAnnouncement("");
    setRotation(0);
    setView("wheel");
  };

  const returnToSetup = () => {
    if (isWheelBusy) return;
    setWinnerIndex(null);
    setAnnouncement("");
    setRotation(0);
    setView("setup");
  };

  const revealWinner = () => {
    const selected = pendingWinnerRef.current;
    if (selected === null) return;

    pendingWinnerRef.current = null;
    if (spinFallbackTimeoutRef.current !== null) {
      window.clearTimeout(spinFallbackTimeoutRef.current);
      spinFallbackTimeoutRef.current = null;
    }
    if (resultRevealTimeoutRef.current !== null) {
      window.clearTimeout(resultRevealTimeoutRef.current);
      resultRevealTimeoutRef.current = null;
    }
    setIsSpinning(false);
    setIsResultPending(false);
    setWinnerIndex(selected);
    stopGameSounds();
    playWin();
    triggerHaptic(reducedMotionPendingRef.current ? [12] : [18, 22, 30]);
    reducedMotionPendingRef.current = false;
    spinRoundRef.current += 1;
    setAnnouncement(`ผลการหมุนครั้งที่ ${spinRoundRef.current}: ${entryValues[selected]}`);
  };

  const scheduleWinnerReveal = () => {
    if (pendingWinnerRef.current === null || resultRevealTimeoutRef.current !== null) return;

    if (spinFallbackTimeoutRef.current !== null) {
      window.clearTimeout(spinFallbackTimeoutRef.current);
      spinFallbackTimeoutRef.current = null;
    }
    setIsSpinning(false);
    setIsResultPending(true);
    resultRevealTimeoutRef.current = window.setTimeout(revealWinner, RESULT_REVEAL_DELAY_MS);
  };

  const startSpin = () => {
    if (isWheelBusy || entries.length < 2 || pendingWinnerRef.current !== null) return;

    void unlockAudio();
    const selected = selectWheelWinnerIndex(entryValues.length);
    const targetRotation = getWheelTargetRotation(rotation, selected, entryValues.length);
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    pendingWinnerRef.current = selected;
    reducedMotionPendingRef.current = reducedMotion;
    setWinnerIndex(null);
    setAnnouncement("");
    spinStartRotationRef.current = rotation;
    setRotation(targetRotation);

    if (reducedMotion) {
      setIsSpinning(false);
      setIsResultPending(true);
      resultRevealTimeoutRef.current = window.setTimeout(revealWinner, RESULT_REVEAL_DELAY_MS);
      return;
    }

    setIsSpinning(true);
    setIsResultPending(false);
    playClick();
    triggerHaptic([10]);
    spinFallbackTimeoutRef.current = window.setTimeout(
      scheduleWinnerReveal,
      SPIN_DURATION_MS + SPIN_FALLBACK_GRACE_MS,
    );
  };

  if (view === "setup") {
    return (
      <main className="spin-wheel-setup-screen">
        <header className="game-topbar spin-wheel-topbar">
          <button type="button" className="back-button" onClick={onBack} aria-label="กลับหน้าแรก">
            <Icon name="arrow-left" size={20} />
            <span>หน้าแรก</span>
          </button>
          <span className="game-topbar-brand">1Z / SPIN WHEEL</span>
          <FeedbackControls />
        </header>

        <section className="spin-wheel-setup-content" aria-labelledby="spin-wheel-setup-title">
          <p className="eyebrow spin-wheel-eyebrow">MAKE YOUR OWN WHEEL</p>
          <h1 id="spin-wheel-setup-title">ใส่ตัวเลือกของวงนี้</h1>
          <p className="spin-wheel-setup-intro">เขียนรายการของตัวเอง อย่างน้อย 2 ข้อ แล้วให้วงล้อเลือกให้</p>

          <section className="spin-wheel-bulk-import" aria-labelledby="spin-wheel-bulk-title">
            <div className="spin-wheel-bulk-heading">
              <p className="spin-wheel-bulk-kicker">เขียนทีเดียว เล่นได้ทั้งวง</p>
              <h2 id="spin-wheel-bulk-title">เพิ่มภารกิจเป็นชุด</h2>
              <p>คัดลอกจากโน้ตหรือแชต แล้ววางได้เลย บรรทัดละ 1 ภารกิจ</p>
            </div>

            <label className="spin-wheel-bulk-label" htmlFor="spin-wheel-bulk-input">
              วางภารกิจของวงนี้
            </label>
            <textarea
              id="spin-wheel-bulk-input"
              className="spin-wheel-bulk-textarea"
              value={bulkText}
              onChange={(event) => {
                setBulkText(event.currentTarget.value);
                setBulkPreviewVisible(false);
                setBulkPreviewItems([]);
                setBulkMessage("");
              }}
              placeholder={"1. ภารกิจแรก\n2. ภารกิจที่สอง\n- ภารกิจที่สาม"}
              rows={5}
              spellCheck={false}
              aria-describedby="spin-wheel-bulk-help"
            />
            <p className="spin-wheel-bulk-help" id="spin-wheel-bulk-help">
              ขึ้นบรรทัดใหม่คือภารกิจใหม่ เว้นบรรทัดว่างได้ ระบบจะตัดเลขข้อและเครื่องหมายหัวข้อให้
            </p>
            <button
              type="button"
              className="spin-wheel-bulk-review-button"
              onClick={buildBulkPreview}
              disabled={!bulkText.trim()}
            >
              <span>ตรวจและแยกรายการ</span>
            </button>

            {bulkMessage && (
              <p className="spin-wheel-bulk-message" role="status">{bulkMessage}</p>
            )}

            {bulkPreviewVisible && (
              <section className="spin-wheel-bulk-preview" aria-labelledby="spin-wheel-bulk-preview-title">
                <div className="spin-wheel-bulk-preview-heading">
                  <div>
                    <p className="spin-wheel-bulk-kicker">ตรวจให้ครบก่อนเข้าวง</p>
                    <h3 id="spin-wheel-bulk-preview-title">รายการที่แยกได้</h3>
                  </div>
                  <span>{bulkPreviewItems.length} รายการใหม่</span>
                </div>

                <fieldset className="spin-wheel-import-mode">
                  <legend>จัดการกับรายการเดิม</legend>
                  <label>
                    <input
                      type="radio"
                      name="spin-wheel-import-mode"
                      value="append"
                      checked={bulkMode === "append"}
                      onChange={() => setBulkMode("append")}
                    />
                    <span>เพิ่มต่อท้าย</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="spin-wheel-import-mode"
                      value="replace"
                      checked={bulkMode === "replace"}
                      onChange={() => setBulkMode("replace")}
                    />
                    <span>แทนที่ทั้งหมด</span>
                  </label>
                </fieldset>

                {bulkMode === "replace" && (
                  <p className="spin-wheel-import-warning">
                    รายการเดิมจะถูกแทนที่เมื่อกดยืนยันเท่านั้น
                  </p>
                )}
                {bulkExistingErrorCount > 0 && (
                  <p className="spin-wheel-import-error" role="alert">
                    แก้รายการเดิมที่ยังไม่ถูกต้องก่อนนำเข้าชุดใหม่
                  </p>
                )}

                <div className="spin-wheel-bulk-preview-list">
                  {bulkPreviewItems.map((entry, index) => {
                    const error = bulkPreviewErrors[index];
                    const count = getWheelEntryGraphemeCount(entry.value);
                    const inputId = "spin-wheel-bulk-entry-" + entry.id;

                    return (
                      <div className="spin-wheel-bulk-preview-row" key={entry.id}>
                        <span className="spin-wheel-bulk-preview-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="spin-wheel-bulk-preview-field">
                          <input
                            id={inputId}
                            type="text"
                            value={entry.value}
                            onChange={(event) => updateBulkEntry(entry.id, event.currentTarget.value)}
                            aria-label={"ภารกิจใหม่ " + (index + 1)}
                            aria-invalid={Boolean(error)}
                            aria-describedby={inputId + "-meta"}
                            autoComplete="off"
                            spellCheck={false}
                          />
                          <div className={"spin-wheel-bulk-preview-meta" + (error ? " has-error" : "")} id={inputId + "-meta"}>
                            <span>{error ?? "พร้อมนำเข้า"}</span>
                            <span>{count}/40</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="spin-wheel-bulk-remove-button"
                          onClick={() => removeBulkEntry(entry.id)}
                          aria-label={"ลบภารกิจใหม่ " + (index + 1)}
                        >
                          ลบ
                        </button>
                      </div>
                    );
                  })}
                  {bulkPreviewItems.length === 0 && (
                    <p className="spin-wheel-bulk-empty">ไม่มีรายการในชุดนี้แล้ว</p>
                  )}
                </div>

                {!bulkPreviewValidation.valid && bulkPreviewItems.length > 0 && bulkPreviewErrors.every((error) => error === null) && bulkExistingErrorCount === 0 && (
                  <p className="spin-wheel-import-error" role="status">
                    ต้องมีอย่างน้อย 2 ภารกิจที่ไม่ซ้ำกันและถูกต้อง
                  </p>
                )}

                <div className="spin-wheel-bulk-actions">
                  <button type="button" className="spin-wheel-bulk-cancel-button" onClick={cancelBulkPreview}>
                    กลับไปแก้ข้อความ
                  </button>
                  <button
                    type="button"
                    className="spin-wheel-bulk-confirm-button"
                    onClick={confirmBulkImport}
                    disabled={!bulkCanImport}
                  >
                    นำเข้า {bulkPreviewItems.length} รายการ
                  </button>
                </div>
              </section>
            )}
          </section>

          <div className="spin-wheel-list-heading">
            <span>ตัวเลือกของเรา</span>
            <span className="spin-wheel-entry-count">{entries.length} รายการ</span>
          </div>

          {entries.length === 0 && (
            <div className="spin-wheel-empty-state">
              <span className="spin-wheel-empty-mark" aria-hidden="true">1Z</span>
              <p>วงล้อยังว่างอยู่</p>
              <span>เพิ่มตัวเลือกแรกของวงนี้ได้เลย</span>
            </div>
          )}

          <div className="spin-wheel-entry-list">
            {entries.map((entry, index) => {
              const error = validation.errors[index];
              const count = getWheelEntryGraphemeCount(entry.value);
              const inputId = `spin-wheel-entry-${index + 1}`;

              return (
                <div className="spin-wheel-entry-row" key={entry.id}>
                  <label className="spin-wheel-entry-number" htmlFor={inputId}>
                    {String(index + 1).padStart(2, "0")}
                  </label>
                  <div className="spin-wheel-entry-field">
                    <input
                      id={inputId}
                      type="text"
                      value={entry.value}
                      onChange={(event) => updateEntry(entry.id, event.currentTarget.value)}
                      placeholder={`ตัวเลือกที่ ${index + 1}`}
                      aria-invalid={Boolean(error)}
                      aria-describedby={`${inputId}-meta`}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <div className={`spin-wheel-entry-meta${error ? " has-error" : ""}`} id={`${inputId}-meta`}>
                      <span>{error ?? "ใส่ได้ไม่เกิน 40 ตัวอักษร"}</span>
                      <span className="spin-wheel-character-count">{count}/40</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="spin-wheel-remove-button"
                    onClick={() => removeEntry(entry.id)}
                    aria-label={`ลบตัวเลือก ${index + 1}`}
                  >
                    ลบ
                  </button>
                </div>
              );
            })}
          </div>

          <button type="button" className="spin-wheel-add-button" onClick={addEntry}>
            <Icon name="plus" size={18} />
            <span>เพิ่มตัวเลือก</span>
          </button>

          {validation.hasTooFewEntries && entries.length > 0 && (
            <p className="spin-wheel-validation-note" role="status">เพิ่มตัวเลือกที่ไม่ซ้ำกันอย่างน้อย 2 ข้อเพื่อไปต่อ</p>
          )}

          {!storageAvailable && (
            <p className="spin-wheel-storage-note" role="status">
              เบราว์เซอร์นี้บันทึกรายการไว้ไม่ได้ แต่ยังเล่นต่อได้ในครั้งนี้
            </p>
          )}

          <button
            type="button"
            className="button button--primary spin-wheel-continue-button"
            onClick={openWheel}
            disabled={!validation.valid}
          >
            <span>ไปที่วงล้อ</span>
            <Icon name="arrow-up-right" size={18} />
          </button>
        </section>

        <footer className="spin-wheel-setup-footer">
          <span>ทุกช่องมีโอกาสเท่ากัน</span>
          <span>สูงสุด 40 ตัวอักษร / ข้อ</span>
        </footer>
      </main>
    );
  }

  return (
    <main className="spin-wheel-play-screen">
      <header className="game-topbar spin-wheel-topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="กลับหน้าแรก">
          <Icon name="arrow-left" size={20} />
          <span>หน้าแรก</span>
        </button>
        <span className="game-topbar-brand">1Z / SPIN WHEEL</span>
        <FeedbackControls />
      </header>

      <section className="spin-wheel-stage" aria-label="วงล้อสุ่มตัวเลือก">
        <div className="spin-wheel-object">
          <div className="spin-wheel-pointer" aria-hidden="true">
            <span />
          </div>

          <div className="spin-wheel-frame">
            <div
              ref={rotorRef}
              className={`spin-wheel-rotor${isSpinning ? " is-spinning" : ""}`}
              style={{
                transform: `rotate(${rotation}deg)`,
                "--spin-wheel-duration": `${SPIN_DURATION_MS}ms`,
              } as CSSProperties}
              onTransitionEnd={(event) => {
                if (event.currentTarget === event.target && event.propertyName === "transform") {
                  scheduleWinnerReveal();
                }
              }}
            >
              <div className="spin-wheel-disc" style={{ background: wheelGradient }} />
              <svg className="spin-wheel-graphics" viewBox="0 0 200 200" aria-hidden="true">
                <path className="spin-wheel-spokes" d={spokePath} />
                <path className="spin-wheel-solid-marks" d={markerPaths.solid} />
                <path className="spin-wheel-cross-marks" d={markerPaths.cross} />
                {winnerPath && <path className="spin-wheel-winner" d={winnerPath} />}
              </svg>
            </div>

            <button
              type="button"
              className={`spin-wheel-center-button${isSpinning ? " is-spinning" : ""}${winner ? " has-winner" : ""}`}
              onClick={startSpin}
              disabled={isWheelBusy}
              aria-label={
                isSpinning
                  ? "วงล้อกำลังหมุน"
                  : isResultPending
                    ? "วงล้อหยุดแล้ว กำลังรอเฉลย"
                    : winner
                      ? `ผลลัพธ์ ${winner} แตะเพื่อหมุนอีกครั้ง`
                      : "แตะตรงกลางเพื่อหมุนวงล้อ"
              }
            >
              <span className="spin-wheel-center-result" style={winner ? { fontSize: winnerTextSize } : undefined}>
                {isSpinning ? "กำลังหมุน" : isResultPending ? "กำลังเฉลย" : winner ?? "1Z"}
              </span>
              <span className="spin-wheel-center-action">
                {isSpinning ? "รอสักครู่" : isResultPending ? "อีกนิดเดียว" : winner ? "แตะเพื่อหมุนอีกครั้ง" : "แตะเพื่อหมุน"}
              </span>
            </button>
          </div>

          <span className="spin-wheel-ring-caption" aria-hidden="true">ONE WHEEL · ONE CHANCE</span>
        </div>
        <p className="visually-hidden" aria-live="polite" aria-atomic="true">{announcement}</p>
      </section>

      <footer className="spin-wheel-play-footer">
        {!storageAvailable && (
          <p className="spin-wheel-storage-note" role="status">
            รายการยังเล่นได้ แต่บันทึกไว้สำหรับครั้งหน้าไม่ได้
          </p>
        )}
        <button
          type="button"
          className="spin-wheel-edit-button"
          onClick={returnToSetup}
          disabled={isWheelBusy}
        >
          <Icon name="arrow-left" size={16} />
          <span>แก้ตัวเลือก</span>
        </button>
        <p>ผลลัพธ์เดิมมีสิทธิ์ออกซ้ำได้</p>
      </footer>
    </main>
  );
}
