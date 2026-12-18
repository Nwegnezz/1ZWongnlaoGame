import { Icon } from "../components/Icon";
import { GameCoverArtwork } from "../components/GameCoverArtwork";
import { GameCoverArtwork } from "../components/GameCoverArtwork";
import { games, type GameId } from "../data/games";

type HomePageProps = { onOpenGame: (gameId: GameId) => void };

export function HomePage({ onOpenGame }: HomePageProps) {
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
          <p className="eyebrow hero-eyebrow">
            <span className="live-dot" /> เกมวงนี้เริ่มตรงกลาง
          </p>
          <h1 id="home-title">
            พร้อมยัง
            <br />
            <span>วงนี้ใครจะซวย?</span>
          </h1>
          <p className="hero-description">
            ส่งมือถือเข้ากลางวง แล้วปล่อยให้เกมจัดการที่เหลือ
          </p>
          <a className="button button--primary hero-cta" href="#games">
            <span>เลือกเกมเลย</span>
            <Icon name="arrow-down-right" size={18} />
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-stamp">
            เล่นกัน
            <br />
            ทั้งวง!
          </div>
          <div className="hero-card hero-card--back">1Z</div>
          <div className="hero-card hero-card--front">
            <Icon name="crown" size={44} className="hero-card-crown" />
            <span className="hero-card-label">
              YOUR
              <br />
              TURN
            </span>
            <Icon name="sparkle" size={28} className="hero-card-star" />
          </div>
          <Icon name="sparkle" size={28} className="hero-orbit hero-orbit--one" />
          <Icon name="twinkle" size={34} className="hero-orbit hero-orbit--two" />
          <span className="hero-caption">NO SETUP. JUST PLAY.</span>
        </div>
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
              className={`game-card game-card--${game.accent}`}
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
    </main>
  );
}
