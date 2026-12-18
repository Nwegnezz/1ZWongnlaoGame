import { describe, expect, it } from "vitest";
import { CARD_RANKS, CARD_SUITS, createOrderedDeck, shuffleDeck } from "./deck";

describe("King's Cup deck", () => {
  it("creates exactly 52 unique cards with 13 ranks in each of 4 suits", () => {
    const deck = createOrderedDeck();

    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((card) => card.id)).size).toBe(52);
    expect(new Set(deck.map((card) => card.rank)).size).toBe(13);
    expect(new Set(deck.map((card) => card.suit)).size).toBe(4);

    for (const suit of CARD_SUITS) {
      expect(deck.filter((card) => card.suit === suit)).toHaveLength(CARD_RANKS.length);
    }
  });

  it("shuffles without adding, losing, or mutating cards", () => {
    const ordered = createOrderedDeck();
    const shuffled = shuffleDeck(ordered, () => 0);

    expect(shuffled).toHaveLength(52);
    expect(new Set(shuffled.map((card) => card.id))).toEqual(new Set(ordered.map((card) => card.id)));
    expect(shuffled.map((card) => card.id)).not.toEqual(ordered.map((card) => card.id));
    expect(ordered.map((card) => card.id)).toEqual(createOrderedDeck().map((card) => card.id));
  });
});
