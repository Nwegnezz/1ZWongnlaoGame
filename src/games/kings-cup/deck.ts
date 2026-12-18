export const CARD_SUITS = ["spades", "hearts", "diamonds", "clubs"] as const;
export const CARD_RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] as const;

export type CardSuit = (typeof CARD_SUITS)[number];
export type CardRank = (typeof CARD_RANKS)[number];

export type PlayingCard = {
  id: string;
  rank: CardRank;
  suit: CardSuit;
};

export function createOrderedDeck(): PlayingCard[] {
  return CARD_SUITS.flatMap((suit) =>
    CARD_RANKS.map((rank) => ({
      id: \`\${rank}-\${suit}\`,
      rank,
      suit,
    })),
  );
}

export function shuffleDeck(
  cards: readonly PlayingCard[] = createOrderedDeck(),
  random: () => number = Math.random,
): PlayingCard[] {
  const shuffled = [...cards];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1));
    const safeIndex = Math.min(index, Math.max(0, randomIndex));
    [shuffled[index], shuffled[safeIndex]] = [shuffled[safeIndex], shuffled[index]];
  }

  return shuffled;
}
