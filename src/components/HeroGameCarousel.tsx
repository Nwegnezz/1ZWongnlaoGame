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

function getHeroScrollSnapshot(
  viewport: HTMLDivElement,
  track: HTMLDivElement,
  includeSlideMetrics = false,
) {
  const slides = Array.from(track.children) as HTMLElement[];
  const nearestIndex = getNearestSlideIndex(viewport, track);
  const viewportRect = viewport.getBoundingClientRect();
  const styles = window.getComputedStyle(viewport);

  return {
    scrollLeft: Number(viewport.scrollLeft.toFixed(2)),
    clientWidth: viewport.clientWidth,
    scrollWidth: viewport.scrollWidth,
    maxScrollLeft: Math.max(0, viewport.scrollWidth - viewport.clientWidth),
    clientHeight: viewport.clientHeight,
    trackWidth: Number(track.getBoundingClientRect().width.toFixed(2)),
    slideCount: slides.length,
    nearestIndex,
    nearestSlideOffsetLeft: slides[nearestIndex]?.offsetLeft ?? null,
    viewportRect: {
      left: Number(viewportRect.left.toFixed(2)),
      top: Number(viewportRect.top.toFixed(2)),
      width: Number(viewportRect.width.toFixed(2)),
      height: Number(viewportRect.height.toFixed(2)),
      right: Number(viewportRect.right.toFixed(2)),
    },
    pageMetrics: {
      windowInnerWidth: window.innerWidth,
      documentClientWidth: document.documentElement.clientWidth,
      documentScrollWidth: document.documentElement.scrollWidth,
      bodyClientWidth: document.body.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      windowScrollX: window.scrollX,
      windowScrollY: window.scrollY,
    },
    styles: {
      overflowX: styles.overflowX,
      scrollSnapType: styles.scrollSnapType,
      overscrollBehaviorX: styles.overscrollBehaviorX,
      touchAction: styles.touchAction,
      pointerEvents: styles.pointerEvents,
    },
    ...(includeSlideMetrics
      ? {
          slideMetrics: slides.map((slide, index) => ({
            index,
            offsetLeft: slide.offsetLeft,
            offsetWidth: slide.offsetWidth,
            renderedWidth: Number(slide.getBoundingClientRect().width.toFixed(2)),
          })),
        }
      : {}),
  };
}

export function HeroGameCarousel({
  onOpenGame,
  onActiveGameChange,
}: HeroGameCarouselProps) {
  const heroRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollEndTimeoutRef = useRef<number | null>(null);
  const supportsNativeScrollEndRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isScrollSettlingRef = useRef(false);
  const diagnosticSequenceRef = useRef(0);
  const lastScrollDiagnosticAtRef = useRef(0);
  const suppressedScrollEventCountRef = useRef(0);
  const lastFallbackScheduleLogAtRef = useRef(0);
  const lastFallbackSkipReasonRef = useRef<string | null>(null);
  const lastWheelDiagnosticAtRef = useRef<number | null>(null);
  const suppressedWheelEventCountRef = useRef(0);
  const initialSlideIndex = games.length > 1 ? games.length : 0;
  const [activeIndex, setActiveIndex] = useState(initialSlideIndex);
  const activeIndexRef = useRef(initialSlideIndex);
  activeIndexRef.current = activeIndex;

  const logDiagnostic = useCallback(
    (event: string, details: Record<string, unknown> = {}) => {
      diagnosticSequenceRef.current += 1;
      console.info("[1Z Hero Diagnostics]", {
        sequence: diagnosticSequenceRef.current,
        event,
        timestamp: new Date().toISOString(),
        elapsedMs: typeof performance !== "undefined" ? Math.round(performance.now()) : null,
        ...details,
      });
    },
    [],
  );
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

  const scrollToSlide = useCallback(
    (index: number, behavior: ScrollBehavior, source: string) => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      const slide = track?.children.item(index) as HTMLElement | null;

      if (!viewport || !track || !slide) {
        logDiagnostic("scroll.request.skipped", {
          source,
          requestedIndex: index,
          viewportReady: Boolean(viewport),
          trackReady: Boolean(track),
          slideReady: Boolean(slide),
          slideCount: track?.children.length ?? 0,
        });
        return;
      }

      // Match the CSS scroll-snap-align: start position exactly.
      const left = slide.offsetLeft;
      logDiagnostic("scroll.request", {
        source,
        requestedIndex: index,
        behavior,
        requestedLeft: left,
        scrollLeftBefore: viewport.scrollLeft,
        clientWidth: viewport.clientWidth,
        scrollWidth: viewport.scrollWidth,
        activeIndex: activeIndexRef.current,
        isTouching: isTouchingRef.current,
        isScrollSettling: isScrollSettlingRef.current,
      });

      if (typeof viewport.scrollTo === "function") {
        viewport.scrollTo({ left, behavior });
      } else {
        viewport.scrollLeft = left;
      }

      logDiagnostic("scroll.request.dispatched", {
        source,
        requestedIndex: index,
        requestedLeft: left,
        scrollLeftImmediatelyAfter: viewport.scrollLeft,
      });
    },
    [logDiagnostic],
  );

  const handleScrollEnd = useCallback(
    (source: "native" | "fallback" = "native") => {
      const viewport = viewportRef.current;
      const track = trackRef.current;

      if (scrollEndTimeoutRef.current !== null) {
        logDiagnostic("scroll.fallback.cancelled", { source });
        window.clearTimeout(scrollEndTimeoutRef.current);
        scrollEndTimeoutRef.current = null;
      }

      logDiagnostic("scrollend.received", {
        source,
        isTouching: isTouchingRef.current,
        isScrollSettling: isScrollSettlingRef.current,
        supportsNativeScrollEnd: supportsNativeScrollEndRef.current,
        activeIndex: activeIndexRef.current,
        scrollEventsSinceLastSample: suppressedScrollEventCountRef.current,
        ...(viewport && track ? getHeroScrollSnapshot(viewport, track) : {}),
      });
      suppressedScrollEventCountRef.current = 0;

      // Record this early return explicitly: it is a key point in the touch/native-event sequence.
      if (isTouchingRef.current) {
        logDiagnostic("scrollend.ignored.touch-active", {
          source,
          isScrollSettling: isScrollSettlingRef.current,
        });
        return;
      }

      if (!viewport || !track || viewport.clientWidth <= 0) {
        isScrollSettlingRef.current = false;
        logDiagnostic("scrollend.aborted.invalid-geometry", {
          source,
          viewportReady: Boolean(viewport),
          trackReady: Boolean(track),
          clientWidth: viewport?.clientWidth ?? null,
          isScrollSettling: isScrollSettlingRef.current,
        });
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

      logDiagnostic("scrollend.recenter.evaluate", {
        source,
        normalizedIndex,
        activeIndex: activeIndexRef.current,
        ...getHeroScrollSnapshot(viewport, track),
      });

      if (normalizedIndex !== nearestIndex) {
        const targetSlide = track.children.item(normalizedIndex) as HTMLElement | null;

        if (targetSlide) {
          const targetLeft = targetSlide.offsetLeft;
          const scrollLeftBefore = viewport.scrollLeft;

          if (Math.abs(scrollLeftBefore - targetLeft) > 1) {
            viewport.scrollLeft = targetLeft;
          }

          logDiagnostic("scroll.recenter.applied", {
            source,
            fromIndex: nearestIndex,
            toIndex: normalizedIndex,
            scrollLeftBefore,
            targetLeft,
            scrollLeftAfter: viewport.scrollLeft,
          });
        } else {
          logDiagnostic("scroll.recenter.skipped", {
            source,
            reason: "target-slide-missing",
            normalizedIndex,
            slideCount: track.children.length,
          });
          normalizedIndex = nearestIndex;
        }
      } else {
        logDiagnostic("scroll.recenter.not-required", {
          source,
          nearestIndex,
        });
      }

      setActiveIndex(normalizedIndex);
      isScrollSettlingRef.current = false;
      logDiagnostic("scrollend.completed", {
        source,
        activeIndexBefore: activeIndexRef.current,
        activeIndexAfter: normalizedIndex,
        isTouching: isTouchingRef.current,
        isScrollSettling: isScrollSettlingRef.current,
        ...getHeroScrollSnapshot(viewport, track),
      });
    },
    [logDiagnostic],
  );

  const scheduleScrollEndFallback = useCallback(() => {
    // Native scrollend includes touch release and momentum completion. Never
    // race it with a guessed timeout on browsers that support the event.
    if (supportsNativeScrollEndRef.current) {
      if (lastFallbackSkipReasonRef.current !== "native-scrollend-supported") {
        logDiagnostic("scroll.fallback.skipped", {
          reason: "native-scrollend-supported",
          isTouching: isTouchingRef.current,
          isScrollSettling: isScrollSettlingRef.current,
        });
        lastFallbackSkipReasonRef.current = "native-scrollend-supported";
      }
      return;
    }

    if (isTouchingRef.current) {
      if (lastFallbackSkipReasonRef.current !== "touch-still-active") {
        logDiagnostic("scroll.fallback.skipped", {
          reason: "touch-still-active",
          isScrollSettling: isScrollSettlingRef.current,
        });
        lastFallbackSkipReasonRef.current = "touch-still-active";
      }
      return;
    }
    lastFallbackSkipReasonRef.current = null;

    const existingTimeoutId = scrollEndTimeoutRef.current;
    const wasAlreadyScheduled = existingTimeoutId !== null;
    if (existingTimeoutId !== null) {
      window.clearTimeout(existingTimeoutId);
    }

    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (
      !wasAlreadyScheduled ||
      now - lastFallbackScheduleLogAtRef.current >= 250
    ) {
      logDiagnostic("scroll.fallback.scheduled", {
        delayMs: SCROLL_END_FALLBACK_MS,
        resetExistingTimer: wasAlreadyScheduled,
        isTouching: isTouchingRef.current,
        isScrollSettling: isScrollSettlingRef.current,
      });
      lastFallbackScheduleLogAtRef.current = now;
    }

    scrollEndTimeoutRef.current = window.setTimeout(
      () => handleScrollEnd("fallback"),
      SCROLL_END_FALLBACK_MS,
    );
  }, [handleScrollEnd, logDiagnostic]);

  const handleWheel = useCallback(
    (event: WheelEvent) => {
      const heroSection = heroRef.current?.closest<HTMLElement>(".hero-section") ?? heroRef.current;
      const strip = viewportRef.current;
      const target = event.target instanceof Element ? event.target : null;
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      const shouldLogWheel =
        lastWheelDiagnosticAtRef.current === null ||
        now - lastWheelDiagnosticAtRef.current >= 100;

      if (!shouldLogWheel) {
        suppressedWheelEventCountRef.current += 1;
        return;
      }

      const getBounds = (element: Element | null) => {
        if (!element) return null;
        const bounds = element.getBoundingClientRect();
        return {
          left: Number(bounds.left.toFixed(1)),
          top: Number(bounds.top.toFixed(1)),
          width: Number(bounds.width.toFixed(1)),
          height: Number(bounds.height.toFixed(1)),
          right: Number(bounds.right.toFixed(1)),
          bottom: Number(bounds.bottom.toFixed(1)),
        };
      };

      const targetZone = target?.closest(".hero-copy")
        ? "hero-copy"
        : target?.closest(".hero-game-card")
          ? "hero-game-card"
          : target?.closest(".hero-game-strip")
            ? "hero-game-strip"
            : target?.closest(".hero-game-overlay")
              ? "hero-overlay"
              : "hero-other";

      logDiagnostic("wheel.event", {
        deltaX: Number(event.deltaX.toFixed(2)),
        deltaY: Number(event.deltaY.toFixed(2)),
        deltaZ: Number(event.deltaZ.toFixed(2)),
        deltaMode: event.deltaMode,
        shiftKey: event.shiftKey,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        metaKey: event.metaKey,
        cancelable: event.cancelable,
        defaultPrevented: event.defaultPrevented,
        clientX: event.clientX,
        clientY: event.clientY,
        targetTagName: target?.tagName.toLowerCase() ?? null,
        targetZone,
        targetClassName:
          target && typeof (target as HTMLElement).className === "string"
            ? (target as HTMLElement).className
            : null,
        heroBounds: getBounds(heroSection),
        stripBounds: getBounds(strip),
        scrollLeftBefore: strip ? Number(strip.scrollLeft.toFixed(2)) : null,
        maxScrollLeft: strip
          ? Math.max(0, strip.scrollWidth - strip.clientWidth)
          : null,
        wheelEventsSinceLastSample: suppressedWheelEventCountRef.current,
      });

      lastWheelDiagnosticAtRef.current = now;
      suppressedWheelEventCountRef.current = 0;
    },
    [logDiagnostic],
  );

  useEffect(() => {
    const heroSection = heroRef.current?.closest<HTMLElement>(".hero-section") ?? heroRef.current;
    if (!heroSection) return;

    heroSection.addEventListener("wheel", handleWheel, { passive: true });
    return () => heroSection.removeEventListener("wheel", handleWheel);
  }, [handleWheel]);

  const handleScroll = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track || viewport.clientWidth <= 0) {
      logDiagnostic("scroll.event.ignored", {
        reason: "missing-ref-or-zero-width",
        viewportReady: Boolean(viewport),
        trackReady: Boolean(track),
        clientWidth: viewport?.clientWidth ?? null,
      });
      return;
    }

    isScrollSettlingRef.current = true;
    const nearestIndex = getNearestSlideIndex(viewport, track);
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const shouldLogScroll =
      lastScrollDiagnosticAtRef.current === 0 ||
      now - lastScrollDiagnosticAtRef.current >= 100;

    if (shouldLogScroll) {
      logDiagnostic("scroll.event", {
        activeIndex: activeIndexRef.current,
        isTouching: isTouchingRef.current,
        isScrollSettling: isScrollSettlingRef.current,
        supportsNativeScrollEnd: supportsNativeScrollEndRef.current,
        scrollEventsSinceLastSample: suppressedScrollEventCountRef.current,
        ...getHeroScrollSnapshot(viewport, track),
      });
      lastScrollDiagnosticAtRef.current = now;
      suppressedScrollEventCountRef.current = 0;
    } else {
      suppressedScrollEventCountRef.current += 1;
    }

    scheduleScrollEndFallback();
    setActiveIndex(nearestIndex);
  }, [logDiagnostic, scheduleScrollEndFallback]);

  const handleTouchStart = useCallback(() => {
    isTouchingRef.current = true;
    setIsTouching(true);
    logDiagnostic("interaction.touch-start", {
      isTouching: isTouchingRef.current,
      isScrollSettling: isScrollSettlingRef.current,
      supportsNativeScrollEnd: supportsNativeScrollEndRef.current,
    });
  }, [logDiagnostic]);

  const handleTouchEnd = useCallback(() => {
    isTouchingRef.current = false;
    setIsTouching(false);
    logDiagnostic("interaction.touch-end", {
      isTouching: isTouchingRef.current,
      isScrollSettling: isScrollSettlingRef.current,
      supportsNativeScrollEnd: supportsNativeScrollEndRef.current,
    });

    if (isScrollSettlingRef.current) {
      logDiagnostic("interaction.touch-end.schedule-completion", {
        completionSource: supportsNativeScrollEndRef.current ? "native-scrollend" : "fallback",
      });
      scheduleScrollEndFallback();
    } else {
      logDiagnostic("interaction.touch-end.no-pending-scroll", {});
    }
  }, [logDiagnostic, scheduleScrollEndFallback]);

  const handleTouchCancel = useCallback(() => {
    logDiagnostic("interaction.touch-cancel", {
      isTouching: isTouchingRef.current,
      isScrollSettling: isScrollSettlingRef.current,
    });
    handleTouchEnd();
  }, [handleTouchEnd, logDiagnostic]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) {
      logDiagnostic("carousel.init.failed", {
        viewportReady: Boolean(viewport),
        trackReady: Boolean(track),
      });
      return;
    }

    // Safari added Element scrollend in 26.2. Feature-detect the element
    // instead of assuming a particular iOS/PWA version.
    supportsNativeScrollEndRef.current = "onscrollend" in viewport;
    const handleNativeScrollEnd = () => handleScrollEnd("native");
    viewport.addEventListener("scrollend", handleNativeScrollEnd);

    logDiagnostic("carousel.initialized", {
      userAgent: navigator.userAgent,
      language: navigator.language,
      viewport: {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        devicePixelRatio: window.devicePixelRatio,
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
      },
      visibilityState: document.visibilityState,
      online: navigator.onLine,
      prefersReducedMotion:
        typeof window.matchMedia === "function"
          ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
          : null,
      supportsNativeScrollEnd: supportsNativeScrollEndRef.current,
      scrollMetrics: getHeroScrollSnapshot(viewport, track, true),
    });

    return () => {
      logDiagnostic("carousel.disposed", {
        scrollLeft: viewport.scrollLeft,
        isTouching: isTouchingRef.current,
        isScrollSettling: isScrollSettlingRef.current,
      });
      viewport.removeEventListener("scrollend", handleNativeScrollEnd);
      supportsNativeScrollEndRef.current = false;
    };
  }, [handleScrollEnd, logDiagnostic]);

  useEffect(() => {
    return () => {
      if (scrollEndTimeoutRef.current !== null) {
        window.clearTimeout(scrollEndTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    scrollToSlide(initialSlideIndex, "auto", "initial-position");
  }, [initialSlideIndex, scrollToSlide]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") {
      logDiagnostic("motion.preference.unavailable", {});
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      logDiagnostic("motion.preference.changed", {
        prefersReducedMotion: event.matches,
      });
      setPrefersReducedMotion(event.matches);
    };

    setPrefersReducedMotion(mediaQuery.matches);
    logDiagnostic("motion.preference.initial", {
      prefersReducedMotion: mediaQuery.matches,
    });

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener?.(handleChange);
    return () => mediaQuery.removeListener?.(handleChange);
  }, [logDiagnostic]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      logDiagnostic("document.visibility-change", {
        visibilityState: document.visibilityState,
        isScrollSettling: isScrollSettlingRef.current,
      });
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [logDiagnostic]);

  const activeGame = games[activeIndex % games.length] ?? games[0];

  useEffect(() => {
    if (activeGame) {
      logDiagnostic("active-game.changed", {
        gameId: activeGame.id,
        activeIndex,
      });
      onActiveGameChange(activeGame);
    }
  }, [activeGame, activeIndex, logDiagnostic, onActiveGameChange]);

  useEffect(() => {
    const pauseReasons: string[] = [];
    if (isHovered) pauseReasons.push("hover");
    if (isFocused) pauseReasons.push("keyboard-focus");
    if (isTouching) pauseReasons.push("touch");
    if (prefersReducedMotion) pauseReasons.push("reduced-motion");

    logDiagnostic("autoplay.state", {
      enabled: games.length >= 2 && pauseReasons.length === 0,
      pauseReasons,
      isHovered,
      isFocused,
      isTouching,
      prefersReducedMotion,
      activeIndex,
    });
  }, [
    activeIndex,
    isFocused,
    isHovered,
    isTouching,
    logDiagnostic,
    prefersReducedMotion,
  ]);

  useEffect(() => {
    if (games.length < 2 || isPaused || prefersReducedMotion) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== "visible") {
        logDiagnostic("autoplay.tick.skipped", {
          reason: "document-not-visible",
          visibilityState: document.visibilityState,
          activeIndex,
        });
        return;
      }

      if (isScrollSettlingRef.current) {
        logDiagnostic("autoplay.tick.skipped", {
          reason: "scroll-still-settling",
          activeIndex,
          isTouching: isTouchingRef.current,
          supportsNativeScrollEnd: supportsNativeScrollEndRef.current,
        });
        return;
      }

      logDiagnostic("autoplay.advance", {
        fromIndex: activeIndex,
        toIndex: activeIndex + 1,
      });
      scrollToSlide(activeIndex + 1, "smooth", "autoplay");
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [activeIndex, isPaused, logDiagnostic, prefersReducedMotion, scrollToSlide]);

  const activeGameId = activeGame?.id;

  return (
    <section
      ref={heroRef}
      className="hero-game-carousel"
      aria-label="เลือกเกม"
      aria-roledescription="carousel"
      onMouseEnter={() => {
        logDiagnostic("interaction.mouse-enter", { pauseReason: "hover" });
        setIsHovered(true);
      }}
      onMouseLeave={() => {
        logDiagnostic("interaction.mouse-leave", { pauseReasonRemoved: "hover" });
        setIsHovered(false);
      }}
      onFocusCapture={() => {
        logDiagnostic("interaction.focus-enter", { pauseReason: "keyboard-focus" });
        setIsFocused(true);
      }}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        const focusRemainsInside =
          nextTarget instanceof Node && event.currentTarget.contains(nextTarget);

        logDiagnostic("interaction.focus-leave", {
          focusRemainsInside,
          pauseReasonRemoved: focusRemainsInside ? null : "keyboard-focus",
        });

        if (!focusRemainsInside) setIsFocused(false);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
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
                  className={`hero-game-card hero-game-card--${game.cardSurface ?? game.accent}${index === activeIndex ? " is-active" : ""}`}
                  aria-label={`เปิดเกม ${game.title}`}
                  aria-current={
                    game.id === activeGameId && index === activeIndex ? "true" : undefined
                  }
                  onClick={() => {
                    logDiagnostic("card.activate", {
                      gameId: game.id,
                      slideIndex: index,
                      activeIndex,
                    });
                    onOpenGame(game.id);
                  }}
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
