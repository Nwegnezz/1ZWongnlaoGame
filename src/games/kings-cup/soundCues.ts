import type { KingsCupSession } from "./session";

export type KingsCupRevealCue = "card-flip" | "final-king";

/**
 * Returns a cue only when the next player action will reveal a card.
 * Collecting an already revealed card, finishing, and an exhausted deck stay silent.
 */
export function getKingsCupRevealCue(
  session: Pick<KingsCupSession, "stage" | "deck" | "drawnCardIds" | "kingCount">,
): KingsCupRevealCue | null {
  if (session.stage !== "ready") return null;

  const nextCard = session.deck[session.drawnCardIds.length];
  if (!nextCard) return null;

  return nextCard.rank === "K" && session.kingCount === 3 ? "final-king" : "card-flip";
}
