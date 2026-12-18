import { useCallback, useEffect, useMemo, useState } from "react";
import { advanceAfterReveal, createKingsCupSession, drawNextCard, getCurrentCard, type KingsCupSession } from "./session";
import { loadOrCreateKingsCupSession, saveKingsCupSession } from "./storage";

export function useKingsCupGame() {
  const [session, setSession] = useState<KingsCupSession>(loadOrCreateKingsCupSession);

  useEffect(() => {
    saveKingsCupSession(session);
  }, [session]);

  const currentCard = useMemo(() => getCurrentCard(session), [session]);

  const activateCard = useCallback(() => {
    setSession((current) => {
      if (current.stage === "ready") return drawNextCard(current);
      if (current.stage === "revealed") return advanceAfterReveal(current);
      return current;
    });
  }, []);

  const startNewGame = useCallback(() => {
    setSession(createKingsCupSession());
  }, []);

  return {
    session,
    currentCard,
    activateCard,
    startNewGame,
    drawnCount: session.drawnCardIds.length,
    remainingCount: Math.max(0, 52 - session.drawnCardIds.length),
  };
}
