import type { GameId } from "./data/games";

export type AppRoute =
  | { page: "home" }
  | { page: "game"; gameId: GameId };

export function parseRoute(pathname: string): AppRoute {
  const match = pathname.match(/^\/games\/(kings-cup|spin-wheel)\/?$/);
  if (match?.[1] === "kings-cup" || match?.[1] === "spin-wheel") {
    return { page: "game", gameId: match[1] };
  }
  return { page: "home" };
}

export function gamePath(gameId: GameId): string {
  return `/games/${gameId}`;
}
