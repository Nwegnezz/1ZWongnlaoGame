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
  playClick as synthesizeClick,
  playCountdown as synthesizeCountdown,
  playFingerPickerCountdownStart as synthesizeFingerPickerCountdownStart,
  playFingerPickerCountdownTick as synthesizeFingerPickerCountdownTick,
  playFingerPickerSelectionLock as synthesizeFingerPickerSelectionLock,
  type FingerPickerCountdownNumber,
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
  playWheelTick: (speedRatio: number) => void;
  playCountdown: (isUrgent: boolean) => void;
  playFingerPickerCountdownStart: () => void;
  playFingerPickerCountdownTick: (count: FingerPickerCountdownNumber) => void;
  playFingerPickerSelectionLock: () => void;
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
  playWheelTick: () => undefined,
  playCountdown: () => undefined,
  playFingerPickerCountdownStart: () => undefined,
  playFingerPickerCountdownTick: () => undefined,
  playFingerPickerSelectionLock: () => undefined,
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

  const playWheelTick = useCallback((speedRatio: number) => {
    if (preferencesRef.current.soundEnabled) synthesizeWheelTick(speedRatio);
  }, []);

  const playCountdown = useCallback((isUrgent: boolean) => {
    if (preferencesRef.current.soundEnabled) synthesizeCountdown(isUrgent);
  }, []);

  const playFingerPickerCountdownStart = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeFingerPickerCountdownStart();
  }, []);

  const playFingerPickerCountdownTick = useCallback((count: FingerPickerCountdownNumber) => {
    if (preferencesRef.current.soundEnabled) synthesizeFingerPickerCountdownTick(count);
  }, []);

  const playFingerPickerSelectionLock = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeFingerPickerSelectionLock();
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
      playWheelTick,
      playCountdown,
      playFingerPickerCountdownStart,
      playFingerPickerCountdownTick,
      playFingerPickerSelectionLock,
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
      playWheelTick,
      playCountdown,
      playFingerPickerCountdownStart,
      playFingerPickerCountdownTick,
      playFingerPickerSelectionLock,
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
