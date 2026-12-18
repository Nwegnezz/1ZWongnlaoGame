import type { GameDefinition } from "../data/games";

type GamePageProps = { game: GameDefinition; onBack: () => void };

export function GamePage({ game, onBack }: GamePageProps) {
  return (
    <main className={`game-screen game-screen--${game.accent}`}>
      <header className="game-topbar">
        <button type="button" className="back-button" onClick={onBack} aria-label="กลับหน้าแรก">
          <span aria-hidden="true">←</span><span>หน้าแรก</span>
        </button>
        <span className="game-topbar-brand">1Z / วงเหล้า</span>
      </header>
      <section className="game-shell-content">
        <p className="eyebrow">{game.eyebrow}</p>
        <div className="game-shell-art" aria-hidden="true">{game.symbol}</div>
        <h1>{game.title}</h1>
        <p className="game-shell-note">{game.shellNote}</p>
        <span className="phase-chip">PHASE 1 · APP SHELL</span>
      </section>
      <footer className="game-screen-footer">
        <span>ส่งมือถือให้คนถัดไปเมื่อพร้อม</span><span className="footer-mark" aria-hidden="true">✳</span>
      </footer>
    </main>
  );
}
