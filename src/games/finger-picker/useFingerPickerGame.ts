import { useCallback, useEffect, useRef, useState } from "react";
import {
  addFingerContact,
  beginFingerPickerCountdown,
  createInitialFingerPickerState,
  FINGER_PICKER_COUNTDOWN_MS,
  FINGER_PICKER_QUIET_PERIOD_MS,
  moveFingerContact,
  removeFingerContact,
  resolveFingerPickerCountdown,
  startNextFingerPickerRound,
  type FingerContact,
  type FingerPickerState,
} from "./model";
import { FINGER_PICKER_TASKS } from "./tasks";

function monotonicNow(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

export type FingerPickerGameController = {
  state: FingerPickerState;
  countdownSeconds: number;
  notice: string;
  addContact: (contact: FingerContact) => void;
  moveContact: (id: string, point: Pick<FingerContact, "x" | "y">) => void;
  removeContact: (id: string) => void;
  startNextRound: () => void;
  cancelForBackground: () => void;
};

export function useFingerPickerGame(): FingerPickerGameController {
  const [state, setState] = useState<FingerPickerState>(() => createInitialFingerPickerState());
  const stateRef = useRef(state);
  const quietTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const timerTokenRef = useRef(0);
  const [clockNow, setClockNow] = useState(monotonicNow);
  const [notice, setNotice] = useState("");

  const publish = useCallback((next: FingerPickerState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const clearQuietTimer = useCallback(() => {
    if (quietTimerRef.current !== null) {
      window.clearTimeout(quietTimerRef.current);
      quietTimerRef.current = null;
    }
  }, []);

  const clearCountdownTimer = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearTimeout(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  const invalidateTimers = useCallback(() => {
    timerTokenRef.current += 1;
    clearQuietTimer();
    clearCountdownTimer();
    return timerTokenRef.current;
  }, [clearQuietTimer, clearCountdownTimer]);


  const scheduleCountdown = useCallback(
    (deadline: number, token: number) => {
      clearCountdownTimer();

      const finishAtDeadline = () => {
        if (timerTokenRef.current !== token) {
          return;
        }

        const current = stateRef.current;
        if (current.stage !== "countdown" || current.countdownDeadline !== deadline) {
          return;
        }

        const remaining = deadline - monotonicNow();
        if (remaining > 0) {
          countdownTimerRef.current = window.setTimeout(finishAtDeadline, remaining);
          return;
        }

        countdownTimerRef.current = null;
        const resolved = resolveFingerPickerCountdown(
          current,
          monotonicNow(),
          FINGER_PICKER_TASKS.length,
        );
        publish(resolved);

        if (resolved.stage === "idle") {
          setNotice("ยังไม่พอสุ่ม · วางนิ้วเพิ่มอีก");
        }
      };

      const remaining = Math.max(0, deadline - monotonicNow());
      countdownTimerRef.current = window.setTimeout(finishAtDeadline, remaining);
    },
    [clearCountdownTimer, publish],
  );

  const scheduleQuietPeriod = useCallback(
    (deadline: number, token: number) => {
      clearQuietTimer();

      const finishQuietPeriod = () => {
        if (timerTokenRef.current !== token) {
          return;
        }

        const current = stateRef.current;
        if (current.stage !== "collecting" || current.quietDeadline !== deadline) {
          return;
        }

        const remaining = deadline - monotonicNow();
        if (remaining > 0) {
          quietTimerRef.current = window.setTimeout(finishQuietPeriod, remaining);
          return;
        }

        quietTimerRef.current = null;
        const next = beginFingerPickerCountdown(current, deadline);
        publish(next);

        if (next.stage === "countdown" && next.countdownDeadline !== null) {
          const now = monotonicNow();
          setClockNow(now);
          scheduleCountdown(next.countdownDeadline, token);
        }
      };

      const remaining = Math.max(0, deadline - monotonicNow());
      quietTimerRef.current = window.setTimeout(finishQuietPeriod, remaining);
    },
    [clearQuietTimer, publish, scheduleCountdown],
  );

  const advanceExpiredDeadlines = useCallback(
    (now: number): FingerPickerState => {
      let current = stateRef.current;

      if (
        current.stage === "collecting" &&
        current.quietDeadline !== null &&
        now >= current.quietDeadline
      ) {
        const token = invalidateTimers();
        current = beginFingerPickerCountdown(current, current.quietDeadline);
        publish(current);

        if (current.stage === "countdown" && current.countdownDeadline !== null) {
          setClockNow(now);
          scheduleCountdown(current.countdownDeadline, token);
        }
      }

      if (
        current.stage === "countdown" &&
        current.countdownDeadline !== null &&
        now >= current.countdownDeadline
      ) {
        invalidateTimers();
        current = resolveFingerPickerCountdown(
          current,
          now,
          FINGER_PICKER_TASKS.length,
        );
        publish(current);

        if (current.stage === "idle") {
          setNotice("ยังไม่พอสุ่ม · วางนิ้วเพิ่มอีก");
        }
      }

      return current;
    },
    [invalidateTimers, publish, scheduleCountdown],
  );

  const addContact = useCallback(
    (contact: FingerContact) => {
      const now = monotonicNow();
      const current = advanceExpiredDeadlines(now);
      const next = addFingerContact(current, contact, now);

      if (next === current) {
        return;
      }

      setNotice("");
      publish(next);

      if (next.stage === "collecting" && next.quietDeadline !== null) {
        const token = invalidateTimers();
        scheduleQuietPeriod(next.quietDeadline, token);
      }
    },
    [invalidateTimers, publish, advanceExpiredDeadlines, scheduleQuietPeriod],
  );

  const moveContact = useCallback(
    (id: string, point: Pick<FingerContact, "x" | "y">) => {
      const now = monotonicNow();
      const current = advanceExpiredDeadlines(now);
      const next = moveFingerContact(current, id, point, now);
      if (next !== stateRef.current) {
        publish(next);
      }
    },
    [publish, advanceExpiredDeadlines],
  );

  const removeContact = useCallback(
    (id: string) => {
      const now = monotonicNow();
      const current = advanceExpiredDeadlines(now);
      const next = removeFingerContact(current, id, now);

      if (next === current) {
        return;
      }

      setNotice("");
      publish(next);

      if (current.stage === "collecting" && next.stage === "idle") {
        invalidateTimers();
      }
    },
    [invalidateTimers, publish, advanceExpiredDeadlines],
  );

  const startNextRound = useCallback(() => {
    invalidateTimers();
    setNotice("");
    publish(startNextFingerPickerRound(stateRef.current));
  }, [invalidateTimers, publish]);

  const cancelForBackground = useCallback(() => {
    const current = stateRef.current;
    if (current.stage === "result") {
      return;
    }

    invalidateTimers();
    setNotice("");
    publish(createInitialFingerPickerState(current.round));
  }, [invalidateTimers, publish]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        cancelForBackground();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [cancelForBackground]);

  useEffect(() => {
    if (state.stage !== "countdown") {
      setClockNow(monotonicNow());
      return;
    }

    setClockNow(monotonicNow());
    const intervalId = window.setInterval(() => setClockNow(monotonicNow()), 80);
    return () => window.clearInterval(intervalId);
  }, [state.stage, state.countdownDeadline]);

  useEffect(
    () => () => {
      timerTokenRef.current += 1;
      clearQuietTimer();
      clearCountdownTimer();
    },
    [clearQuietTimer, clearCountdownTimer],
  );

  const countdownSeconds =
    state.stage === "countdown" && state.countdownDeadline !== null
      ? Math.max(1, Math.ceil((state.countdownDeadline - clockNow) / 1_000))
      : 0;

  return {
    state,
    countdownSeconds,
    notice,
    addContact,
    moveContact,
    removeContact,
    startNextRound,
    cancelForBackground,
  };
}

// Exported timing constants keep UI progress and documentation aligned.
export const FINGER_PICKER_QUIET_DURATION = FINGER_PICKER_QUIET_PERIOD_MS;
export const FINGER_PICKER_COUNTDOWN_DURATION = FINGER_PICKER_COUNTDOWN_MS;
