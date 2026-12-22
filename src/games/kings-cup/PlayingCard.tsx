import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Icon } from "../../components/Icon";
import type { PlayingCard as PlayingCardData } from "./deck";
import { CardSuitIcon } from "./CardSuitIcon";
import { useGameFeedback } from "../../feedback/FeedbackProvider";
import { playKingsCupCardDraw, prepareKingsCupCardDraw, stopKingsCupCardDraw } from "./cardDrawAudio";

type PlayingCardProps = {
  card: PlayingCardData | null;
  isFaceUp: boolean;
  isFinished: boolean;
  onActivate: () => void;
};

export function PlayingCard({ card, isFaceUp, isFinished, onActivate }: PlayingCardProps) {
  const pointerStart = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const swipeTriggered = useRef(false);
  const { soundEnabled } = useGameFeedback();

  useEffect(() => {
    if (soundEnabled) prepareKingsCupCardDraw();
    else stopKingsCupCardDraw();
    return () => stopKingsCupCardDraw();
  }, [soundEnabled]);

  const activate = () => {
    if (!isFaceUp && soundEnabled) playKingsCupCardDraw();
    onActivate();
  };

  const accessibleLabel = isFinished
    ? "ไพ่ใบสุดท้าย เกมจบแล้ว"
    : isFaceUp
      ? "ไพ่ที่เปิดแล้ว แตะหรือปัดขึ้นเพื่อเก็บและส่งต่อ"
      : "ไพ่คว่ำ แตะหรือปัดขึ้นเพื่อเปิดหน้าไพ่";

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (isFinished || event.button > 0) return;
    swipeTriggered.current = false;
    pointerStart.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is optional; click and tap remain available.
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || start.pointerId !== event.pointerId || isFinished) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (deltaY <= -36 && Math.abs(deltaX) < Math.abs(deltaY)) {
      event.preventDefault();
      swipeTriggered.current = true;
      activate();
    }
  };

  const handleClick = () => {
    if (swipeTriggered.current) {
      swipeTriggered.current = false;
      return;
    }
    if (!isFinished) activate();
  };

  const rank = card?.rank ?? null;
  const suit = card?.suit ?? null;
  const redSuit = suit === "hearts" || suit === "diamonds";

  return (
    <div className="playing-card-stack">
      <button
        type="button"
        className={`playing-card ${isFaceUp ? "is-flipped" : ""} ${isFinished ? "is-finished" : ""}`}
        aria-label={accessibleLabel}
        aria-pressed={isFaceUp}
        disabled={isFinished}
        data-testid="playing-card"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStart.current = null;
          swipeTriggered.current = false;
        }}
        onClick={handleClick}
        onDragStart={(event) => event.preventDefault()}
        draggable={false}
      >
        <span className="playing-card-inner">
          <span className="playing-card-face playing-card-face--back" aria-hidden="true">
            <svg className="card-back-ornament" viewBox="0 0 180 260" fill="none">
              <title>ลวดลายด้านหลังไพ่ 1Z</title>
              <rect x="7" y="7" width="166" height="246" rx="9" stroke="currentColor" strokeWidth="1.4" />
              <rect x="15" y="15" width="150" height="230" rx="5" stroke="currentColor" strokeWidth=".7" opacity=".65" />
              <path d="M90 24 111 45 90 66 69 45 90 24ZM90 194 111 215 90 236 69 215 90 194Z" stroke="currentColor" strokeWidth="1.3" />
              <path d="M28 130 48 110 68 130 48 150 28 130ZM112 130 132 110 152 130 132 150 112 130Z" stroke="currentColor" strokeWidth="1.3" />
              <path d="M48 45 90 87 132 45M48 215 90 173 132 215M28 88 69 130 28 172M152 88 111 130 152 172" stroke="currentColor" strokeWidth=".8" opacity=".7" />
              <circle cx="90" cy="130" r="37" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="90" cy="130" r="31" stroke="currentColor" strokeWidth=".8" opacity=".75" />
              <path d="M90 101 119 130 90 159 61 130 90 101Z" stroke="currentColor" strokeWidth=".8" />
              <path d="M90 111v38M71 130h38" stroke="currentColor" strokeWidth=".8" opacity=".75" />
              <circle cx="28" cy="28" r="2" fill="currentColor" />
              <circle cx="152" cy="28" r="2" fill="currentColor" />
              <circle cx="28" cy="232" r="2" fill="currentColor" />
              <circle cx="152" cy="232" r="2" fill="currentColor" />
            </svg>
            <span className="card-back-medallion">1Z</span>
            <span className="card-back-caption">KING'S CUP</span>
            <span className="card-back-prompt">แตะหรือปัดขึ้น</span>
          </span>

          <span className={`playing-card-face playing-card-face--front ${redSuit ? "is-red" : ""}`}>
            {rank && suit ? (
              <>
                <span className="card-corner card-corner--top">
                  <strong>{rank}</strong>
                  <CardSuitIcon suit={suit} size={16} />
                </span>
                <span className="card-center-mark">
                  {rank === "A" ? <span className="card-ace-label">A</span> : <span className="card-rank-main">{rank}</span>}
                  <CardSuitIcon suit={suit} size={58} />
                </span>
                <span className="card-corner card-corner--bottom">
                  <strong>{rank}</strong>
                  <CardSuitIcon suit={suit} size={16} />
                </span>
                <span className="card-print-index">1Z · 52</span>
              </>
            ) : (
              <span className="card-front-placeholder">
                <Icon name="crown" size={42} />
                <strong>1Z</strong>
              </span>
            )}
          </span>
        </span>
      </button>
    </div>
  );
}
