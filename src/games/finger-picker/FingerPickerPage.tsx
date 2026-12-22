import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Icon } from "../../components/Icon";
import { useGameFeedback } from "../../feedback/FeedbackProvider";
import { getFingerPickerTask } from "./tasks";
import {
  findNearestContactWithinRadius,
  getKeyboardMarkerPosition,
  normalizePointerPosition,
} from "./pointerInput";
import { useFingerPickerGame } from "./useFingerPickerGame";
import "./finger-picker.css";

type FingerPickerPageProps = {
  onBack: () => void;
};

const AUDIO_DIAGNOSTICS_ENABLED = import.meta.env.DEV && import.meta.env.MODE !== "test";

function logFingerPickerAudio(event: string, details: Record<string, unknown> = {}): void {
  if (AUDIO_DIAGNOSTICS_ENABLED) {
    console.info("[1Z Finger Picker Audio]", event, details);
  }
}

function warnFingerPickerAudio(
  event: string,
  details: Record<string, unknown> = {},
  error?: unknown,
): void {
  if (AUDIO_DIAGNOSTICS_ENABLED) {
    console.warn("[1Z Finger Picker Audio]", event, details, error);
  }
}

type TaskPanelProps = {
  task: string;
  className: string;
  panelId: string;
  panelRef?: (node: HTMLElement | null) => void;
};

function TaskPanel({ task, className, panelId, panelRef }: TaskPanelProps) {
  return (
    <section
      ref={panelRef}
      className={`finger-picker-task-panel ${className}`}
      aria-labelledby={panelId}
      aria-live="polite"
      aria-atomic="true"
    >
      <p className="finger-picker-task-kicker" id={panelId}>
        ภารกิจของรอบนี้
      </p>
      <p className="finger-picker-task-copy">{task}</p>
    </section>
  );
}

type ReplayButtonProps = {
  className: string;
  onClick: () => void;
};

function ReplayButton({ className, onClick }: ReplayButtonProps) {
  return (
    <button type="button" className={`finger-picker-replay-button ${className}`} onClick={onClick}>
      <span>เล่นอีกรอบ</span>
      <Icon name="rotate" size={19} />
    </button>
  );
}

function getStatusCopy(state: ReturnType<typeof useFingerPickerGame>["state"]): string {
  switch (state.stage) {
    case "collecting":
      return `รับนิ้วแล้ว ${state.contacts.length} จุด`;
    case "countdown":
      return "เลือกในอีก";
    case "result":
      return "มีคนถูกเลือกแล้ว";
    case "idle":
      return state.contacts.length > 0
        ? `รับแล้ว ${state.contacts.length} จุด`
        : "จิ้มพร้อมกัน แล้วกดค้างไว้";
  }
}

function getInstructionCopy(state: ReturnType<typeof useFingerPickerGame>["state"]): string {
  if (state.stage !== "idle") {
    return "";
  }

  return state.contacts.length > 0 ? "เพิ่มอีกอย่างน้อยหนึ่งจุด" : "คนละหนึ่งนิ้ว — ใครถูกเลือก เตรียมรับภารกิจ";
}

function getMarkerTone(id: string): number {
  let hash = 0;

  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }

  return hash % 4;
}

function supportsMultiTouch(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.PointerEvent !== "undefined" &&
    Number.isFinite(navigator.maxTouchPoints) &&
    navigator.maxTouchPoints >= 2
  );
}

function getTouchInputSupportMessage(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (typeof window.PointerEvent === "undefined") {
    return "เบราว์เซอร์นี้ไม่รองรับ Pointer Events ลองอัปเดตก่อนเล่น";
  }

  const maxTouchPoints = Number.isFinite(navigator.maxTouchPoints) ? navigator.maxTouchPoints : 0;
  const hasTouchInput =
    maxTouchPoints > 0 || (window.matchMedia?.("(pointer: coarse)").matches ?? false);

  if (hasTouchInput && maxTouchPoints < 2) {
    return "อุปกรณ์นี้ไม่รองรับการแตะพร้อมกันอย่างน้อย 2 นิ้ว";
  }

  return null;
}

export function FingerPickerPage({ onBack }: FingerPickerPageProps) {
  const {
    unlockAudio,
    playFingerPickerCountdownStart,
    playFingerPickerCountdownTick,
    playFingerPickerSelectionLock,
  } = useGameFeedback();
  const {
    state,
    countdownSeconds,
    notice,
    addContact,
    moveContact,
    removeContact,
    startNextRound,
  } = useFingerPickerGame();

  const surfaceRef = useRef<HTMLElement>(null);
  const audioUnlockRequestedRef = useRef(false);
  const lastCountdownCueRef = useRef<string | null>(null);
  const lastSelectionCueRef = useRef<string | null>(null);
  const pointerContactIdsRef = useRef(new Map<number, string>());
  const markerElementsRef = useRef(new Map<string, HTMLSpanElement>());
  const nextContactIdRef = useRef(0);
  const keyboardMarkerIndexRef = useRef(0);
  const mobileTaskPanelRef = useRef<HTMLElement | null>(null);
  const [taskPanelEdge, setTaskPanelEdge] = useState<"top" | "bottom">("top");

  const winner = state.winnerId
    ? (state.contacts.find((contact) => contact.id === state.winnerId) ?? null)
    : null;
  const task = state.taskIndex === null ? null : getFingerPickerTask(state.taskIndex);
  const statusCopy = getStatusCopy(state);
  const isResult = state.stage === "result";
  const inputSupportMessage = getTouchInputSupportMessage();

  const showAudioDiagnosticButton = import.meta.env.DEV && import.meta.env.MODE !== "test";

  const handleAudioDiagnostic = useCallback(() => {
    logFingerPickerAudio("diagnostic-button.pressed", { gesture: "click" });
    const unlockPromise = unlockAudio();
    playFingerPickerSelectionLock();

    void unlockPromise
      .then((unlocked) => {
        logFingerPickerAudio("diagnostic-button.unlock-result", { unlocked });
      })
      .catch((error: unknown) => {
        warnFingerPickerAudio("diagnostic-button.unlock-rejected", {}, error);
      });
  }, [playFingerPickerSelectionLock, unlockAudio]);

  const requestAudioUnlock = useCallback(
    (source: "touch" | "mouse" | "keyboard") => {
      if (audioUnlockRequestedRef.current) {
        return;
      }

      audioUnlockRequestedRef.current = true;
      logFingerPickerAudio("unlock-requested-from-gesture", { source });
      void unlockAudio()
        .then((unlocked) => {
          logFingerPickerAudio("unlock-result", { source, unlocked });
          if (!unlocked) {
            audioUnlockRequestedRef.current = false;
          }
        })
        .catch((error: unknown) => {
          audioUnlockRequestedRef.current = false;
          warnFingerPickerAudio("unlock-rejected", { source }, error);
        });
    },
    [unlockAudio],
  );

  useEffect(() => {
    if (state.stage !== "countdown" || state.countdownDeadline === null) {
      lastCountdownCueRef.current = null;
      return;
    }

    if (countdownSeconds < 1 || countdownSeconds > 3) {
      logFingerPickerAudio("countdown-cue-skipped", {
        countdownSeconds,
        reason: "outside-audible-count-range",
      });
      return;
    }

    const cueKey = `${state.countdownDeadline}:${countdownSeconds}`;
    if (lastCountdownCueRef.current === cueKey) {
      logFingerPickerAudio("countdown-cue-skipped", {
        countdownSeconds,
        reason: "duplicate-state-transition",
      });
      return;
    }

    lastCountdownCueRef.current = cueKey;
    logFingerPickerAudio("countdown-cue-triggered", {
      countdownSeconds,
      countdownDeadline: state.countdownDeadline,
    });
    if (countdownSeconds === 3) {
      logFingerPickerAudio("countdown-start-cue-triggered");
      playFingerPickerCountdownStart();
    }
    playFingerPickerCountdownTick(countdownSeconds as 3 | 2 | 1);
  }, [
    countdownSeconds,
    playFingerPickerCountdownStart,
    playFingerPickerCountdownTick,
    state.countdownDeadline,
    state.stage,
  ]);

  useEffect(() => {
    if (state.stage !== "result") {
      lastSelectionCueRef.current = null;
      return;
    }

    if (!state.winnerId) {
      logFingerPickerAudio("selection-lock-skipped", {
        reason: "result-without-winner-id",
        round: state.round,
      });
      lastSelectionCueRef.current = null;
      return;
    }

    const cueKey = `${state.round}:${state.winnerId}`;
    if (lastSelectionCueRef.current === cueKey) {
      logFingerPickerAudio("selection-lock-skipped", {
        reason: "duplicate-result-transition",
        round: state.round,
        winnerId: state.winnerId,
      });
      return;
    }

    lastSelectionCueRef.current = cueKey;
    logFingerPickerAudio("selection-lock-triggered", {
      round: state.round,
      winnerId: state.winnerId,
    });
    playFingerPickerSelectionLock();
  }, [playFingerPickerSelectionLock, state.round, state.stage, state.winnerId]);

  const registerMarkerElement = useCallback((id: string, node: HTMLSpanElement | null) => {
    if (node) {
      markerElementsRef.current.set(id, node);
    } else {
      markerElementsRef.current.delete(id);
    }
  }, []);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (isResult || typeof window.PointerEvent === "undefined") {
        return;
      }

      const surface = surfaceRef.current;
      if (!surface) {
        return;
      }

      if (event.pointerType === "touch") {
        if (!supportsMultiTouch() || pointerContactIdsRef.current.has(event.pointerId)) {
          return;
        }

        const rect = surface.getBoundingClientRect();
        const point = normalizePointerPosition(event.clientX, event.clientY, rect);
        if (!point) {
          return;
        }

        requestAudioUnlock("touch");
        const id = `touch-${event.pointerId}-${++nextContactIdRef.current}`;
        pointerContactIdsRef.current.set(event.pointerId, id);
        addContact({ id, ...point, source: "touch" });
        return;
      }

      if (event.pointerType !== "mouse" || event.button !== 0) {
        return;
      }

      const rect = surface.getBoundingClientRect();
      const clickPoint = normalizePointerPosition(event.clientX, event.clientY, rect, 0);
      if (!clickPoint) {
        return;
      }

      const nearestId = findNearestContactWithinRadius(
        state.contacts,
        clickPoint,
        { width: rect.width, height: rect.height },
        32,
      );

      if (nearestId) {
        removeContact(nearestId);
        return;
      }

      const markerPoint = normalizePointerPosition(event.clientX, event.clientY, rect);
      if (!markerPoint) {
        return;
      }

      requestAudioUnlock("mouse");
      const id = `mouse-${++nextContactIdRef.current}`;
      addContact({ id, ...markerPoint, source: "mouse" });
    },
    [addContact, isResult, removeContact, requestAudioUnlock, state.contacts],
  );

  const handleNextRound = useCallback(() => {
    pointerContactIdsRef.current.clear();
    keyboardMarkerIndexRef.current = 0;
    markerElementsRef.current.clear();
    nextContactIdRef.current += 1;
    startNextRound();
  }, [startNextRound]);

  const addKeyboardMarker = useCallback(() => {
    const surface = surfaceRef.current;
    if (!surface) {
      return;
    }

    const bounds = surface.getBoundingClientRect();
    const point = getKeyboardMarkerPosition(keyboardMarkerIndexRef.current++, {
      width: bounds.width,
      height: bounds.height,
    });
    requestAudioUnlock("keyboard");
    const id = `keyboard-${++nextContactIdRef.current}`;
    addContact({ id, ...point, source: "keyboard" });
  }, [addContact, requestAudioUnlock]);

  useLayoutEffect(() => {
    if (!isResult || !winner) {
      return;
    }

    setTaskPanelEdge(winner.y >= 0.5 ? "top" : "bottom");
  }, [isResult, winner]);

  useLayoutEffect(() => {
    if (!isResult || !winner) {
      return;
    }

    const surface = surfaceRef.current;
    const marker = markerElementsRef.current.get(winner.id);
    const panel = mobileTaskPanelRef.current;

    if (!surface || !marker || !panel) {
      return;
    }

    const surfaceRect = surface.getBoundingClientRect();
    const markerRect = marker.getBoundingClientRect();
    const markerLabel = marker.querySelector(".finger-picker-marker-label");
    const markerLabelRect = markerLabel?.getBoundingClientRect();
    const visualMarkerBounds = {
      left: Math.min(markerRect.left, markerLabelRect?.left ?? markerRect.left),
      top: Math.min(markerRect.top, markerLabelRect?.top ?? markerRect.top),
      right: Math.max(markerRect.right, markerLabelRect?.right ?? markerRect.right),
      bottom: Math.max(markerRect.bottom, markerLabelRect?.bottom ?? markerRect.bottom),
    };
    const panelRect = panel.getBoundingClientRect();
    if (panelRect.width <= 0 || panelRect.height <= 0) {
      return;
    }

    const edgeInset = 16;
    const minimumGap = 16;
    const topPanelBottom = surfaceRect.top + edgeInset + panelRect.height;
    const bottomPanelTop = surfaceRect.bottom - edgeInset - panelRect.height;
    const spaceAbovePanel = visualMarkerBounds.top - topPanelBottom;
    const spaceBelowPanel = bottomPanelTop - visualMarkerBounds.bottom;
    const fitsAboveMarker = spaceAbovePanel >= minimumGap;
    const fitsBelowMarker = spaceBelowPanel >= minimumGap;

    let nextEdge = taskPanelEdge;
    if (taskPanelEdge === "top" && !fitsAboveMarker && fitsBelowMarker) {
      nextEdge = "bottom";
    } else if (taskPanelEdge === "bottom" && !fitsBelowMarker && fitsAboveMarker) {
      nextEdge = "top";
    } else if (!fitsAboveMarker && !fitsBelowMarker) {
      nextEdge = spaceAbovePanel >= spaceBelowPanel ? "top" : "bottom";
    }

    if (nextEdge !== taskPanelEdge) {
      setTaskPanelEdge(nextEdge);
    }
  }, [isResult, taskPanelEdge, winner]);

  useEffect(() => {
    const updateTouchContact = (event: PointerEvent) => {
      const id = pointerContactIdsRef.current.get(event.pointerId);
      const surface = surfaceRef.current;
      if (!id || !surface) {
        return;
      }

      const rect = surface.getBoundingClientRect();
      const point = normalizePointerPosition(event.clientX, event.clientY, rect);
      if (point) {
        moveContact(id, point);
      }
    };

    const releaseTouchContact = (event: PointerEvent) => {
      const id = pointerContactIdsRef.current.get(event.pointerId);
      if (!id) {
        return;
      }

      pointerContactIdsRef.current.delete(event.pointerId);
      removeContact(id);
    };

    const clearPointerMapWhenHidden = () => {
      if (document.visibilityState === "hidden") {
        pointerContactIdsRef.current.clear();
        markerElementsRef.current.clear();
      }
    };

    window.addEventListener("pointermove", updateTouchContact);
    window.addEventListener("pointerup", releaseTouchContact);
    window.addEventListener("pointercancel", releaseTouchContact);
    window.addEventListener("lostpointercapture", releaseTouchContact);
    document.addEventListener("visibilitychange", clearPointerMapWhenHidden);

    return () => {
      window.removeEventListener("pointermove", updateTouchContact);
      window.removeEventListener("pointerup", releaseTouchContact);
      window.removeEventListener("pointercancel", releaseTouchContact);
      window.removeEventListener("lostpointercapture", releaseTouchContact);
      document.removeEventListener("visibilitychange", clearPointerMapWhenHidden);
      pointerContactIdsRef.current.clear();
      markerElementsRef.current.clear();
    };
  }, [moveContact, removeContact]);

  return (
    <main
      className="game-screen game-screen--mustard finger-picker-screen"
      aria-labelledby="finger-picker-page-title"
    >
      <header className="game-topbar finger-picker-topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="กลับหน้าแรก">
          <Icon name="arrow-left" size={20} />
          <span>หน้าแรก</span>
        </button>
        <span className="game-topbar-brand">
          <Icon name="finger-picker" size={18} />
          <span>1Z / FINGER PICKER</span>
        </span>
        {showAudioDiagnosticButton && (
          <button
            type="button"
            className="finger-picker-audio-diagnostic-button"
            onClick={handleAudioDiagnostic}
          >
            ทดสอบเสียง
          </button>
        )}
      </header>
      <h1 className="finger-picker-sr-only" id="finger-picker-page-title">
        Finger Picker
      </h1>

      <div className="finger-picker-content">
        <section className="finger-picker-main" aria-label="พื้นที่วางนิ้ว">
          <div className="finger-picker-mobile-status">
            <p className="finger-picker-status-copy" aria-live="polite" aria-atomic="true">
              {statusCopy}
            </p>
            {state.stage === "countdown" && (
              <>
                <span className="finger-picker-countdown" aria-hidden="true">
                  {countdownSeconds}
                </span>
                <span className="finger-picker-sr-only" aria-live="polite" aria-atomic="true">
                  {countdownSeconds}
                </span>
              </>
            )}
            {state.stage === "collecting" && (
              <span
                key={state.quietDeadline ?? "quiet"}
                className="finger-picker-quiet-track"
                aria-hidden="true"
              >
                <span />
              </span>
            )}
          </div>

          {inputSupportMessage ? (
            <p className="finger-picker-input-support" role="status">
              {inputSupportMessage}
            </p>
          ) : state.stage === "idle" ? (
            <div className="finger-picker-mobile-instruction">
              <span>{getInstructionCopy(state)}</span>
            </div>
          ) : null}

          {notice && (
            <p className="finger-picker-mobile-notice" role="status">
              {notice}
            </p>
          )}

          <div className="finger-picker-surface-wrap">
            <section
              ref={surfaceRef}
              className="finger-picker-surface"
              onPointerDown={handlePointerDown}
              aria-label="พื้นที่เล่น Finger Picker"
            >
              <div className="finger-picker-surface-registration" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>

              {state.contacts.map((contact) => {
                const selected = contact.id === state.winnerId;
                const dimmed = isResult && !selected;
                const tone = getMarkerTone(contact.id);

                return (
                  <span
                    key={contact.id}
                    ref={(node) => registerMarkerElement(contact.id, node)}
                    className={[
                      "finger-picker-marker",
                      `finger-picker-marker--tone-${tone}`,
                      selected
                        ? contact.y < 0.5 || contact.y >= 0.85
                          ? "is-selected is-selected--label-top"
                          : "is-selected"
                        : "",
                      dimmed ? "is-dimmed" : "",
                      `is-source-${contact.source}`,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    style={{
                      left: `${contact.x * 100}%`,
                      top: `${contact.y * 100}%`,
                    }}
                    aria-hidden="true"
                  >
                    <span className="finger-picker-marker-ring">
                      <svg viewBox="0 0 48 48" focusable="false" aria-hidden="true">
                        <circle cx="24" cy="24" r="17" />
                        <path d="M24 1v6M24 41v6M1 24h6M41 24h6" />
                      </svg>
                      <span className="finger-picker-marker-center" />
                    </span>
                    {selected && <span className="finger-picker-marker-label">ถูกเลือก</span>}
                  </span>
                );
              })}

              {isResult && task && (
                <TaskPanel
                  panelRef={(node) => {
                    mobileTaskPanelRef.current = node;
                  }}
                  panelId="finger-picker-mobile-task-title"
                  className={[
                    "finger-picker-task-panel--mobile",
                    `finger-picker-task-panel--${taskPanelEdge}`,
                  ].join(" ")}
                  task={task}
                />
              )}
            </section>
          </div>
          {isResult && task && (
            <ReplayButton className="finger-picker-mobile-replay" onClick={handleNextRound} />
          )}
        </section>

        <aside className="finger-picker-side-rail" aria-label="สถานะและเครื่องมือ">
          <section className="finger-picker-side-status">
            <p className="eyebrow">เลือกคนด้วยปลายนิ้ว</p>
            <p className="finger-picker-status-copy" aria-live="polite" aria-atomic="true">
              {statusCopy}
            </p>
            {state.stage === "countdown" && (
              <>
                <span className="finger-picker-countdown" aria-hidden="true">
                  {countdownSeconds}
                </span>
                <span className="finger-picker-sr-only" aria-live="polite" aria-atomic="true">
                  {countdownSeconds}
                </span>
              </>
            )}
            {state.stage === "collecting" && (
              <span
                key={state.quietDeadline ?? "quiet"}
                className="finger-picker-quiet-track"
                aria-hidden="true"
              >
                <span />
              </span>
            )}
            {inputSupportMessage ? (
              <p className="finger-picker-input-support" role="status">
                {inputSupportMessage}
              </p>
            ) : state.stage === "idle" ? (
              <p className="finger-picker-side-instruction">
                <span>{getInstructionCopy(state)}</span>
              </p>
            ) : null}
            {notice && (
              <p className="finger-picker-notice" role="status">
                {notice}
              </p>
            )}
          </section>

          {isResult && task ? (
            <>
              <TaskPanel
                panelId="finger-picker-desktop-task-title"
                className="finger-picker-task-panel--desktop"
                task={task}
              />
              <ReplayButton className="finger-picker-desktop-replay" onClick={handleNextRound} />
            </>
          ) : (
            <section
              className="finger-picker-keyboard-controls"
              aria-labelledby="finger-picker-keyboard-title"
            >
              <p className="finger-picker-rail-kicker" id="finger-picker-keyboard-title">
                ควบคุมด้วยคีย์บอร์ด
              </p>
              <button
                type="button"
                className="finger-picker-add-marker-button"
                onClick={addKeyboardMarker}
                disabled={isResult}
              >
                <Icon name="plus" size={18} />
                <span>เพิ่ม Marker</span>
              </button>
              <p className="finger-picker-mouse-hint">คลิกพื้นที่ว่างเพื่อเพิ่มจุด · คลิกใกล้จุดเพื่อลบ</p>
              {state.contacts.length > 0 && (
                <ul className="finger-picker-marker-list" aria-label="รายการ Marker ที่กำลังใช้งาน">
                  {state.contacts.map((contact, index) => (
                    <li key={contact.id}>
                      <span>Marker {index + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeContact(contact.id)}
                        aria-label={`ลบ Marker ${index + 1}`}
                        disabled={isResult}
                      >
                        ลบ
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
