import { useCallback, useEffect, useRef, useState } from "react";
import { GameCoverArtwork } from "./GameCoverArtwork";
import { games, type GameDefinition, type GameId } from "../data/games";

type HeroGameCarouselProps = {
  onOpenGame: (gameId: GameId) => void;
  onActiveGameChange: (game: GameDefinition) => void;
};

const AUTOPLAY_INTERVAL_MS = 5200;

export function HeroGameCarousel({
  onOpenGame,
  onActiveGameChange,
}: HeroGameCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const initialSlideIndex = games.length > 1 ? games.length : 0;
  const [activeIndex, setActiveIndex] = useState(initialSlideIndex);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const isPaused = isManuallyPaused || isHovered || isFocused || isTouching;

  const slides = games.length > 1 ? [...games, ...games, ...games] : games;

  const scrollToSlide = useCallback((index: number, behavior: ScrollBehavior) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const slide = track?.children.item(index) as HTMLElement | null;

    if (!viewport || !slide) return;

    const left = Math.max(
      0,
      slide.offsetLeft - (viewport.clientWidth - slide.offsetWidth) / 2,
    );

    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({ left, behavior });
    } else {
      viewport.scrollLeft = left;
    }
  }, []);

  const handleScroll = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track || viewport.clientWidth <= 0) return;

    const viewportCenter = viewport.scrollLeft + viewport.clientWidth / 2;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((child, index) => {
      const slide = child as HTMLElement;
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const distance = Math.abs(slideCenter - viewportCenter);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    if (nearestIndex >= games.length * 2) {
      const loopedIndex = nearestIndex - games.length;
      scrollToSlide(loopedIndex, "auto");
      setActiveIndex(loopedIndex);
      return;
    }

    if (nearestIndex < games.length) {
      const loopedIndex = nearestIndex + games.length;
      scrollToSlide(loopedIndex, "auto");
      setActiveIndex(loopedIndex);
      return;
    }

    setActiveIndex(nearestIndex);
  }, [scrollToSlide]);

  useEffect(() => {
    scrollToSlide(initialSlideIndex, "auto");
  }, [initialSlideIndex, scrollToSlide]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    setPrefersReducedMotion(mediaQuery.matches);

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener?.(handleChange);
    return () => mediaQuery.removeListener?.(handleChange);
  }, []);

  const activeGame = games[activeIndex % games.length] ?? games[0];

  useEffect(() => {
    if (activeGame) onActiveGameChange(activeGame);
  }, [activeGame, onActiveGameChange]);

  useEffect(() => {
    if (games.length < 2 || isPaused || prefersReducedMotion) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      scrollToSlide(activeIndex + 1, "smooth");
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [activeIndex, isPaused, prefersReducedMotion, scrollToSlide]);

  const activeGameId = activeGame?.id;

  return (
    <div
      className="hero-game-carousel"
      role="region"
      aria-label="เลือกเกม"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          setIsFocused(false);
        }
      }}
      onTouchStart={() => setIsTouching(true)}
      onTouchEnd={() => setIsTouching(false)}
      onTouchCancel={() => setIsTouching(false)}
    >
      {games.length > 1 && !prefersReducedMotion && (
        <div className="hero-carousel-controls">
          <button
            type="button"
            className="hero-carousel-toggle"
            aria-label={
              isManuallyPaused ? "เล่นการเลื่อนการ์ดเกม" : "หยุดการเลื่อนการ์ดเกม"
            }
            aria-pressed={isManuallyPaused}
            onClick={() => setIsManuallyPaused((paused) => !paused)}
          >
            <span>{isManuallyPaused ? "เล่นต่อ" : "หยุดเลื่อน"}</span>
          </button>
        </div>
      )}
      <div className="hero-game-strip" ref={viewportRef} onScroll={handleScroll}>
        <div className="hero-game-track" ref={trackRef}>
          {slides.map((game, index) => {
            const isLoopDuplicate =
              games.length > 1 && (index < games.length || index >= games.length * 2);

            return (
              <div
                className="hero-game-slide"
                key={`${index}-${game.id}`}
                aria-hidden={isLoopDuplicate || undefined}
              >
                <button
                  type="button"
                  tabIndex={isLoopDuplicate ? -1 : undefined}
                  className={`hero-game-card hero-game-card--${game.accent}${index === activeIndex ? " is-active" : ""}`}
                  aria-label={`เปิดเกม ${game.title}`}
                  aria-current={
                    game.id === activeGameId && index === activeIndex ? "true" : undefined
                  }
                  onClick={() => onOpenGame(game.id)}
                >
                  <span className="hero-game-card-title">{game.title}</span>
                  <GameCoverArtwork kind={game.cover} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
