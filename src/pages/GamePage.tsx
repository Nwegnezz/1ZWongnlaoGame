import type { GameDefinition } from "../data/games";
import { Icon } from "../components/Icon";

type GamePageProps = { game: GameDefinition; onBack: () => void };

export function GamePage({ game, onBack }: GamePageProps) {
  return (
    <main className={`game-screen game-screen--${game.accent}`}>
      <header className="game-topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="กลับหน้าแรก">
          <Icon name="arrow-left" size={20} /><span>หน้าแรก</span>
        </button>
        <span className="game-topbar-brand">1Z / วงเหล้า</span>
      </header>
      <section className="game-shell-content">
        <p className="eyebrow">{game.eyebrow}</p>
        <div className="game-shell-art"><Icon name={game.icon} size={82} /></div>
        <h1>{game.title}</h1>
        <p className="game-shell-note">{game.shellNote}</p>
        <span className="phase-chip">PHASE 1 · APP SHELL</span>
      </section>
      <footer className="game-screen-footer">
        <span>ส่งมือถือให้คนถัดไปเมื่อพร้อม</span><Icon name="sparkle" size={20} className="footer-mark" />
      </footer>
    </main>
  );
}
