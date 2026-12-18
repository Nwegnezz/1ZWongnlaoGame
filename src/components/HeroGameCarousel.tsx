import { useCallback, useEffect, useRef, useState } from "react";
import { GameCoverArtwork } from "./GameCoverArtwork";
import { games, type GameDefinition, type GameId } from "../data/games";

type HeroGameCarouselProps = {
  onOpenGame: (gameId: GameId) => void;
  onActiveGameChange: (game: GameDefinition) => void;
};

const AUTOPLAY_INTERVAL_MS = 5200;
const SCROLL_END_FALLBACK_MS = 800;

function getNearestSlideIndex(viewport: HTMLDivElement, track: HTMLDivElement) {
  let nearestIndex = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;

  Array.from(track.children).forEach((child, index) => {
    const slide = child as HTMLElement;
    const distance = Math.abs(slide.offsetLeft - viewport.scrollLeft);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
}

export function HeroGameCarousel({
  onOpenGame,
  onActiveGameChange,
}: HeroGameCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollEndTimeoutRef = useRef<number | null>(null);
  const supportsNativeScrollEndRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isScrollSettlingRef = useRef(false);
  const initialSlideIndex = games.length > 1 ? games.length : 0;
  const [activeIndex, setActiveIndex] = useState(initialSlideIndex);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const isPaused = isHovered || isFocused || isTouching;

  const loopCopies = ["before", "middle", "after"] as const;
  const slides =
    games.length > 1
      ? loopCopies.flatMap((copy) =>
          games.map((game) => ({
            game,
            key: `${copy}-${game.id}`,
          })),
        )
      : games.map((game) => ({ game, key: game.id }));

  const scrollToSlide = useCallback((index: number, behavior: ScrollBehavior) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const slide = track?.children.item(index) as HTMLElement | null;

    if (!viewport || !slide) return;

    // Match the CSS scroll-snap-align: start position exactly.
    const left = slide.offsetLeft;

    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({ left, behavior });
    } else {
      viewport.scrollLeft = left;
    }
  }, []);

  const handleScrollEnd = useCallback(() => {
    if (scrollEndTimeoutRef.current !== null) {
      window.clearTimeout(scrollEndTimeoutRef.current);
      scrollEndTimeoutRef.current = null;
    }

    // A touch can pause momentarily before it is released. Let touch-end
    // schedule the final fallback instead of recentering under the finger.
    if (isTouchingRef.current) return;

    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track || viewport.clientWidth <= 0) {
      isScrollSettlingRef.current = false;
      return;
    }

    const nearestIndex = getNearestSlideIndex(viewport, track);
    let normalizedIndex = nearestIndex;

    // Keep the visible game unchanged, but move the scroll position back
    // into the middle copy only after native momentum/snap has completed.
    if (games.length > 1 && nearestIndex >= games.length * 2) {
      normalizedIndex = nearestIndex - games.length;
    } else if (games.length > 1 && nearestIndex < games.length) {
      normalizedIndex = nearestIndex + games.length;
    }

    if (normalizedIndex !== nearestIndex) {
      const targetSlide = track.children.item(normalizedIndex) as HTMLElement | null;

      if (targetSlide) {
        const targetLeft = targetSlide.offsetLeft;

        if (Math.abs(viewport.scrollLeft - targetLeft) > 1) {
          viewport.scrollLeft = targetLeft;
        }
      } else {
        normalizedIndex = nearestIndex;
      }
    }

    setActiveIndex(normalizedIndex);
    isScrollSettlingRef.current = false;
  }, []);

  const scheduleScrollEndFallback = useCallback(() => {
    // Native scrollend includes touch release and momentum completion. Never
    // race it with a guessed timeout on browsers that support the event.
    if (supportsNativeScrollEndRef.current || isTouchingRef.current) return;

    if (scrollEndTimeoutRef.current !== null) {
      window.clearTimeout(scrollEndTimeoutRef.current);
    }

    scrollEndTimeoutRef.current = window.setTimeout(
      handleScrollEnd,
      SCROLL_END_FALLBACK_MS,
    );
  }, [handleScrollEnd]);

  const handleScroll = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track || viewport.clientWidth <= 0) return;

    isScrollSettlingRef.current = true;
    scheduleScrollEndFallback();
    setActiveIndex(getNearestSlideIndex(viewport, track));
  }, [scheduleScrollEndFallback]);

  const handleTouchStart = useCallback(() => {
    isTouchingRef.current = true;
    setIsTouching(true);
  }, []);

  const handleTouchEnd = useCallback(() => {
    isTouchingRef.current = false;
    setIsTouching(false);

    if (isScrollSettlingRef.current) {
      scheduleScrollEndFallback();
    }
  }, [scheduleScrollEndFallback]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    // Safari added Element scrollend in 26.2. Feature-detect the element
    // instead of assuming a particular iOS/PWA version.
    supportsNativeScrollEndRef.current = "onscrollend" in viewport;
    viewport.addEventListener("scrollend", handleScrollEnd);

    return () => {
      viewport.removeEventListener("scrollend", handleScrollEnd);
      supportsNativeScrollEndRef.current = false;
    };
  }, [handleScrollEnd]);

  useEffect(() => {
    return () => {
      if (scrollEndTimeoutRef.current !== null) {
        window.clearTimeout(scrollEndTimeoutRef.current);
      }
    };
  }, []);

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
      if (document.visibilityState !== "visible" || isScrollSettlingRef.current) return;
      scrollToSlide(activeIndex + 1, "smooth");
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [activeIndex, isPaused, prefersReducedMotion, scrollToSlide]);

  const activeGameId = activeGame?.id;

  return (
    <section
      className="hero-game-carousel"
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
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <div className="hero-game-strip" ref={viewportRef} onScroll={handleScroll}>
        <div className="hero-game-track" ref={trackRef}>
          {slides.map(({ game, key }, index) => {
            const isLoopDuplicate =
              games.length > 1 && (index < games.length || index >= games.length * 2);

            return (
              <div
                className="hero-game-slide"
                key={key}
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
      <div className="hero-game-overlay" aria-hidden="true" />
    </section>
  );
}
