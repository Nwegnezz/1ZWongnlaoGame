import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  isGameHapticsSupported,
  playCardFlip as synthesizeCardFlip,
  playClick as synthesizeClick,
  playCountdown as synthesizeCountdown,
  playFinalKing as synthesizeFinalKing,
  playPunishment as synthesizePunishment,
  playWheelTick as synthesizeWheelTick,
  playWin as synthesizeWin,
  setMuted,
  triggerGameHaptic,
  unlockAudio as unlockSynthAudio,
} from "./feedbackEngine";
import {
  readFeedbackPreferences,
  writeFeedbackPreferences,
  type FeedbackPreferences,
} from "./feedbackPreferences";

type GameFeedbackContextValue = FeedbackPreferences & {
  hapticsSupported: boolean;
  toggleSound: () => void;
  toggleHaptics: () => void;
  unlockAudio: () => Promise<boolean>;
  playClick: () => void;
  playCardFlip: () => void;
  playFinalKing: () => void;
  playWheelTick: (speedRatio: number) => void;
  playCountdown: (isUrgent: boolean) => void;
  playWin: () => void;
  playPunishment: () => void;
  triggerHaptic: (pattern: VibratePattern) => boolean;
};

const fallbackValue: GameFeedbackContextValue = {
  soundEnabled: true,
  hapticsEnabled: true,
  hapticsSupported: false,
  toggleSound: () => undefined,
  toggleHaptics: () => undefined,
  unlockAudio: () => Promise.resolve(false),
  playClick: () => undefined,
  playCardFlip: () => undefined,
  playFinalKing: () => undefined,
  playWheelTick: () => undefined,
  playCountdown: () => undefined,
  playWin: () => undefined,
  playPunishment: () => undefined,
  triggerHaptic: () => false,
};

const GameFeedbackContext = createContext<GameFeedbackContextValue>(fallbackValue);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<FeedbackPreferences>(readFeedbackPreferences);
  const preferencesRef = useRef(preferences);
  preferencesRef.current = preferences;

  useEffect(() => {
    writeFeedbackPreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    setMuted(!preferences.soundEnabled);
  }, [preferences.soundEnabled]);

  const toggleSound = useCallback(() => {
    const nextSoundEnabled = !preferencesRef.current.soundEnabled;
    setMuted(!nextSoundEnabled);
    setPreferences((current) => ({ ...current, soundEnabled: nextSoundEnabled }));
  }, []);

  const toggleHaptics = useCallback(() => {
    if (!isGameHapticsSupported()) return;
    setPreferences((current) => ({ ...current, hapticsEnabled: !current.hapticsEnabled }));
  }, []);

  const unlockAudio = useCallback(
    () => (preferencesRef.current.soundEnabled ? unlockSynthAudio() : Promise.resolve(false)),
    [],
  );

  const playClick = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeClick();
  }, []);

  const playCardFlip = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeCardFlip();
  }, []);

  const playFinalKing = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeFinalKing();
  }, []);

  const playWheelTick = useCallback((speedRatio: number) => {
    if (preferencesRef.current.soundEnabled) synthesizeWheelTick(speedRatio);
  }, []);

  const playCountdown = useCallback((isUrgent: boolean) => {
    if (preferencesRef.current.soundEnabled) synthesizeCountdown(isUrgent);
  }, []);

  const playWin = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeWin();
  }, []);

  const playPunishment = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizePunishment();
  }, []);

  const triggerHaptic = useCallback((pattern: VibratePattern) => {
    if (!preferencesRef.current.hapticsEnabled) return false;
    return triggerGameHaptic(pattern);
  }, []);

  const value = useMemo<GameFeedbackContextValue>(
    () => ({
      ...preferences,
      hapticsSupported: isGameHapticsSupported(),
      toggleSound,
      toggleHaptics,
      unlockAudio,
      playClick,
      playCardFlip,
      playFinalKing,
      playWheelTick,
      playCountdown,
      playWin,
      playPunishment,
      triggerHaptic,
    }),
    [
      preferences,
      toggleSound,
      toggleHaptics,
      unlockAudio,
      playClick,
      playCardFlip,
      playFinalKing,
      playWheelTick,
      playCountdown,
      playWin,
      playPunishment,
      triggerHaptic,
    ],
  );

  return <GameFeedbackContext.Provider value={value}>{children}</GameFeedbackContext.Provider>;
}

export function useGameFeedback(): GameFeedbackContextValue {
  return useContext(GameFeedbackContext);
}
