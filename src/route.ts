import type { GameId } from "./data/games";

export type AppRoute =
  | { page: "home" }
  | { page: "music-spike" }
  | { page: "music-library" }
  | { page: "game"; gameId: GameId };

export function parseRoute(pathname: string): AppRoute {
  if (pathname === "/__spikes/music-audio" || pathname === "/__spikes/music-audio/") {
    return { page: "music-spike" };
  }
  if (pathname === "/music/library" || pathname === "/music/library/") {
    return { page: "music-library" };
  }
  const match = pathname.match(
    /^\/games\/(kings-cup|spin-wheel|finger-picker|drinking-dice|croc-dentist)\/?$/,
  );
  if (
    match?.[1] === "kings-cup" ||
    match?.[1] === "spin-wheel" ||
    match?.[1] === "finger-picker" ||
    match?.[1] === "drinking-dice" ||
    match?.[1] === "croc-dentist"
  ) {
    return { page: "game", gameId: match[1] };
  }
  return { page: "home" };
}

export function gamePath(gameId: GameId): string {
  return `/games/${gameId}`;
}
