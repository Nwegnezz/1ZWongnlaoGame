import { useEffect, useRef } from "react";
import { Icon } from "./Icon";
import { useGameFeedback } from "../feedback/FeedbackProvider";
import "./HomeSettingsDialog.css";

type HomeSettingsDialogProps = {
  onClose: () => void;
  restoreFocus: () => void;
  onOpenMusicPlayer: () => void;
};

const FOCUSABLE_ELEMENTS =
  'button:not([disabled]):not([tabindex="-1"]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function HomeSettingsDialog({ onClose, restoreFocus, onOpenMusicPlayer }: HomeSettingsDialogProps) {
  const { soundEnabled, hapticsEnabled, hapticsSupported, toggleSound, toggleHaptics } =
    useGameFeedback();
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENTS);
      if (!focusable?.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      restoreFocus();
    };
  }, [onClose, restoreFocus]);

  return (
    <div className="home-settings-backdrop">
      <button
        type="button"
        className="home-settings-scrim"
        aria-label="ปิดการตั้งค่า"
        tabIndex={-1}
        onClick={onClose}
      />
      <section
        ref={dialogRef}
        className="home-settings-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-settings-title"
        aria-describedby="home-settings-description"
        tabIndex={-1}
      >
        <header className="home-settings-header">
          <div>
            <p className="home-settings-eyebrow">1Z / SETTINGS</p>
            <h2 id="home-settings-title">ตั้งค่า</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="home-settings-close"
            aria-label="ปิดการตั้งค่า"
            onClick={onClose}
          >
            ปิด
          </button>
        </header>

        <p className="home-settings-description" id="home-settings-description">
          ปรับเสียงและแรงสั่นของเกมที่รองรับ
        </p>

        <div className="home-settings-options">
          <div className="home-settings-row">
            <div className="home-settings-row-heading">
              <span className="home-settings-icon" aria-hidden="true">
                <Icon name={soundEnabled ? "volume" : "volume-off"} size={21} />
              </span>
              <div className="home-settings-row-copy">
                <h3 id="home-settings-sound-title">เสียงเกม</h3>
                <p id="home-settings-sound-description">เปิดหรือปิดเสียงประกอบในเกมที่รองรับ</p>
              </div>
            </div>
            <button
              type="button"
              className={soundEnabled ? "home-settings-switch is-on" : "home-settings-switch"}
              role="switch"
              aria-checked={soundEnabled}
              aria-labelledby="home-settings-sound-title"
              aria-describedby="home-settings-sound-description"
              onClick={toggleSound}
            >
              <span className="home-settings-switch-track" aria-hidden="true">
                <span className="home-settings-switch-thumb" />
              </span>
              <span className="home-settings-switch-state">{soundEnabled ? "เปิด" : "ปิด"}</span>
            </button>
          </div>

          <div className="home-settings-row">
            <div className="home-settings-row-heading">
              <span className="home-settings-icon" aria-hidden="true">
                <Icon name="vibrate" size={21} />
              </span>
              <div className="home-settings-row-copy">
                <h3 id="home-settings-haptics-title">แรงสั่น</h3>
                <p id="home-settings-haptics-description">
                  {hapticsSupported
                    ? "แรงสั่นเมื่ออุปกรณ์และเบราว์เซอร์รองรับ"
                    : "เบราว์เซอร์นี้ไม่รองรับแรงสั่นผ่านเว็บ"}
                </p>
              </div>
            </div>
            {hapticsSupported ? (
              <button
                type="button"
                className={hapticsEnabled ? "home-settings-switch is-on" : "home-settings-switch"}
                role="switch"
                aria-checked={hapticsEnabled}
                aria-labelledby="home-settings-haptics-title"
                aria-describedby="home-settings-haptics-description"
                onClick={toggleHaptics}
              >
                <span className="home-settings-switch-track" aria-hidden="true">
                  <span className="home-settings-switch-thumb" />
                </span>
                <span className="home-settings-switch-state">{hapticsEnabled ? "เปิด" : "ปิด"}</span>
              </button>
            ) : (
              <span className="home-settings-status" role="status">
                ไม่รองรับบนอุปกรณ์นี้
              </span>
            )}
          </div>
        </div>

        <div className="home-settings-row">
          <div className="home-settings-row-heading">
            <span className="home-settings-icon" aria-hidden="true">
              <Icon name="music" size={21} />
            </span>
            <div className="home-settings-row-copy">
              <h3 id="home-settings-player-title">Music Player</h3>
              <p id="home-settings-player-description">เปิดเพลงจากคลังเพลงในอุปกรณ์นี้</p>
            </div>
          </div>
          <button
            type="button"
            className="home-settings-open-player"
            aria-labelledby="home-settings-player-title"
            onClick={onOpenMusicPlayer}
          >
            เปิด Player
          </button>
        </div>

        <p className="home-settings-footer">เปลี่ยนแล้วบันทึกอัตโนมัติ</p>
      </section>
    </div>
  );
}
