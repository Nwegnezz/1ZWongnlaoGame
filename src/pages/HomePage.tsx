import { useCallback, useRef, useState } from "react";
import { games, type GameDefinition, type GameId } from "../data/games";
import { Icon } from "../components/Icon";
import { GameCoverArtwork } from "../components/GameCoverArtwork";
import { HeroGameCarousel } from "../components/HeroGameCarousel";
import { HomeSettingsDialog } from "../components/HomeSettingsDialog";
import { useGameFeedback } from "../feedback/FeedbackProvider";

type HomePageProps = { onOpenGame: (gameId: GameId) => void; onOpenMusicPlayer: () => void };

const AUDIO_DIAGNOSTICS_ENABLED = import.meta.env.DEV && import.meta.env.MODE !== "test";

function logFingerPickerHomeAudio(event: string, details: Record<string, unknown> = {}): void {
  if (AUDIO_DIAGNOSTICS_ENABLED) {
    console.info("[1Z Finger Picker Audio]", event, details);
  }
}

export function HomePage({ onOpenGame, onOpenMusicPlayer }: HomePageProps) {
  const { unlockAudio } = useGameFeedback();
  const [activeHeroGame, setActiveHeroGame] = useState<GameDefinition>(games[0]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsButtonRef = useRef<HTMLButtonElement>(null);
  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const restoreSettingsFocus = useCallback(() => settingsButtonRef.current?.focus(), []);
  const handleOpenGame = useCallback(
    (gameId: GameId) => {
      if (gameId === "finger-picker") {
        logFingerPickerHomeAudio("home-launch-unlock-requested", {
          gameId,
          gesture: "click",
        });
        void unlockAudio()
          .then((unlocked) => {
            logFingerPickerHomeAudio("home-launch-unlock-result", { gameId, unlocked });
          })
          .catch((error: unknown) => {
            logFingerPickerHomeAudio("home-launch-unlock-rejected", {
              gameId,
              message: error instanceof Error ? error.message : String(error),
            });
          });
      }

      onOpenGame(gameId);
    },
    [onOpenGame, unlockAudio],
  );

  return (
    <main className="home-screen">
      <header className="home-topbar">
        <a className="brand-lockup" href="/" aria-label="1Z วงเหล้า หน้าแรก">
          <span className="brand-mark">1Z</span>
          <span className="brand-name">วงเหล้า</span>
        </a>
        <div className="home-topbar-actions">
          <span className="topbar-note">ONE PHONE · THE WHOLE CIRCLE</span>
          <button
            type="button"
            ref={settingsButtonRef}
            className="home-settings-button"
            aria-label="เปิดการตั้งค่า"
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
            title="การตั้งค่า"
            onClick={openSettings}
          >
            <Icon name="settings" size={20} />
          </button>
        </div>
      </header>

      <section className="hero-section" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow" aria-live="off">
            {activeHeroGame.eyebrow}
          </p>
          <h1 id="home-title">
            พร้อมยัง
            <br />
            <span>วงนี้ใครจะซวย?</span>
          </h1>
          <p className="hero-description" aria-live="off">
            {activeHeroGame.description}
          </p>
          <a className="button button--primary hero-cta" href="#games">
            <span>เลือกเกมเลย</span>
            <Icon name="arrow-down-right" size={18} />
          </a>
        </div>
        <HeroGameCarousel onOpenGame={handleOpenGame} onActiveGameChange={setActiveHeroGame} />
      </section>

      <section className="games-section" id="games" aria-labelledby="games-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">เลือกความวุ่นวาย</p>
            <h2 id="games-title">คืนนี้เล่นอะไรดี?</h2>
          </div>
          <span className="game-count">0{games.length} GAMES</span>
        </div>
        <div className="game-grid">
          {games.map((game, index) => (
            <button
              type="button"
              className={"game-card game-card--" + (game.cardSurface ?? game.accent)}
              key={game.id}
              onClick={() => handleOpenGame(game.id)}
              aria-label={"เปิดเกม " + game.title}
            >
              <span className="game-card-index">0{index + 1} / GAME</span>
              <GameCoverArtwork kind={game.cover} />
              <span className="game-card-copy">
                <span className="game-card-eyebrow">{game.eyebrow}</span>
                <span className="game-card-title">{game.title}</span>
                <span className="game-card-description">{game.description}</span>
              </span>
              <span className="game-card-action">
                เปิดเกม <Icon name="arrow-up-right" size={16} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <span>1Z วงเหล้า</span>
        <span>เล่นด้วยกัน · ดูจอให้น้อยลง</span>
      </footer>

      {settingsOpen && (
        <HomeSettingsDialog onClose={closeSettings} restoreFocus={restoreSettingsFocus} onOpenMusicPlayer={onOpenMusicPlayer} />
      )}
    </main>
  );
}
