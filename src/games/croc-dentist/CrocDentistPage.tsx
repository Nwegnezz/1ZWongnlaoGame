import { useCallback, useReducer, useRef } from "react";
import { Icon } from "../../components/Icon";
import { useGameFeedback } from "../../feedback/FeedbackProvider";
import {
  createCrocDentistGameState,
  createCrocRound,
  crocDentistReducer,
  getRemainingTeethCount,
  TOOTH_COUNT_OPTIONS,
  type ToothCount,
} from "./model";
import { pickSnapPenalty } from "./tasks";
import "./croc-dentist.css";

type CrocDentistPageProps = {
  onBack: () => void;
};

export function CrocDentistPage({ onBack }: CrocDentistPageProps) {
  const { unlockAudio, playCrocDentistSafeTooth, playCrocDentistJawSnap } = useGameFeedback();
  const [game, dispatch] = useReducer(crocDentistReducer, undefined, createCrocDentistGameState);
  const { round, penalty } = game;
  const trapResolutionStartedRef = useRef(false);

  const startRound = useCallback((toothCount: ToothCount) => {
    trapResolutionStartedRef.current = false;
    dispatch({ type: "start-round", round: createCrocRound(toothCount) });
  }, []);

  const handlePressTooth = useCallback(
    (toothIndex: number) => {
      if (round.stage !== "playing" || round.pressedIndices.includes(toothIndex)) {
        return;
      }

      const isTrap = round.trapIndex === toothIndex;
      if (isTrap && trapResolutionStartedRef.current) {
        return;
      }

      // Unlock from the same direct tooth gesture; Web Audio failure never blocks play.
      void unlockAudio();

      if (isTrap) {
        trapResolutionStartedRef.current = true;
        playCrocDentistJawSnap();
      } else {
        playCrocDentistSafeTooth();
      }

      dispatch({
        type: "press-tooth",
        toothIndex,
        penalty: isTrap ? pickSnapPenalty() : null,
      });
    },
    [
      round.pressedIndices,
      round.stage,
      round.trapIndex,
      unlockAudio,
      playCrocDentistJawSnap,
      playCrocDentistSafeTooth,
    ],
  );

  const isSnapped = round.stage === "snapped";
  const half = round.toothCount / 2;
  const upperIndices = Array.from({ length: half }, (_, i) => i);
  const lowerIndices = Array.from({ length: half }, (_, i) => i + half);
  const remaining = getRemainingTeethCount(round);

  return (
    <main className="game-screen croc-screen">
      <header className="game-topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="กลับหน้าแรก">
          <Icon name="arrow-left" size={18} />
          <span>หน้าแรก</span>
        </button>

        <span className="croc-counter" aria-live="polite">
          {isSnapped ? "งับแล้ว!" : `เหลือ ${remaining} ซี่`}
        </span>
      </header>

      <section className="croc-stage" aria-label="เกมฟันจระเข้">
        <div className="croc-heading">
          <p className="eyebrow">กดฟันวัดดวง</p>
          <h1>Croc Dentist</h1>
        </div>

        <fieldset className="croc-size-picker" aria-label="เลือกจำนวนซี่ฟัน">
          {TOOTH_COUNT_OPTIONS.map((count) => {
            const active = round.toothCount === count;
            return (
              <button
                key={count}
                type="button"
                className={`croc-size-chip${active ? " is-active" : ""}`}
                aria-pressed={active}
                onClick={() => startRound(count)}
              >
                {count} ซี่
              </button>
            );
          })}
        </fieldset>

        <div
          className={`croc-mouth-board${isSnapped ? " is-snapped" : ""}`}
          data-teeth-per-row={half}
        >
          <div className="croc-snout-upper" aria-hidden="true">
            <svg
              viewBox="0 0 320 72"
              className="croc-snout-svg"
              aria-hidden="true"
              focusable="false"
            >
              <path className="croc-body" d="M18 70C20 34 52 14 96 14h128c44 0 76 20 78 56Z" />
              <circle className="croc-eye-socket" cx="102" cy="30" r="14" />
              <circle className="croc-eye-white" cx="102" cy="30" r="9.5" />
              <circle className="croc-pupil" cx="104" cy="30" r="4.5" />
              <circle className="croc-eye-socket" cx="218" cy="30" r="14" />
              <circle className="croc-eye-white" cx="218" cy="30" r="9.5" />
              <circle className="croc-pupil" cx="216" cy="30" r="4.5" />
              <circle className="croc-nostril" cx="144" cy="48" r="4.2" />
              <circle className="croc-nostril" cx="176" cy="48" r="4.2" />
            </svg>
          </div>

          <div className="croc-cavity">
            <fieldset className="croc-teeth-row croc-teeth-row--upper" aria-label="ฟันแถวบน">
              {upperIndices.map((idx) => {
                const pressed = round.pressedIndices.includes(idx);
                const isTrap = round.snappedIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`croc-tooth croc-tooth--upper${pressed ? " is-pressed" : ""}${isTrap ? " is-trap" : ""}`}
                    disabled={pressed || isSnapped}
                    aria-label={`ซี่ที่ ${idx + 1}${pressed ? " กดแล้ว" : ""}`}
                    onClick={() => handlePressTooth(idx)}
                  >
                    <span className="croc-tooth-cap" aria-hidden="true" />
                  </button>
                );
              })}
            </fieldset>

            <div className="croc-tongue" aria-hidden="true">
              <span className="croc-tongue-line" />
            </div>

            <fieldset className="croc-teeth-row croc-teeth-row--lower" aria-label="ฟันแถวล่าง">
              {lowerIndices.map((idx) => {
                const pressed = round.pressedIndices.includes(idx);
                const isTrap = round.snappedIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`croc-tooth croc-tooth--lower${pressed ? " is-pressed" : ""}${isTrap ? " is-trap" : ""}`}
                    disabled={pressed || isSnapped}
                    aria-label={`ซี่ที่ ${idx + 1}${pressed ? " กดแล้ว" : ""}`}
                    onClick={() => handlePressTooth(idx)}
                  >
                    <span className="croc-tooth-cap" aria-hidden="true" />
                  </button>
                );
              })}
            </fieldset>
          </div>

          <div className="croc-jaw-lower" aria-hidden="true">
            <span className="croc-jaw-ridge" />
          </div>
        </div>

        <section
          className={`croc-result-card${isSnapped ? " is-snapped" : ""}`}
          aria-live="polite"
          aria-atomic="true"
        >
          {isSnapped && penalty ? (
            <>
              <p className="croc-result-badge">ซี่ที่ {(round.snappedIndex ?? 0) + 1} · กับดัก!</p>
              <p className="croc-result-title">{penalty.title}</p>
              <p className="croc-result-desc">{penalty.description}</p>
              <button
                type="button"
                className="button button--primary croc-replay-button"
                onClick={() => startRound(round.toothCount)}
              >
                เล่นรอบใหม่
              </button>
            </>
          ) : (
            <>
              <p className="croc-result-badge">ปาก {round.toothCount} ซี่ · มีกับดัก 1 ซี่</p>
              <p className="croc-result-title">กดฟันคนละ 1 ซี่แล้วส่งต่อ</p>
              <p className="croc-result-desc">กดแล้วซี่จะยุบลง ระวังอย่าไปโดนซี่ที่ทำให้ปากงับ!</p>
            </>
          )}
        </section>
      </section>

      <footer className="game-screen-footer">
        <span>1Z วงเหล้า · Croc Dentist</span>
        <span className="footer-mark">
          <Icon name="croc" size={16} />
        </span>
      </footer>
    </main>
  );
}
