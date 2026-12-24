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
  playCrocDentistJawSnap as synthesizeCrocDentistJawSnap,
  playCrocDentistSafeTooth as synthesizeCrocDentistSafeTooth,
  playDrinkingDiceRattle as synthesizeDrinkingDiceRattle,
  playDrinkingDiceSettle as synthesizeDrinkingDiceSettle,
  playDrinkingDiceTriple as synthesizeDrinkingDiceTriple,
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
  playDrinkingDiceRattle: (reducedMotion: boolean) => void;
  playDrinkingDiceSettle: () => void;
  playDrinkingDiceTriple: () => void;
  playCrocDentistSafeTooth: () => void;
  playCrocDentistJawSnap: () => void;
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
  playDrinkingDiceRattle: () => undefined,
  playDrinkingDiceSettle: () => undefined,
  playDrinkingDiceTriple: () => undefined,
  playCrocDentistSafeTooth: () => undefined,
  playCrocDentistJawSnap: () => undefined,
  playWin: () => undefined,
  playPunishment: () => undefined,
  triggerHaptic: () => false,
};

const GameFeedbackContext = createContext<GameFeedbackContextValue>(fallbackValue);

const AUDIO_DIAGNOSTICS_ENABLED = import.meta.env.DEV && import.meta.env.MODE !== "test";

function logFeedbackDiagnostics(event: string, details: Record<string, unknown>): void {
  if (AUDIO_DIAGNOSTICS_ENABLED) {
    console.info("[1Z Feedback]", event, details);
  }
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<FeedbackPreferences>(readFeedbackPreferences);
  const preferencesRef = useRef(preferences);
  preferencesRef.current = preferences;

  useEffect(() => {
    logFeedbackDiagnostics("preferences.loaded-or-changed", preferences);
    writeFeedbackPreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    logFeedbackDiagnostics("mute-sync", {
      soundEnabled: preferences.soundEnabled,
      muted: !preferences.soundEnabled,
    });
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

  const unlockAudio = useCallback(() => {
    if (!preferencesRef.current.soundEnabled) {
      logFeedbackDiagnostics("unlock-blocked", { reason: "sound-preference-disabled" });
      return Promise.resolve(false);
    }

    logFeedbackDiagnostics("unlock-requested", { soundEnabled: true });
    return unlockSynthAudio().then((unlocked) => {
      logFeedbackDiagnostics("unlock-result", { unlocked });
      return unlocked;
    });
  }, []);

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

  const playDrinkingDiceRattle = useCallback((reducedMotion: boolean) => {
    if (preferencesRef.current.soundEnabled) synthesizeDrinkingDiceRattle(reducedMotion);
  }, []);

  const playDrinkingDiceSettle = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeDrinkingDiceSettle();
  }, []);

  const playDrinkingDiceTriple = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeDrinkingDiceTriple();
  }, []);

  const playCrocDentistSafeTooth = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeCrocDentistSafeTooth();
  }, []);

  const playCrocDentistJawSnap = useCallback(() => {
    if (preferencesRef.current.soundEnabled) synthesizeCrocDentistJawSnap();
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
      playDrinkingDiceRattle,
      playDrinkingDiceSettle,
      playDrinkingDiceTriple,
      playCrocDentistSafeTooth,
      playCrocDentistJawSnap,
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
      playDrinkingDiceRattle,
      playDrinkingDiceSettle,
      playDrinkingDiceTriple,
      playCrocDentistSafeTooth,
      playCrocDentistJawSnap,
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
