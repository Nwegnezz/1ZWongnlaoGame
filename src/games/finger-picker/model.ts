export const FINGER_PICKER_QUIET_PERIOD_MS = 1_500;
export const FINGER_PICKER_COUNTDOWN_MS = 3_000;
export const FINGER_PICKER_MIN_CONTACTS = 2;

export type FingerPickerStage = "idle" | "collecting" | "countdown" | "result";
export type FingerContactSource = "touch" | "mouse" | "keyboard";

export type FingerContact = {
  id: string;
  x: number;
  y: number;
  source: FingerContactSource;
};

export type FingerPickerState = {
  stage: FingerPickerStage;
  contacts: FingerContact[];
  quietDeadline: number | null;
  countdownDeadline: number | null;
  winnerId: string | null;
  taskIndex: number | null;
  round: number;
};

function assertFiniteTime(now: number): void {
  if (!Number.isFinite(now) || now < 0) {
    throw new RangeError("Finger Picker time must be a finite, non-negative number.");
  }
}

function normalizeCoordinate(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("Finger Picker marker coordinates must be finite.");
  }

  return Math.max(0, Math.min(1, value));
}

export function createInitialFingerPickerState(round = 1): FingerPickerState {
  if (!Number.isInteger(round) || round < 1) {
    throw new RangeError("Finger Picker round must be a positive integer.");
  }

  return {
    stage: "idle",
    contacts: [],
    quietDeadline: null,
    countdownDeadline: null,
    winnerId: null,
    taskIndex: null,
    round,
  };
}

export function addFingerContact(
  state: FingerPickerState,
  contact: FingerContact,
  now: number,
): FingerPickerState {
  assertFiniteTime(now);

  if (state.stage === "result" || !contact.id.trim()) {
    return state;
  }

  if (state.contacts.some((active) => active.id === contact.id)) {
    return state;
  }

  if (
    state.stage === "collecting" &&
    state.quietDeadline !== null &&
    now >= state.quietDeadline
  ) {
    const countdown = beginFingerPickerCountdown(state, state.quietDeadline);
    return addFingerContact(countdown, contact, now);
  }

  const nextContact: FingerContact = {
    ...contact,
    x: normalizeCoordinate(contact.x),
    y: normalizeCoordinate(contact.y),
  };
  const contacts = [...state.contacts, nextContact];

  if (state.stage === "countdown") {
    if (state.countdownDeadline !== null && now >= state.countdownDeadline) {
      return state;
    }

    return { ...state, contacts };
  }

  if (contacts.length < FINGER_PICKER_MIN_CONTACTS) {
    return { ...state, contacts, stage: "idle", quietDeadline: null };
  }

  return {
    ...state,
    contacts,
    stage: "collecting",
    quietDeadline: now + FINGER_PICKER_QUIET_PERIOD_MS,
    countdownDeadline: null,
  };
}

export function moveFingerContact(
  state: FingerPickerState,
  id: string,
  point: Pick<FingerContact, "x" | "y">,
  now: number,
): FingerPickerState {
  assertFiniteTime(now);

  if (
    state.stage === "result" ||
    (state.stage === "countdown" &&
      state.countdownDeadline !== null &&
      now >= state.countdownDeadline)
  ) {
    return state;
  }

  const contactIndex = state.contacts.findIndex((contact) => contact.id === id);
  if (contactIndex < 0) {
    return state;
  }

  const current = state.contacts[contactIndex];
  if (!current) {
    return state;
  }

  const x = normalizeCoordinate(point.x);
  const y = normalizeCoordinate(point.y);
  if (current.x === x && current.y === y) {
    return state;
  }

  const contacts = [...state.contacts];
  contacts[contactIndex] = { ...current, x, y };
  return { ...state, contacts };
}

export function removeFingerContact(
  state: FingerPickerState,
  id: string,
  now: number,
): FingerPickerState {
  assertFiniteTime(now);

  if (
    state.stage === "result" ||
    (state.stage === "countdown" &&
      state.countdownDeadline !== null &&
      now >= state.countdownDeadline)
  ) {
    return state;
  }

  const contacts = state.contacts.filter((contact) => contact.id !== id);
  if (contacts.length === state.contacts.length) {
    return state;
  }

  if (state.stage === "collecting" && contacts.length < FINGER_PICKER_MIN_CONTACTS) {
    return {
      ...state,
      stage: "idle",
      contacts,
      quietDeadline: null,
    };
  }

  return { ...state, contacts };
}

export function beginFingerPickerCountdown(
  state: FingerPickerState,
  now: number,
): FingerPickerState {
  assertFiniteTime(now);

  if (state.stage !== "collecting" || state.quietDeadline === null || now < state.quietDeadline) {
    return state;
  }

  if (state.contacts.length < FINGER_PICKER_MIN_CONTACTS) {
    return {
      ...state,
      stage: "idle",
      quietDeadline: null,
    };
  }

  return {
    ...state,
    stage: "countdown",
    quietDeadline: null,
    countdownDeadline: now + FINGER_PICKER_COUNTDOWN_MS,
  };
}

export function selectUniformIndex(
  itemCount: number,
  random: () => number = Math.random,
): number {
  if (!Number.isInteger(itemCount) || itemCount < 1) {
    throw new RangeError("Uniform selection requires at least one eligible item.");
  }

  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("The random source must return a number in the range [0, 1).");
  }

  return Math.floor(value * itemCount);
}

export function resolveFingerPickerCountdown(
  state: FingerPickerState,
  now: number,
  taskCount: number,
  contactRandom: () => number = Math.random,
  taskRandom: () => number = Math.random,
): FingerPickerState {
  assertFiniteTime(now);

  if (
    state.stage !== "countdown" ||
    state.countdownDeadline === null ||
    now < state.countdownDeadline
  ) {
    return state;
  }

  if (state.contacts.length < FINGER_PICKER_MIN_CONTACTS) {
    return {
      ...state,
      stage: "idle",
      quietDeadline: null,
      countdownDeadline: null,
      winnerId: null,
      taskIndex: null,
    };
  }

  const winnerIndex = selectUniformIndex(state.contacts.length, contactRandom);
  const winner = state.contacts[winnerIndex];
  if (!winner) {
    throw new Error("Finger Picker could not resolve an eligible contact.");
  }

  const taskIndex = selectUniformIndex(taskCount, taskRandom);

  return {
    ...state,
    stage: "result",
    quietDeadline: null,
    countdownDeadline: null,
    winnerId: winner.id,
    taskIndex,
  };
}

export function startNextFingerPickerRound(state: FingerPickerState): FingerPickerState {
  return createInitialFingerPickerState(state.round + 1);
}
