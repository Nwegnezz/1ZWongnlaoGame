import { Icon } from "./Icon";
import { useGameFeedback } from "../feedback/FeedbackProvider";
import "./FeedbackControls.css";

export function FeedbackControls() {
  const { soundEnabled, hapticsEnabled, hapticsSupported, toggleSound, toggleHaptics } =
    useGameFeedback();

  return (
    <fieldset className="feedback-controls">
      <legend className="visually-hidden">ตั้งค่าเสียงและแรงสั่น</legend>
      <button
        type="button"
        className="feedback-control-button"
        aria-label={soundEnabled ? "ปิดเสียงเกม" : "เปิดเสียงเกม"}
        aria-pressed={soundEnabled}
        title={soundEnabled ? "ปิดเสียงเกม" : "เปิดเสียงเกม"}
        onClick={toggleSound}
      >
        <Icon name={soundEnabled ? "volume" : "volume-off"} size={18} />
      </button>
      <button
        type="button"
        className="feedback-control-button"
        aria-label={
          hapticsSupported
            ? hapticsEnabled
              ? "ปิดแรงสั่น"
              : "เปิดแรงสั่น"
            : "แรงสั่นไม่รองรับบนอุปกรณ์นี้"
        }
        aria-pressed={hapticsEnabled}
        title={
          hapticsSupported
            ? hapticsEnabled
              ? "ปิดแรงสั่น"
              : "เปิดแรงสั่น"
            : "เบราว์เซอร์นี้ไม่รองรับแรงสั่น"
        }
        onClick={toggleHaptics}
        disabled={!hapticsSupported}
      >
        <Icon name="vibrate" size={18} />
      </button>
    </fieldset>
  );
}
