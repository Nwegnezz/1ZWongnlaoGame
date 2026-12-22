import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { games } from "./data/games";
import { RESULT_REVEAL_DELAY_MS } from "./games/spin-wheel/model";
import { readFileSync } from "node:fs";

const homeStyles = readFileSync("src/styles.css", "utf8");

function getGameSection() {
  return document.querySelector(".games-section") as HTMLElement;
}

function getGameLaunchButton(title: string) {
  return within(getGameSection()).getByRole("button", { name: `เปิดเกม ${title}` });
}

function stubSuspendedAudioContext(creationPaths: string[]) {
  class MockAudioContext {
    static instances: MockAudioContext[] = [];
    state: AudioContextState = "suspended";
    sampleRate = 48_000;
    baseLatency = 0;
    outputLatency = 0;
    currentTime = 0;
    destination = {} as AudioDestinationNode;
    createOscillator = vi.fn();
    resume = vi.fn(async () => {
      this.state = "running";
    });

    constructor() {
      creationPaths.push(window.location.pathname);
      MockAudioContext.instances.push(this);
    }
  }

  MockAudioContext.instances = [];
  vi.stubGlobal("AudioContext", MockAudioContext);
  return MockAudioContext;
}

function setHeroSlideOffsets(slides: HTMLElement[], slideWidth: number) {
  slides.forEach((slide, index) => {
    Object.defineProperty(slide, "offsetLeft", {
      configurable: true,
      value: index * slideWidth,
    });
    Object.defineProperty(slide, "offsetWidth", {
      configurable: true,
      value: slideWidth,
    });
  });
}

function disableNativeScrollEnd() {
  const removedDescriptors: Array<{
    prototype: object;
    descriptor: PropertyDescriptor;
  }> = [];
  let prototype: object | null = HTMLDivElement.prototype;

  while (prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "onscrollend");

    if (descriptor) {
      if (!descriptor.configurable) {
        throw new Error("Cannot disable native scrollend in this test environment");
      }

      Reflect.deleteProperty(prototype, "onscrollend");
      removedDescriptors.push({ prototype, descriptor });
    }

    prototype = Object.getPrototypeOf(prototype);
  }

  return () => {
    removedDescriptors.reverse().forEach(({ prototype, descriptor }) => {
      Object.defineProperty(prototype, "onscrollend", descriptor);
    });
  };
}

describe("Phase 1 app shell, King's Cup, Spin Wheel and Finger Picker", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Reflect.deleteProperty(navigator, "vibrate");
    window.history.replaceState({}, "", "/");
  });

  it("shows the home headline and all five launch games", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /พร้อมยัง.*วงนี้ใครจะซวย/i })).toBeTruthy();
    expect(getGameLaunchButton("King's Cup")).toBeTruthy();
    expect(getGameLaunchButton("Spin Wheel")).toBeTruthy();
    expect(getGameLaunchButton("Finger Picker")).toBeTruthy();
    expect(getGameLaunchButton("Drinking Dice")).toBeTruthy();
    expect(getGameLaunchButton("Croc Dentist")).toBeTruthy();
  });

  it("assigns a distinct approved 1Z surface to every Home game cover", () => {
    const surfaces = games.map((game) => game.cardSurface ?? game.accent);

    expect(surfaces).toEqual(["mustard", "brick", "olive-deep", "muted-petrol", "paper-deep"]);
    expect(new Set(surfaces).size).toBe(games.length);

    render(<App />);

    for (const game of games) {
      const surface = game.cardSurface ?? game.accent;
      expect(getGameLaunchButton(game.title).classList.contains(`game-card--${surface}`)).toBe(
        true,
      );
    }
  });

  it("gives Drinking Dice a distinct Muted Petrol cover with readable light text", () => {
    expect(homeStyles).toContain("--muted-petrol: #456d68;");
    expect(homeStyles).toMatch(
      /\.game-card--muted-petrol\s*\{\s*color:\s*var\(--text-light\);\s*background:\s*var\(--muted-petrol\);/,
    );
    expect(homeStyles).toMatch(
      /\.game-card--muted-petrol \.game-card-index,\s*\.game-card--muted-petrol \.game-card-eyebrow,\s*\.game-card--muted-petrol \.game-card-description,/,
    );
    expect(homeStyles).toContain(".hero-game-card--muted-petrol");
  });

  it("keeps Finger Picker Home copy unboxed on the high-contrast Olive Deep surface", () => {
    expect(homeStyles).toContain("--olive-deep: #696c48;");
    expect(homeStyles).toMatch(
      /\.game-card--olive-deep\s*\{\s*color:\s*var\(--text-light\);\s*background:\s*var\(--olive-deep\);/,
    );
    expect(homeStyles).toMatch(
      /\.game-card--olive-deep \.game-card-index,\s*\.game-card--olive-deep \.game-card-eyebrow,\s*\.game-card--olive-deep \.game-card-description\s*\{\s*opacity:\s*1;\s*\}/,
    );
    expect(homeStyles).not.toContain(".game-card--olive-deep .game-card-copy");
    expect(homeStyles).not.toContain(".game-card--olive-deep .game-card-action");
  });

  it("shows a data-driven Hero card strip and updates game copy with the active card", () => {
    render(<App />);

    const hero = screen.getByRole("region", { name: "เลือกเกม" });
    const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
    const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
    const slides = Array.from(track.children) as HTMLElement[];

    expect(within(hero).getAllByRole("button")).toHaveLength(games.length);
    for (const game of games) {
      const surface = game.cardSurface ?? game.accent;
      expect(
        within(hero)
          .getByRole("button", { name: `เปิดเกม ${game.title}` })
          .classList.contains(`hero-game-card--${surface}`),
      ).toBe(true);
      expect(getGameLaunchButton(game.title).classList.contains(`game-card--${surface}`)).toBe(
        true,
      );
    }
    expect(hero.querySelector(".hero-game-overlay")?.getAttribute("aria-hidden")).toBe("true");
    expect(
      screen.queryByRole("button", { name: /หยุดการเลื่อนการ์ดเกม|เล่นการเลื่อนการ์ดเกม/ }),
    ).toBeNull();
    const heroCopy = document.querySelector(".hero-copy") as HTMLElement;
    expect(within(heroCopy).getByRole("heading", { name: "พร้อมยัง วงนี้ใครจะซวย?" })).toBeTruthy();
    expect(within(heroCopy).getByText(games[0].description)).toBeTruthy();

    Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
    Object.defineProperty(strip, "scrollLeft", {
      configurable: true,
      writable: true,
      value: (games.length + 1) * 400,
    });
    setHeroSlideOffsets(slides, 400);

    fireEvent.scroll(strip);

    expect(within(heroCopy).getByText(games[1].eyebrow)).toBeTruthy();
    expect(within(heroCopy).getByText(games[1].description)).toBeTruthy();
    expect(within(heroCopy).getByRole("heading", { name: "พร้อมยัง วงนี้ใครจะซวย?" })).toBeTruthy();
  });

  it("logs Hero carousel diagnostics for initialization, interactions, scrolling and completion", () => {
    const restoreNativeScrollEnd = disableNativeScrollEnd();
    const diagnosticSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    vi.useFakeTimers();

    try {
      render(<App />);

      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
      const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
      const slides = Array.from(track.children) as HTMLElement[];

      Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
      Object.defineProperty(strip, "scrollWidth", { configurable: true, value: 3600 });
      Object.defineProperty(strip, "scrollLeft", { configurable: true, writable: true, value: 0 });
      setHeroSlideOffsets(slides, 400);

      fireEvent.mouseEnter(hero);
      fireEvent.mouseLeave(hero);
      fireEvent.touchStart(hero);
      fireEvent.scroll(strip);
      fireEvent.touchEnd(hero);

      act(() => {
        vi.advanceTimersByTime(800);
      });

      const events = diagnosticSpy.mock.calls
        .filter(([prefix]) => prefix === "[1Z Hero Diagnostics]")
        .map(([, payload]) => (payload as { event: string }).event);

      expect(events).toEqual(
        expect.arrayContaining([
          "carousel.initialized",
          "autoplay.state",
          "interaction.mouse-enter",
          "interaction.mouse-leave",
          "interaction.touch-start",
          "scroll.event",
          "scroll.fallback.skipped",
          "interaction.touch-end",
          "scroll.fallback.scheduled",
          "scrollend.received",
          "scrollend.completed",
        ]),
      );
    } finally {
      vi.useRealTimers();
      diagnosticSpy.mockRestore();
      restoreNativeScrollEnd();
    }
  });

  it("logs sampled Hero wheel diagnostics without cancelling input", () => {
    const diagnosticSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    vi.useFakeTimers();

    try {
      render(<App />);

      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const heroSection = hero.closest(".hero-section");
      const heroHeading = heroSection?.querySelector(".hero-copy h1");
      const heroCard = hero.querySelector(".hero-game-card");

      if (!(heroHeading instanceof HTMLElement)) {
        throw new Error("Expected the Hero heading inside the outer Hero section.");
      }
      if (!(heroCard instanceof HTMLElement)) {
        throw new Error("Expected a Hero game card inside the carousel.");
      }

      const copyWheel = new WheelEvent("wheel", {
        bubbles: true,
        cancelable: true,
        deltaX: 0,
        deltaY: 120,
        deltaMode: 0,
        shiftKey: true,
      });
      heroHeading.dispatchEvent(copyWheel);
      expect(copyWheel.defaultPrevented).toBe(false);

      act(() => {
        vi.advanceTimersByTime(120);
      });

      const cardWheel = new WheelEvent("wheel", {
        bubbles: true,
        cancelable: true,
        deltaX: 84,
        deltaY: 3,
        deltaMode: 0,
      });
      heroCard.dispatchEvent(cardWheel);
      expect(cardWheel.defaultPrevented).toBe(false);

      const suppressedWheel = new WheelEvent("wheel", {
        bubbles: true,
        cancelable: true,
        deltaX: 24,
        deltaY: 0,
        deltaMode: 0,
      });
      heroCard.dispatchEvent(suppressedWheel);

      act(() => {
        vi.advanceTimersByTime(120);
      });

      const finalWheel = new WheelEvent("wheel", {
        bubbles: true,
        cancelable: true,
        deltaX: -42,
        deltaY: 0,
        deltaMode: 0,
      });
      heroCard.dispatchEvent(finalWheel);

      const wheelEvents = diagnosticSpy.mock.calls
        .filter(
          ([prefix, payload]) =>
            prefix === "[1Z Hero Diagnostics]" &&
            (payload as { event?: string }).event === "wheel.event",
        )
        .map(
          ([, payload]) =>
            payload as {
              targetZone: string;
              deltaX: number;
              deltaY: number;
              shiftKey: boolean;
              defaultPrevented: boolean;
              cancelable: boolean;
              wheelEventsSinceLastSample: number;
            },
        );

      expect(wheelEvents).toHaveLength(3);
      expect(wheelEvents[0]).toMatchObject({
        targetZone: "hero-copy",
        deltaX: 0,
        deltaY: 120,
        shiftKey: true,
        defaultPrevented: false,
        cancelable: true,
      });
      expect(wheelEvents[1]).toMatchObject({
        targetZone: "hero-game-card",
        deltaX: 84,
        deltaY: 3,
        defaultPrevented: false,
        cancelable: true,
      });
      expect(wheelEvents[2]).toMatchObject({
        targetZone: "hero-game-card",
        deltaX: -42,
        deltaY: 0,
        wheelEventsSinceLastSample: 1,
      });
    } finally {
      vi.useRealTimers();
      diagnosticSpy.mockRestore();
    }
  });

  it("records native scrollend arriving during touch and identifies the deferred state", () => {
    const prototype = HTMLDivElement.prototype;
    const originalDescriptor = Object.getOwnPropertyDescriptor(prototype, "onscrollend");
    Object.defineProperty(prototype, "onscrollend", {
      configurable: true,
      value: null,
    });
    const diagnosticSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);

    try {
      render(<App />);

      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
      const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
      const slides = Array.from(track.children) as HTMLElement[];

      Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
      Object.defineProperty(strip, "scrollWidth", { configurable: true, value: 3600 });
      Object.defineProperty(strip, "scrollLeft", { configurable: true, writable: true, value: 0 });
      setHeroSlideOffsets(slides, 400);

      fireEvent.touchStart(hero);
      fireEvent.scroll(strip);
      fireEvent(strip, new Event("scrollend"));
      fireEvent.touchEnd(hero);

      const events = diagnosticSpy.mock.calls
        .filter(([prefix]) => prefix === "[1Z Hero Diagnostics]")
        .map(([, payload]) => (payload as { event: string }).event);

      expect(events).toContain("scrollend.ignored.touch-active");
      expect(events).toContain("interaction.touch-end.schedule-completion");
      expect(events).not.toContain("scroll.fallback.scheduled");
      expect(events).not.toContain("scrollend.completed");
    } finally {
      diagnosticSpy.mockRestore();
      if (originalDescriptor) {
        Object.defineProperty(prototype, "onscrollend", originalDescriptor);
      } else {
        Reflect.deleteProperty(prototype, "onscrollend");
      }
    }
  });

  it("silently unlocks Finger Picker audio from the Home grid click before navigation", () => {
    const creationPaths: string[] = [];
    const MockAudioContext = stubSuspendedAudioContext(creationPaths);

    try {
      render(<App />);
      expect(MockAudioContext.instances).toHaveLength(0);

      fireEvent.click(getGameLaunchButton("Finger Picker"));

      expect(creationPaths).toEqual(["/"]);
      expect(MockAudioContext.instances).toHaveLength(1);
      expect(MockAudioContext.instances[0].resume).toHaveBeenCalledOnce();
      expect(MockAudioContext.instances[0].createOscillator).not.toHaveBeenCalled();
      expect(window.location.pathname).toBe("/games/finger-picker");
      expect(screen.getByRole("heading", { name: "Finger Picker" })).toBeTruthy();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("silently unlocks Finger Picker audio from the Home Hero click before navigation", () => {
    const creationPaths: string[] = [];
    const MockAudioContext = stubSuspendedAudioContext(creationPaths);

    try {
      render(<App />);
      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const launchButton = within(hero).getAllByRole("button", {
        name: "เปิดเกม Finger Picker",
      })[0];

      fireEvent.click(launchButton);

      expect(creationPaths).toEqual(["/"]);
      expect(MockAudioContext.instances[0].resume).toHaveBeenCalledOnce();
      expect(MockAudioContext.instances[0].createOscillator).not.toHaveBeenCalled();
      expect(window.location.pathname).toBe("/games/finger-picker");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("does not create an AudioContext when Home launches another game", () => {
    const creationPaths: string[] = [];
    const MockAudioContext = stubSuspendedAudioContext(creationPaths);

    try {
      render(<App />);
      fireEvent.click(getGameLaunchButton("Spin Wheel"));

      expect(creationPaths).toEqual([]);
      expect(MockAudioContext.instances).toHaveLength(0);
      expect(window.location.pathname).toBe("/games/spin-wheel");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("opens the matching game when a Hero game card is tapped", () => {
    render(<App />);

    const hero = screen.getByRole("region", { name: "เลือกเกม" });
    fireEvent.click(within(hero).getAllByRole("button", { name: "เปิดเกม Spin Wheel" })[0]);

    expect(screen.getByRole("heading", { name: "ใส่ตัวเลือกของวงนี้" })).toBeTruthy();
  });

  it("waits for manual scrolling to settle before recentering at the start of the loop", () => {
    render(<App />);

    const hero = screen.getByRole("region", { name: "เลือกเกม" });
    const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
    const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
    const slides = Array.from(track.children) as HTMLElement[];

    Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
    Object.defineProperty(strip, "scrollLeft", { configurable: true, writable: true, value: 0 });
    setHeroSlideOffsets(slides, 400);

    fireEvent.scroll(strip);

    // A scroll event during a gesture must not reset the track immediately.
    expect(strip.scrollLeft).toBe(0);

    fireEvent(strip, new Event("scrollend"));

    expect(strip.scrollLeft).toBe(games.length * 400);
  });

  it("preserves the active game when manual scrolling settles at the end of the loop", () => {
    render(<App />);

    const hero = screen.getByRole("region", { name: "เลือกเกม" });
    const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
    const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
    const slides = Array.from(track.children) as HTMLElement[];

    const endLoopOffset = (games.length * 2 + 2) * 400;
    Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
    Object.defineProperty(strip, "scrollLeft", {
      configurable: true,
      writable: true,
      value: endLoopOffset,
    });
    setHeroSlideOffsets(slides, 400);

    fireEvent.scroll(strip);

    expect(strip.scrollLeft).toBe(endLoopOffset);

    fireEvent(strip, new Event("scrollend"));

    expect(strip.scrollLeft).toBe((games.length + 2) * 400);
  });

  it("uses a long, resettable inactivity fallback only when scrollend is unavailable", () => {
    const restoreNativeScrollEnd = disableNativeScrollEnd();
    vi.useFakeTimers();

    try {
      render(<App />);

      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
      const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
      const slides = Array.from(track.children) as HTMLElement[];

      expect("onscrollend" in strip).toBe(false);
      Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
      Object.defineProperty(strip, "scrollLeft", { configurable: true, writable: true, value: 0 });
      setHeroSlideOffsets(slides, 400);

      fireEvent.scroll(strip);
      expect(strip.scrollLeft).toBe(0);

      // A short quiet gap during momentum must not trigger the loop reset.
      act(() => {
        vi.advanceTimersByTime(250);
      });
      expect(strip.scrollLeft).toBe(0);

      // A later scroll event restarts the full inactivity window.
      fireEvent.scroll(strip);
      act(() => {
        vi.advanceTimersByTime(700);
      });
      expect(strip.scrollLeft).toBe(0);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(strip.scrollLeft).toBe(games.length * 400);
    } finally {
      vi.useRealTimers();
      restoreNativeScrollEnd();
    }
  });

  it("uses native scrollend without scheduling a fallback timer when supported", () => {
    const prototype = HTMLDivElement.prototype;
    const originalDescriptor = Object.getOwnPropertyDescriptor(prototype, "onscrollend");
    Object.defineProperty(prototype, "onscrollend", {
      configurable: true,
      value: null,
    });
    vi.useFakeTimers();

    try {
      render(<App />);

      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
      const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
      const slides = Array.from(track.children) as HTMLElement[];

      Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
      Object.defineProperty(strip, "scrollLeft", { configurable: true, writable: true, value: 0 });
      setHeroSlideOffsets(slides, 400);

      fireEvent.scroll(strip);

      act(() => {
        vi.advanceTimersByTime(1600);
      });
      expect(strip.scrollLeft).toBe(0);

      fireEvent(strip, new Event("scrollend"));
      expect(strip.scrollLeft).toBe(games.length * 400);
    } finally {
      vi.useRealTimers();
      if (originalDescriptor) {
        Object.defineProperty(prototype, "onscrollend", originalDescriptor);
      } else {
        Reflect.deleteProperty(prototype, "onscrollend");
      }
    }
  });

  it("does not recenter under an active touch and retries after touch-end", () => {
    const restoreNativeScrollEnd = disableNativeScrollEnd();
    vi.useFakeTimers();

    try {
      render(<App />);

      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
      const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
      const slides = Array.from(track.children) as HTMLElement[];

      expect("onscrollend" in strip).toBe(false);
      Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
      Object.defineProperty(strip, "scrollLeft", { configurable: true, writable: true, value: 0 });
      setHeroSlideOffsets(slides, 400);

      fireEvent.touchStart(hero);
      fireEvent.scroll(strip);
      fireEvent(strip, new Event("scrollend"));

      act(() => {
        vi.advanceTimersByTime(1600);
      });
      expect(strip.scrollLeft).toBe(0);

      fireEvent.touchEnd(hero);

      act(() => {
        vi.advanceTimersByTime(800);
      });

      expect(strip.scrollLeft).toBe(games.length * 400);
    } finally {
      vi.useRealTimers();
      restoreNativeScrollEnd();
    }
  });

  it("automatically advances the Hero strip one card at a time", () => {
    vi.useFakeTimers();

    try {
      render(<App />);
      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
      const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
      const slides = Array.from(track.children) as HTMLElement[];
      const scrollTo = vi.fn();

      Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
      setHeroSlideOffsets(slides, 400);
      Object.defineProperty(strip, "scrollTo", { configurable: true, value: scrollTo });

      act(() => {
        vi.advanceTimersByTime(5200);
      });

      expect(scrollTo).toHaveBeenCalledWith({
        left: (games.length + 1) * 400,
        behavior: "smooth",
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("pauses Hero autoplay while the background carousel is hovered", () => {
    vi.useFakeTimers();

    try {
      render(<App />);
      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
      const track = strip.querySelector(".hero-game-track") as HTMLDivElement;
      const slides = Array.from(track.children) as HTMLElement[];
      const scrollTo = vi.fn();

      Object.defineProperty(strip, "clientWidth", { configurable: true, value: 400 });
      setHeroSlideOffsets(slides, 400);
      Object.defineProperty(strip, "scrollTo", { configurable: true, value: scrollTo });

      fireEvent.mouseEnter(hero);
      act(() => {
        vi.advanceTimersByTime(5200);
      });
      expect(scrollTo).not.toHaveBeenCalled();

      fireEvent.mouseLeave(hero);
      act(() => {
        vi.advanceTimersByTime(5200);
      });
      expect(scrollTo).toHaveBeenCalledWith({
        left: (games.length + 1) * 400,
        behavior: "smooth",
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("disables Hero autoplay when reduced motion is requested", () => {
    const originalMatchMedia = window.matchMedia;
    const matchMediaMock = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: matchMediaMock,
    });
    vi.useFakeTimers();

    try {
      render(<App />);
      const hero = screen.getByRole("region", { name: "เลือกเกม" });
      const strip = hero.querySelector(".hero-game-strip") as HTMLDivElement;
      const scrollTo = vi.fn();
      Object.defineProperty(strip, "scrollTo", { configurable: true, value: scrollTo });

      act(() => {
        vi.advanceTimersByTime(10_400);
      });

      expect(scrollTo).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        value: originalMatchMedia,
      });
    }
  });

  it("shows distinct King's Cup card and Spin Wheel cover artwork", () => {
    render(<App />);

    const kingsCup = getGameLaunchButton("King's Cup");
    const playingCard = kingsCup.querySelector(".game-card-cover--playing-card");
    expect(playingCard).toBeTruthy();
    expect(playingCard?.getAttribute("aria-hidden")).toBe("true");
    expect(playingCard?.querySelector(".game-cover__card-face")).toBeTruthy();
    expect(playingCard?.querySelector(".game-cover__crown")).toBeTruthy();

    const spinWheel = getGameLaunchButton("Spin Wheel");
    const wheelArtwork = spinWheel.querySelector(".game-card-cover--spinning-wheel");
    expect(wheelArtwork).toBeTruthy();
    expect(wheelArtwork?.getAttribute("aria-hidden")).toBe("true");
    expect(wheelArtwork?.querySelectorAll(".game-cover__segment")).toHaveLength(8);
    expect(wheelArtwork?.querySelector(".game-cover__hub")).toBeTruthy();
    expect(wheelArtwork?.querySelector(".game-cover__pointer")).toBeTruthy();
    expect(playingCard?.querySelector(".game-cover__segment")).toBeNull();

    const fingerPicker = getGameLaunchButton("Finger Picker");
    const fingerArtwork = fingerPicker.querySelector(".game-card-cover--finger-picker");
    expect(fingerArtwork).toBeTruthy();
    expect(fingerArtwork?.getAttribute("aria-hidden")).toBe("true");
    expect(fingerArtwork?.querySelector(".game-cover__finger-picker-selected")).toBeTruthy();
    expect(fingerArtwork?.querySelector(".game-cover__finger-picker-diamond")).toBeTruthy();
    expect(fingerArtwork?.querySelector(".game-cover__segment")).toBeNull();
  });

  it("uses shared SVG icons on the home and Spin Wheel setup screens", () => {
    render(<App />);
    const gameCard = getGameLaunchButton("Spin Wheel");
    expect(gameCard.querySelector(".game-card-action svg")).toBeTruthy();

    fireEvent.click(gameCard);
    const backButton = screen.getByRole("button", { name: "กลับหน้าแรก" });
    expect(backButton.querySelector("svg")).toBeTruthy();
    expect(document.querySelector(".spin-wheel-add-button svg")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "ใส่ตัวเลือกของวงนี้" })).toBeTruthy();
  });

  it("opens Finger Picker from Home and uses the shared exit confirmation", () => {
    render(<App />);

    fireEvent.click(getGameLaunchButton("Finger Picker"));

    expect(window.location.pathname).toBe("/games/finger-picker");
    expect(screen.getByRole("heading", { name: "Finger Picker" })).toBeTruthy();
    const mobileStatus = document.querySelector(
      ".finger-picker-mobile-status .finger-picker-status-copy",
    );
    expect(mobileStatus?.textContent).toBe("จิ้มพร้อมกัน แล้วกดค้างไว้");
    expect(document.querySelector(".finger-picker-surface")).toBeTruthy();
    expect(document.querySelector(".finger-picker-topbar .game-topbar-brand svg")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "อยู่ต่อ" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(window.location.pathname).toBe("/games/finger-picker");
    expect(screen.getByRole("heading", { name: "Finger Picker" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    const confirmDialog = screen.getByRole("alertdialog");
    fireEvent.click(within(confirmDialog).getByRole("button", { name: "กลับหน้าแรก" }));
    expect(window.location.pathname).toBe("/");
    expect(screen.getByRole("heading", { name: "คืนนี้เล่นอะไรดี?" })).toBeTruthy();
  });

  it("opens King's Cup and reveals by interacting with the card itself", () => {
    render(<App />);
    fireEvent.click(getGameLaunchButton("King's Cup"));

    const faceDownCard = screen.getByRole("button", { name: /ไพ่คว่ำ/ });
    expect(faceDownCard).toBeTruthy();
    expect(screen.queryByRole("button", { name: /จั่วไพ่/ })).toBeNull();

    fireEvent.click(faceDownCard);
    expect(screen.getByText("1 / 52")).toBeTruthy();
    expect(screen.getByText(/แตะหรือปัดขึ้นบนไพ่เพื่อเก็บใบนี้/)).toBeTruthy();
  });

  it("requires two valid unique entries before opening the wheel", () => {
    render(<App />);
    fireEvent.click(getGameLaunchButton("Spin Wheel"));
    const continueButton = screen.getByRole("button", { name: "ไปที่วงล้อ" });
    expect((continueButton as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    expect((continueButton as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));

    fireEvent.change(screen.getByLabelText("01"), { target: { value: "ดื่มน้ำ" } });
    fireEvent.change(screen.getByLabelText("02"), { target: { value: "รอดตัว" } });
    expect((continueButton as HTMLButtonElement).disabled).toBe(false);

    fireEvent.click(continueButton);
    expect(screen.getByRole("button", { name: "แตะตรงกลางเพื่อหมุนวงล้อ" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "แก้ตัวเลือก" })).toBeTruthy();
  });

  it("previews and appends multiple pasted tasks while preserving the manual editor", () => {
    render(<App />);
    fireEvent.click(getGameLaunchButton("Spin Wheel"));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    fireEvent.change(screen.getByLabelText("01"), { target: { value: "หนึ่ง" } });
    fireEvent.change(screen.getByLabelText("02"), { target: { value: "สอง" } });

    fireEvent.change(screen.getByLabelText("วางภารกิจของวงนี้"), {
      target: { value: "1. สาม\n\n- สี่" },
    });
    fireEvent.click(screen.getByRole("button", { name: "ตรวจและแยกรายการ" }));

    expect(screen.getByRole("heading", { name: "รายการที่แยกได้" })).toBeTruthy();
    expect((screen.getByLabelText("ภารกิจใหม่ 1") as HTMLInputElement).value).toBe("สาม");
    expect((screen.getByLabelText("ภารกิจใหม่ 2") as HTMLInputElement).value).toBe("สี่");
    expect(screen.getByRole("button", { name: "นำเข้า 2 รายการ" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "นำเข้า 2 รายการ" }));
    expect((screen.getByLabelText("01") as HTMLInputElement).value).toBe("หนึ่ง");
    expect((screen.getByLabelText("02") as HTMLInputElement).value).toBe("สอง");
    expect((screen.getByLabelText("03") as HTMLInputElement).value).toBe("สาม");
    expect((screen.getByLabelText("04") as HTMLInputElement).value).toBe("สี่");
  });

  it("marks duplicates in bulk preview and allows correction before import", () => {
    render(<App />);
    fireEvent.click(getGameLaunchButton("Spin Wheel"));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    fireEvent.change(screen.getByLabelText("01"), { target: { value: "หนึ่ง" } });
    fireEvent.change(screen.getByLabelText("02"), { target: { value: "สอง" } });

    fireEvent.change(screen.getByLabelText("วางภารกิจของวงนี้"), {
      target: { value: "หนึ่ง\nสาม" },
    });
    fireEvent.click(screen.getByRole("button", { name: "ตรวจและแยกรายการ" }));

    expect(screen.getByText("ตัวเลือกนี้ซ้ำกับรายการก่อนหน้า")).toBeTruthy();
    expect(
      (screen.getByRole("button", { name: "นำเข้า 2 รายการ" }) as HTMLButtonElement).disabled,
    ).toBe(true);

    fireEvent.change(screen.getByLabelText("ภารกิจใหม่ 1"), { target: { value: "ใหม่" } });
    expect(
      (screen.getByRole("button", { name: "นำเข้า 2 รายการ" }) as HTMLButtonElement).disabled,
    ).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "นำเข้า 2 รายการ" }));

    expect((screen.getByLabelText("03") as HTMLInputElement).value).toBe("ใหม่");
    expect((screen.getByLabelText("04") as HTMLInputElement).value).toBe("สาม");
  });

  it("can replace the existing list only after preview confirmation", () => {
    render(<App />);
    fireEvent.click(getGameLaunchButton("Spin Wheel"));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    fireEvent.change(screen.getByLabelText("01"), { target: { value: "เดิมหนึ่ง" } });
    fireEvent.change(screen.getByLabelText("02"), { target: { value: "เดิมสอง" } });

    fireEvent.change(screen.getByLabelText("วางภารกิจของวงนี้"), {
      target: { value: "ใหม่หนึ่ง\nใหม่สอง" },
    });
    fireEvent.click(screen.getByRole("button", { name: "ตรวจและแยกรายการ" }));
    fireEvent.click(screen.getByLabelText("แทนที่ทั้งหมด"));

    expect((screen.getByLabelText("01") as HTMLInputElement).value).toBe("เดิมหนึ่ง");
    fireEvent.click(screen.getByRole("button", { name: "นำเข้า 2 รายการ" }));
    expect((screen.getByLabelText("01") as HTMLInputElement).value).toBe("ใหม่หนึ่ง");
    expect((screen.getByLabelText("02") as HTMLInputElement).value).toBe("ใหม่สอง");
  });

  it("waits one second after the wheel stops before revealing the selected result", () => {
    vi.useFakeTimers();

    try {
      render(<App />);
      fireEvent.click(getGameLaunchButton("Spin Wheel"));
      fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
      fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
      fireEvent.change(screen.getByLabelText("01"), { target: { value: "หนึ่ง" } });
      fireEvent.change(screen.getByLabelText("02"), { target: { value: "สอง" } });
      fireEvent.click(screen.getByRole("button", { name: "ไปที่วงล้อ" }));

      const spinButton = screen.getByRole("button", { name: "แตะตรงกลางเพื่อหมุนวงล้อ" });
      fireEvent.click(spinButton);
      expect((spinButton as HTMLButtonElement).disabled).toBe(true);

      const rotor = document.querySelector(".spin-wheel-rotor");
      expect(rotor).toBeTruthy();
      fireEvent.transitionEnd(rotor as Element, { propertyName: "transform" });

      const pendingButton = screen.getByRole("button", { name: "วงล้อหยุดแล้ว กำลังรอเฉลย" });
      expect((pendingButton as HTMLButtonElement).disabled).toBe(true);
      expect(pendingButton.textContent).toContain("กำลังเฉลย");
      expect((screen.getByRole("button", { name: "แก้ตัวเลือก" }) as HTMLButtonElement).disabled).toBe(
        true,
      );

      act(() => {
        vi.advanceTimersByTime(RESULT_REVEAL_DELAY_MS - 1);
      });
      expect(screen.getByRole("button", { name: "วงล้อหยุดแล้ว กำลังรอเฉลย" })).toBeTruthy();

      act(() => {
        vi.advanceTimersByTime(1);
      });

      const resultButton = screen.getByRole("button", { name: /ผลลัพธ์ .*แตะเพื่อหมุนอีกครั้ง/ });
      expect((resultButton as HTMLButtonElement).disabled).toBe(false);
      expect(resultButton.textContent).toMatch(/หนึ่ง|สอง/);
      expect((screen.getByRole("button", { name: "แก้ตัวเลือก" }) as HTMLButtonElement).disabled).toBe(
        false,
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("returns to setup to edit entries without losing the current list", () => {
    render(<App />);
    fireEvent.click(getGameLaunchButton("Spin Wheel"));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    fireEvent.click(screen.getByRole("button", { name: "เพิ่มตัวเลือก" }));
    fireEvent.change(screen.getByLabelText("01"), { target: { value: "หนึ่ง" } });
    fireEvent.change(screen.getByLabelText("02"), { target: { value: "สอง" } });
    fireEvent.click(screen.getByRole("button", { name: "ไปที่วงล้อ" }));
    fireEvent.click(screen.getByRole("button", { name: "แก้ตัวเลือก" }));

    expect((screen.getByLabelText("01") as HTMLInputElement).value).toBe("หนึ่ง");
    expect((screen.getByLabelText("02") as HTMLInputElement).value).toBe("สอง");
  });

  it("asks before leaving the Spin Wheel and supports cancelling", () => {
    render(<App />);
    fireEvent.click(getGameLaunchButton("Spin Wheel"));
    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "อยู่ต่อ" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "ใส่ตัวเลือกของวงนี้" })).toBeTruthy();
  });

  it("returns home after explicit confirmation from Spin Wheel", () => {
    render(<App />);
    fireEvent.click(getGameLaunchButton("Spin Wheel"));
    fireEvent.click(screen.getByRole("button", { name: "กลับหน้าแรก" }));
    const dialog = screen.getByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "กลับหน้าแรก" }));
    expect(screen.getByRole("heading", { name: "คืนนี้เล่นอะไรดี?" })).toBeTruthy();
  });

  it("opens Home settings and shares the sound preference with Spin Wheel", () => {
    render(<App />);

    const settingsButton = screen.getByRole("button", { name: "เปิดการตั้งค่า" });
    expect(settingsButton).toBeTruthy();
    expect(settingsButton.querySelector("svg")).toBeTruthy();

    fireEvent.click(settingsButton);
    const dialog = screen.getByRole("dialog", { name: "ตั้งค่า" });
    expect(within(dialog).getAllByRole("switch")).toHaveLength(1);

    const closeButton = within(dialog).getByRole("button", { name: "ปิดการตั้งค่า" });
    const soundSwitch = within(dialog).getByRole("switch", { name: "เสียงเกม" });
    expect(document.activeElement).toBe(closeButton);
    fireEvent.keyDown(closeButton, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(soundSwitch);
    fireEvent.keyDown(soundSwitch, { key: "Tab" });
    expect(document.activeElement).toBe(closeButton);
    expect(soundSwitch.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(soundSwitch);
    expect(soundSwitch.getAttribute("aria-checked")).toBe("false");
    expect(
      JSON.parse(window.localStorage.getItem("1z.feedback.preferences.v1") ?? "{}"),
    ).toMatchObject({ soundEnabled: false });

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "ตั้งค่า" })).toBeNull();
    expect(document.activeElement).toBe(settingsButton);

    fireEvent.click(getGameLaunchButton("Spin Wheel"));
    expect(screen.getByRole("button", { name: "เปิดเสียงเกม" })).toBeTruthy();
  });

  it("shows haptics as unsupported on browsers without the Vibration API", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "เปิดการตั้งค่า" }));

    const dialog = screen.getByRole("dialog", { name: "ตั้งค่า" });
    expect(within(dialog).getByText("ไม่รองรับบนอุปกรณ์นี้")).toBeTruthy();
    expect(within(dialog).getByText("เบราว์เซอร์นี้ไม่รองรับแรงสั่นผ่านเว็บ")).toBeTruthy();
  });

  it("allows supported haptics to be changed and saved from Home settings", () => {
    Object.defineProperty(navigator, "vibrate", {
      configurable: true,
      value: vi.fn().mockReturnValue(true),
    });

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "เปิดการตั้งค่า" }));

    const dialog = screen.getByRole("dialog", { name: "ตั้งค่า" });
    const hapticsSwitch = within(dialog).getByRole("switch", { name: "แรงสั่น" });
    expect(hapticsSwitch.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(hapticsSwitch);
    expect(hapticsSwitch.getAttribute("aria-checked")).toBe("false");
    expect(
      JSON.parse(window.localStorage.getItem("1z.feedback.preferences.v1") ?? "{}"),
    ).toMatchObject({ hapticsEnabled: false });
  });
});
