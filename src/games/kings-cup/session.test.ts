import { describe, expect, it } from "vitest";
import { createOrderedDeck } from "./deck";
import { advanceAfterReveal, createKingsCupSession, drawNextCard, isValidKingsCupSession } from "./session";

describe("King's Cup session engine", () => {
  it("reveals one card at a time and never returns a drawn card to the deck", () => {
    let session = createKingsCupSession(() => 0);

    session = drawNextCard(session);
    expect(session.stage).toBe("revealed");
    expect(session.drawnCardIds).toHaveLength(1);

    const firstCardId = session.currentCardId;
    session = advanceAfterReveal(session);
    expect(session.stage).toBe("ready");
    expect(session.currentCardId).toBeNull();

    session = drawNextCard(session);
    expect(session.drawnCardIds).toHaveLength(2);
    expect(session.drawnCardIds[0]).toBe(firstCardId);
    expect(new Set(session.drawnCardIds).size).toBe(session.drawnCardIds.length);
  });

  it("ends immediately on the fourth King", () => {
    const orderedDeck = createOrderedDeck();
    const kings = orderedDeck.filter((card) => card.rank === "K");
    const otherCards = orderedDeck.filter((card) => card.rank !== "K");
    let session = { ...createKingsCupSession(), deck: [...kings, ...otherCards] };

    for (let king = 1; king <= 4; king += 1) {
      session = drawNextCard(session);
      expect(session.kingCount).toBe(king);
      if (king < 4) session = advanceAfterReveal(session);
    }

    expect(session.stage).toBe("finished");
    expect(session.currentCardId).toBe("K-clubs");
    expect(isValidKingsCupSession(session)).toBe(true);
  });

  it("replaces the active Thumb Master when another 5 is drawn", () => {
    const orderedDeck = createOrderedDeck();
    const five = orderedDeck.find((card) => card.id === "5-spades");
    const fiveAgain = orderedDeck.find((card) => card.id === "5-hearts");
    if (!five || !fiveAgain) throw new Error("Required test cards were not found in the ordered deck");
    const remaining = orderedDeck.filter((card) => card.id !== five.id && card.id !== fiveAgain.id);
    let session = { ...createKingsCupSession(), deck: [five, fiveAgain, ...remaining] };

    session = drawNextCard(session);
    expect(session.activeRules.thumbMasterCardId).toBe("5-spades");
    session = advanceAfterReveal(session);
    session = drawNextCard(session);
    expect(session.activeRules.thumbMasterCardId).toBe("5-hearts");
  });
});
