import { useState } from "react";
import { games, type GameDefinition, type GameId } from "../data/games";
import { Icon } from "../components/Icon";
import { GameCoverArtwork } from "../components/GameCoverArtwork";
import { HeroGameCarousel } from "../components/HeroGameCarousel";

type HomePageProps = { onOpenGame: (gameId: GameId) => void };

export function HomePage({ onOpenGame }: HomePageProps) {
  const [activeHeroGame, setActiveHeroGame] = useState<GameDefinition>(games[0]);

  return (
    <main className="home-screen">
      <header className="home-topbar">
        <a className="brand-lockup" href="/" aria-label="1Z วงเหล้า หน้าแรก">
          <span className="brand-mark">1Z</span>
          <span className="brand-name">วงเหล้า</span>
        </a>
        <span className="topbar-note">ONE PHONE · THE WHOLE CIRCLE</span>
      </header>

      <section className="hero-section" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow" aria-live="off">{activeHeroGame.eyebrow}</p>
          <h1 id="home-title">พร้อมยัง<br /><span>วงนี้ใครจะซวย?</span></h1>
          <p className="hero-description" aria-live="off">{activeHeroGame.description}</p>
          <a className="button button--primary hero-cta" href="#games">
            <span>เลือกเกมเลย</span><Icon name="arrow-down-right" size={18} />
          </a>
        </div>
        <HeroGameCarousel
          onOpenGame={onOpenGame}
          onActiveGameChange={setActiveHeroGame}
        />
      </section>

      <section className="games-section" id="games" aria-labelledby="games-title">
        <div className="section-heading">
          <div><p className="eyebrow">เลือกความวุ่นวาย</p><h2 id="games-title">คืนนี้เล่นอะไรดี?</h2></div>
          <span className="game-count">0{games.length} GAMES</span>
        </div>
        <div className="game-grid">
          {games.map((game, index) => (
            <button
              type="button"
              className={`game-card game-card--${game.cardSurface ?? game.accent}`}
              key={game.id}
              onClick={() => onOpenGame(game.id)}
              aria-label={`เปิดเกม ${game.title}`}
            >
              <span className="game-card-index">0{index + 1} / GAME</span>
              <GameCoverArtwork kind={game.cover} />
              <span className="game-card-copy">
                <span className="game-card-eyebrow">{game.eyebrow}</span>
                <span className="game-card-title">{game.title}</span>
                <span className="game-card-description">{game.description}</span>
              </span>
              <span className="game-card-action">เปิดเกม <Icon name="arrow-up-right" size={16} /></span>
            </button>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <span>1Z วงเหล้า</span><span>เล่นด้วยกัน · ดูจอให้น้อยลง</span>
      </footer>
    </main>
  );
}
