import { describe, expect, it } from "vitest";
import { createOrderedDeck } from "./deck";
import { createKingsCupSession, type KingsCupSession } from "./session";
import { getKingsCupRevealCue } from "./soundCues";

function sessionWithNextKing(kingCount: number): KingsCupSession {
  const orderedDeck = createOrderedDeck();
  const kings = orderedDeck.filter((card) => card.rank === "K");
  const nextKing = kings[kingCount];
  if (!nextKing) throw new Error("Required King card was not found");

  const drawnKings = kings.slice(0, kingCount);
  const usedIds = new Set([...drawnKings, nextKing].map((card) => card.id));
  const deck = [...drawnKings, nextKing, ...orderedDeck.filter((card) => !usedIds.has(card.id))];

  return {
    ...createKingsCupSession(),
    deck,
    drawnCardIds: drawnKings.map((card) => card.id),
    kingCount,
    stage: "ready",
    currentCardId: null,
  };
}

describe("King's Cup reveal sound mapping", () => {
  it("uses the ordinary card-flip cue for King one through three", () => {
    for (const kingCount of [0, 1, 2]) {
      expect(getKingsCupRevealCue(sessionWithNextKing(kingCount))).toBe("card-flip");
    }
  });

  it("uses the dedicated final cue only for the fourth King", () => {
    expect(getKingsCupRevealCue(sessionWithNextKing(3))).toBe("final-king");
  });

  it("uses the card-flip cue for an ordinary card", () => {
    const session = createKingsCupSession(() => 0);
    expect(getKingsCupRevealCue(session)).toBe("card-flip");
  });

  it("stays silent when collecting a revealed card or after the game has finished", () => {
    const session = sessionWithNextKing(3);
    expect(getKingsCupRevealCue({ ...session, stage: "revealed" })).toBeNull();
    expect(getKingsCupRevealCue({ ...session, stage: "finished" })).toBeNull();
  });

  it("stays silent when there is no next card to reveal", () => {
    const session = createKingsCupSession();
    expect(
      getKingsCupRevealCue({
        ...session,
        drawnCardIds: session.deck.map((card) => card.id),
        kingCount: 4,
      }),
    ).toBeNull();
  });
});
