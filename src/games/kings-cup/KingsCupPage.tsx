import { useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { FeedbackControls } from "../../components/FeedbackControls";
import { Icon } from "../../components/Icon";
import { getCardRule } from "../../data/kingsCupRules";
import { useGameFeedback } from "../../feedback/FeedbackProvider";
import { useKingsCupGame } from "./useKingsCupGame";
import { PlayingCard } from "./PlayingCard";
import { getKingsCupRevealCue } from "./soundCues";
import "./kings-cup.css";

const KING_MARKERS = ["king-1", "king-2", "king-3", "king-4"] as const;

type KingsCupPageProps = {
  onBack: () => void;
};

export function KingsCupPage({ onBack }: KingsCupPageProps) {
  const { session, currentCard, activateCard, startNewGame, drawnCount, remainingCount } =
    useKingsCupGame();
  const { unlockAudio, playCardFlip, playFinalKing } = useGameFeedback();
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);

  const isFaceUp = session.stage !== "ready" && currentCard !== null;
  const isFinished = session.stage === "finished";
  const isFinalKing = currentCard?.rank === "K" && session.kingCount === 4;
  const currentRule = currentCard ? getCardRule(currentCard.rank, session.kingCount) : null;

  const activeRuleLabels = [
    session.activeRules.thumbMasterCardId ? "Thumb Master" : null,
    session.activeRules.buddyCardId ? "Buddy" : null,
    session.activeRules.houseRuleCardId ? "กฎวงจาก Q" : null,
  ].filter((label): label is string => Boolean(label));

  const handleCardActivate = () => {
    const cue = getKingsCupRevealCue(session);
    if (cue) {
      void unlockAudio();
      if (cue === "final-king") playFinalKing();
      else playCardFlip();
    }
    activateCard();
  };

  const confirmRestart = () => {
    startNewGame();
    setShowRestartConfirm(false);
  };

  return (
    <main className="game-screen game-screen--mustard kings-cup-screen">
      <header className="game-topbar kings-cup-topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="กลับหน้าแรก">
          <Icon name="arrow-left" size={20} />
          <span>หน้าแรก</span>
        </button>
        <span className="game-topbar-brand">1Z / KING'S CUP</span>
        <FeedbackControls />
      </header>

      <section className="kings-cup-progress" aria-label="ความคืบหน้าสำรับ">
        <div className="kings-cup-progress-copy">
          <span>
            เปิดแล้ว <strong>{drawnCount} / 52</strong>
          </span>
          <span className="kings-cup-remaining">เหลือ {remainingCount} ใบ</span>
        </div>
        <div
          className="kings-cup-progress-track"
          role="progressbar"
          aria-label="จำนวนไพ่ที่เปิดแล้ว"
          aria-valuemin={0}
          aria-valuemax={52}
          aria-valuenow={drawnCount}
        >
          <span style={{ width: `${(drawnCount / 52) * 100}%` }} />
        </div>
        <div
          className="kings-cup-king-counter"
          role="img"
          aria-label={`King ${session.kingCount} จาก 4 ใบ`}
        >
          <span aria-hidden="true">KING</span>
          {KING_MARKERS.map((marker, index) => (
            <Icon
              key={marker}
              name="crown"
              size={15}
              className={index < session.kingCount ? "is-collected" : ""}
            />
          ))}
        </div>
      </section>

      <section className="kings-cup-main" aria-label="พื้นที่เล่น King's Cup">
        <div className="kings-cup-card-column">
          <PlayingCard
            card={currentCard}
            isFaceUp={isFaceUp}
            isFinished={isFinished}
            onActivate={handleCardActivate}
          />
          <p className="kings-cup-card-hint" aria-live="polite">
            {isFinished
              ? "สำรับนี้จบแล้ว"
              : isFaceUp
                ? "แตะหรือปัดขึ้นบนไพ่เพื่อเก็บใบนี้และส่งต่อ"
                : "แตะไพ่หรือปัดขึ้นเพื่อหยิบใบแรก"}
          </p>
        </div>

        <div className="kings-cup-rule-column" aria-live="polite" aria-atomic="true">
          {currentRule ? (
            <>
              <p className="eyebrow kings-cup-rule-eyebrow">
                {currentCard?.rank === "K"
                  ? `KING ${session.kingCount} / 4`
                  : `CARD ${drawnCount} / 52`}
              </p>
              <h1 className="kings-cup-rule-title">{currentRule.title}</h1>
              <p className="kings-cup-rule-instruction">{currentRule.instruction}</p>
              {currentRule.detail && <p className="kings-cup-rule-detail">{currentRule.detail}</p>}
            </>
          ) : (
            <>
              <p className="eyebrow kings-cup-rule-eyebrow">PASS THE PHONE</p>
              <h1 className="kings-cup-rule-title">ส่งมือถือให้คนถัดไป</h1>
              <p className="kings-cup-rule-instruction">เมื่อพร้อมแล้ว แตะไพ่หรือปัดขึ้นบนไพ่เพื่อเปิดหน้าไพ่</p>
              <p className="kings-cup-rule-detail">ไม่มีปุ่มจั่วแยก — หยิบไพ่จากตัวไพ่โดยตรง</p>
            </>
          )}

          {activeRuleLabels.length > 0 && (
            <div className="kings-cup-active-rules">
              <span className="kings-cup-active-heading">กฎที่ยังทำงาน</span>
              {activeRuleLabels.map((label) => (
                <span className="kings-cup-active-rule" key={label}>
                  {label}
                </span>
              ))}
            </div>
          )}

          {isFinished && (
            <div className="kings-cup-finish-panel">
              <span className="kings-cup-finish-mark">
                <Icon name="crown" size={22} />
              </span>
              <h2>{isFinalKing ? "The Final King" : "จบสำรับแล้ว"}</h2>
              <p>
                {isFinalKing
                  ? "King ใบที่ 4 ปรากฏแล้ว ทำตามกติกาใบสุดท้าย จากนั้นเกมจบลง"
                  : "ไพ่ครบ 52 ใบแล้ว เริ่มเกมใหม่เพื่อสับสำรับอีกครั้ง"}
              </p>
              <button
                type="button"
                className="kings-cup-restart-button"
                onClick={() => setShowRestartConfirm(true)}
              >
                เริ่มเกมใหม่ <Icon name="arrow-up-right" size={17} />
              </button>
            </div>
          )}
        </div>
      </section>

      <footer className="game-screen-footer kings-cup-footer">
        <span>เล่นด้วยกัน · ดูจอให้น้อยลง</span>
        <span>{remainingCount} CARDS LEFT</span>
      </footer>

      {showRestartConfirm && (
        <ConfirmDialog
          title="เริ่มสำรับใหม่ไหม?"
          description="ไพ่ที่เปิดไปแล้วจะถูกล้าง และระบบจะสับไพ่ 52 ใบใหม่ทั้งหมด"
          confirmLabel="เริ่มเกมใหม่"
          cancelLabel="เล่นต่อ"
          onConfirm={confirmRestart}
          onCancel={() => setShowRestartConfirm(false)}
        />
      )}
    </main>
  );
}
