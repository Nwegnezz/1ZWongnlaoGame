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
  playGameSound,
  stopGameSounds,
  triggerGameHaptic,
  type GameSoundCue,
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
  playSound: (sound: GameSoundCue) => void;
  triggerHaptic: (pattern: VibratePattern) => boolean;
};

const fallbackValue: GameFeedbackContextValue = {
  soundEnabled: true,
  hapticsEnabled: true,
  hapticsSupported: false,
  toggleSound: () => undefined,
  toggleHaptics: () => undefined,
  playSound: () => undefined,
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

  const toggleSound = useCallback(() => {
    if (preferencesRef.current.soundEnabled) {
      stopGameSounds();
    }
    setPreferences((current) => ({ ...current, soundEnabled: !current.soundEnabled }));
  }, []);

  const toggleHaptics = useCallback(() => {
    if (!isGameHapticsSupported()) {
      return;
    }
    setPreferences((current) => ({ ...current, hapticsEnabled: !current.hapticsEnabled }));
  }, []);

  const playSound = useCallback((sound: GameSoundCue) => {
    if (preferencesRef.current.soundEnabled) {
      // playGameSound reaches HTMLAudioElement.play() synchronously in this call stack,
      // preserving the user activation from the wheel's explicit tap.
      void playGameSound(sound);
    }
  }, []);

  const triggerHaptic = useCallback((pattern: VibratePattern) => {
    if (!preferencesRef.current.hapticsEnabled) {
      return false;
    }
    return triggerGameHaptic(pattern);
  }, []);

  const value = useMemo<GameFeedbackContextValue>(
    () => ({
      ...preferences,
      hapticsSupported: isGameHapticsSupported(),
      toggleSound,
      toggleHaptics,
      playSound,
      triggerHaptic,
    }),
    [preferences, toggleSound, toggleHaptics, playSound, triggerHaptic],
  );

  return <GameFeedbackContext.Provider value={value}>{children}</GameFeedbackContext.Provider>;
}

export function useGameFeedback(): GameFeedbackContextValue {
  return useContext(GameFeedbackContext);
}
