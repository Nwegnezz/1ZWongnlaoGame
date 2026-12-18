import { CARD_RANKS, CARD_SUITS, createOrderedDeck, shuffleDeck, type CardRank, type PlayingCard } from "./deck";

export const KINGS_CUP_SESSION_VERSION = 1 as const;
export type GameStage = "ready" | "revealed" | "finished";

export type ActiveRules = {
  thumbMasterCardId: string | null;
  buddyCardId: string | null;
  houseRuleCardId: string | null;
};

export type KingsCupSession = {
  version: typeof KINGS_CUP_SESSION_VERSION;
  deck: PlayingCard[];
  drawnCardIds: string[];
  currentCardId: string | null;
  kingCount: number;
  stage: GameStage;
  activeRules: ActiveRules;
};

export function createKingsCupSession(random: () => number = Math.random): KingsCupSession {
  return {
    version: KINGS_CUP_SESSION_VERSION,
    deck: shuffleDeck(createOrderedDeck(), random),
    drawnCardIds: [],
    currentCardId: null,
    kingCount: 0,
    stage: "ready",
    activeRules: {
      thumbMasterCardId: null,
      buddyCardId: null,
      houseRuleCardId: null,
    },
  };
}

function findCard(deck: readonly PlayingCard[], cardId: string): PlayingCard | undefined {
  return deck.find((card) => card.id === cardId);
}

export function drawNextCard(session: KingsCupSession): KingsCupSession {
  if (session.stage !== "ready") return session;

  const nextCard = session.deck[session.drawnCardIds.length];
  if (!nextCard) return { ...session, stage: "finished" };

  const drawnCardIds = [...session.drawnCardIds, nextCard.id];
  const kingCount = nextCard.rank === "K" ? session.kingCount + 1 : session.kingCount;
  const activeRules = { ...session.activeRules };

  if (nextCard.rank === "5") activeRules.thumbMasterCardId = nextCard.id;
  if (nextCard.rank === "8") activeRules.buddyCardId = nextCard.id;
  if (nextCard.rank === "Q") activeRules.houseRuleCardId = nextCard.id;

  const isFinalKing = nextCard.rank === "K" && kingCount === 4;
  const isLastCard = drawnCardIds.length === 52;

  return {
    ...session,
    drawnCardIds,
    currentCardId: nextCard.id,
    kingCount,
    activeRules,
    stage: isFinalKing || isLastCard ? "finished" : "revealed",
  };
}

export function advanceAfterReveal(session: KingsCupSession): KingsCupSession {
  if (session.stage !== "revealed") return session;
  return { ...session, currentCardId: null, stage: "ready" };
}

export function getCurrentCard(session: KingsCupSession): PlayingCard | null {
  if (!session.currentCardId) return null;
  return findCard(session.deck, session.currentCardId) ?? null;
}

function isCard(value: unknown): value is PlayingCard {
  if (typeof value !== "object" || value === null) return false;
  const card = value as Partial<PlayingCard>;
  return (
    typeof card.id === "string" &&
    typeof card.rank === "string" &&
    CARD_RANKS.includes(card.rank as CardRank) &&
    typeof card.suit === "string" &&
    CARD_SUITS.includes(card.suit as (typeof CARD_SUITS)[number]) &&
    card.id === \`\${card.rank}-\${card.suit}\`
  );
}

export function isValidKingsCupSession(value: unknown): value is KingsCupSession {
  if (typeof value !== "object" || value === null) return false;

  const candidate = value as Partial<KingsCupSession>;
  const validStages: string[] = ["ready", "revealed", "finished"];
  if (
    candidate.version !== KINGS_CUP_SESSION_VERSION ||
    !Array.isArray(candidate.deck) ||
    !Array.isArray(candidate.drawnCardIds) ||
    !candidate.drawnCardIds.every((id) => typeof id === "string") ||
    typeof candidate.stage !== "string" ||
    !validStages.includes(candidate.stage) ||
    !Number.isInteger(candidate.kingCount) ||
    typeof candidate.activeRules !== "object" ||
    candidate.activeRules === null
  ) {
    return false;
  }

  if (candidate.deck.length !== 52 || !candidate.deck.every(isCard)) return false;

  const expectedIds = new Set(createOrderedDeck().map((card) => card.id));
  const deckIds = candidate.deck.map((card) => card.id);
  if (new Set(deckIds).size !== 52 || deckIds.some((id) => !expectedIds.has(id))) return false;

  const drawnIds = candidate.drawnCardIds;
  if (drawnIds.length > 52 || drawnIds.some((id, index) => id !== deckIds[index])) return false;

  const drawnCards = candidate.deck.slice(0, drawnIds.length);
  const actualKingCount = drawnCards.filter((card) => card.rank === "K").length;
  if (candidate.kingCount !== actualKingCount) return false;

  const lastCard = drawnCards.at(-1);
  if (candidate.stage === "ready" && (candidate.currentCardId !== null || drawnIds.length >= 52)) return false;
  if (
    candidate.stage === "revealed" &&
    (!lastCard || candidate.currentCardId !== lastCard.id || (lastCard.rank === "K" && actualKingCount === 4) || drawnIds.length >= 52)
  ) {
    return false;
  }
  if (
    candidate.stage === "finished" &&
    (!lastCard || candidate.currentCardId !== lastCard.id || (drawnIds.length < 52 && !(lastCard.rank === "K" && actualKingCount === 4)))
  ) {
    return false;
  }

  const activeRules = candidate.activeRules as Partial<ActiveRules>;
  const activeRuleRanks: Array<[keyof ActiveRules, CardRank]> = [
    ["thumbMasterCardId", "5"],
    ["buddyCardId", "8"],
    ["houseRuleCardId", "Q"],
  ];

  return activeRuleRanks.every(([key, rank]) => {
    const id = activeRules[key];
    if (id === null) return true;
    if (typeof id !== "string" || !drawnIds.includes(id)) return false;
    return findCard(candidate.deck as PlayingCard[], id)?.rank === rank;
  });
}
