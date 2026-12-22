import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { useGameFeedback } from "../../feedback/FeedbackProvider";
import { DiceCube } from "./DiceCube";
import { classifyRoll, rollThreeDice, type DiceRoll, type RollClassification } from "./model";
import { getRuleForRoll } from "./rules";
import { useShakeToRoll } from "./useShakeToRoll";
import "./drinking-dice.css";

type DrinkingDicePageProps = {
  onBack: () => void;
};

const INITIAL_DICE: DiceRoll = [1, 4, 6];
const DIE_SLOT_KEYS = ["die-slot-1", "die-slot-2", "die-slot-3"] as const;
const ROLL_SETTLE_MS = 5000;
const REDUCED_MOTION_SETTLE_MS = 180;

export function DrinkingDicePage({ onBack }: DrinkingDicePageProps) {
  const { unlockAudio, playDrinkingDiceRattle, playDrinkingDiceSettle, playDrinkingDiceTriple } =
    useGameFeedback();
  const [dice, setDice] = useState<DiceRoll>(INITIAL_DICE);
  const [rollCount, setRollCount] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [result, setResult] = useState<RollClassification | null>(null);
  const timerRef = useRef<number | null>(null);
  const isRollingRef = useRef(false);

  const triggerRoll = useCallback(() => {
    if (isRollingRef.current) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Request browser audio activation from the same explicit action that starts the roll.
    // Audio failure is enhancement-only and never blocks the existing game state transition.
    void unlockAudio();
    playDrinkingDiceRattle(prefersReducedMotion);

    const nextDice = rollThreeDice();
    const nextResult = classifyRoll(nextDice);

    isRollingRef.current = true;
    setIsRolling(true);
    setDice(nextDice);
    setRollCount((count) => count + 1);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(
      () => {
        isRollingRef.current = false;
        setIsRolling(false);
        setResult(nextResult);
        playDrinkingDiceSettle();
        timerRef.current = null;
      },
      prefersReducedMotion ? REDUCED_MOTION_SETTLE_MS : ROLL_SETTLE_MS,
    );
  }, [playDrinkingDiceRattle, playDrinkingDiceSettle, unlockAudio]);

  useEffect(() => {
    if (!isRolling && result?.category === "triple") {
      playDrinkingDiceTriple();
    }
  }, [isRolling, playDrinkingDiceTriple, result]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const { shakeStatus, enableShake, disableShake } = useShakeToRoll({
    onShake: triggerRoll,
    enabled: !isRolling,
  });

  const activeRule = result ? getRuleForRoll(result) : null;

  const handleShakeToggle = () => {
    if (shakeStatus === "granted") {
      disableShake();
      return;
    }
    // Unlock silently from the explicit mode-toggle gesture so later motion events
    // can trigger sound without depending on a non-gesture DeviceMotion callback.
    void unlockAudio();
    void enableShake();
  };

  return (
    <main className="game-screen drinking-dice-screen">
      <header className="game-topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="กลับหน้าแรก">
          <Icon name="arrow-left" size={18} />
          <span>หน้าแรก</span>
        </button>

        {shakeStatus !== "unsupported" && (
          <button
            type="button"
            className={`shake-toggle${shakeStatus === "granted" ? " is-active" : ""}`}
            onClick={handleShakeToggle}
            aria-pressed={shakeStatus === "granted"}
          >
            <Icon name="dice" size={16} />
            <span>
              {shakeStatus === "granted"
                ? "เขย่าทอยเปิดอยู่"
                : shakeStatus === "denied"
                  ? "ไม่ได้รับสิทธิ์เขย่า"
                  : "เปิดโหมดเขย่า"}
            </span>
          </button>
        )}
      </header>

      <section className="dice-stage" aria-label="โต๊ะทอยลูกเต๋า 3 ลูก">
        <div className="dice-stage-header">
          <p className="eyebrow">ทอยเต๋า 3D สายเมา</p>
          <h1>Drinking Dice</h1>
        </div>

        <button
          type="button"
          className={`dice-tray${isRolling ? " is-rolling" : ""}`}
          onClick={triggerRoll}
          disabled={isRolling}
          aria-label={
            isRolling ? "กำลังทอยลูกเต๋า" : result ? "แตะเพื่อทอยลูกเต๋าอีกครั้ง" : "แตะเพื่อทอยลูกเต๋า 3 ลูก"
          }
        >
          <span className="dice-tray-rim" aria-hidden="true">
            <span className="dice-tray-mark dice-tray-mark--tl" />
            <span className="dice-tray-mark dice-tray-mark--tr" />
            <span className="dice-tray-mark dice-tray-mark--bl" />
            <span className="dice-tray-mark dice-tray-mark--br" />
          </span>

          <div className="dice-row" aria-hidden="true">
            {dice.map((value, index) => (
              <DiceCube
                key={DIE_SLOT_KEYS[index]}
                value={value}
                rollCount={rollCount}
                isRolling={isRolling}
                index={index}
                rollDurationMs={ROLL_SETTLE_MS}
                highlighted={!isRolling && result?.category === "triple"}
              />
            ))}
          </div>

          <span className="dice-tray-hint">
            {isRolling
              ? "กำลังทอย... ลุ้นเลย!"
              : shakeStatus === "granted"
                ? "เขย่ามือถือ หรือแตะที่ถาดเพื่อทอย"
                : "แตะที่ถาดเพื่อทอยลูกเต๋า"}
          </span>
        </button>

        <section
          className={`dice-result-card${activeRule ? ` dice-result-card--${activeRule.tone}` : ""}`}
          aria-live="polite"
          aria-atomic="true"
        >
          {isRolling ? (
            <>
              <p className="dice-result-badge">ไฮโลกำลังหมุน</p>
              <p className="dice-result-title">รอลุ้นลูกสุดท้าย…</p>
              <p className="dice-result-desc">จะตอง จะ 11 ไฮโล หรือใครจะโดนจับตาดู!</p>
            </>
          ) : result && activeRule ? (
            <>
              <div className="dice-result-meta">
                <span className="dice-result-badge">{activeRule.badge}</span>
                <span className="dice-result-sum">
                  {result.dice[0]} · {result.dice[1]} · {result.dice[2]} = {result.total} (
                  {result.hiLoLabel})
                </span>
              </div>
              <p className="dice-result-title">{activeRule.title}</p>
              <p className="dice-result-desc">{activeRule.description}</p>
            </>
          ) : (
            <>
              <p className="dice-result-badge">พร้อมทอย</p>
              <p className="dice-result-title">แตะถาดเริ่มเกมได้เลย</p>
              <p className="dice-result-desc">ตอง · 11 ไฮโล · คู่ · สูง/ต่ำ ครบจบในถาดเดียว</p>
            </>
          )}
        </section>
      </section>

      <footer className="game-screen-footer">
        <span>1Z วงเหล้า · Drinking Dice</span>
        <span className="footer-mark">
          <Icon name="dice" size={16} />
        </span>
      </footer>
    </main>
  );
}
