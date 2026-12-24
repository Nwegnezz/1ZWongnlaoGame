import { createKingsCupSession, isValidKingsCupSession, type KingsCupSession } from "./session";

export const KINGS_CUP_STORAGE_KEY = "1z:kings-cup:session:v1";

export function loadKingsCupSession(): KingsCupSession | null {
  try {
    const stored = window.localStorage.getItem(KINGS_CUP_STORAGE_KEY);
    if (!stored) return null;
    const parsed: unknown = JSON.parse(stored);
    return isValidKingsCupSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveKingsCupSession(session: KingsCupSession): void {
  try {
    window.localStorage.setItem(KINGS_CUP_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Keep the in-memory game playable when storage is unavailable or full.
  }
}

export function loadOrCreateKingsCupSession(): KingsCupSession {
  return loadKingsCupSession() ?? createKingsCupSession();
}
