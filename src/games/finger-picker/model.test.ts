import { describe, expect, it } from "vitest";
import {
  FINGER_PICKER_COUNTDOWN_MS,
  FINGER_PICKER_QUIET_PERIOD_MS,
  addFingerContact,
  beginFingerPickerCountdown,
  createInitialFingerPickerState,
  moveFingerContact,
  removeFingerContact,
  resolveFingerPickerCountdown,
  selectUniformIndex,
  startNextFingerPickerRound,
} from "./model";
import type { FingerContact, FingerPickerState } from "./model";

function contact(id: string, x = 0.5, y = 0.5): FingerContact {
  return { id, x, y, source: "touch" };
}

function stateWithTwoContacts(now = 0): FingerPickerState {
  const first = addFingerContact(createInitialFingerPickerState(), contact("touch-1"), now);
  return addFingerContact(first, contact("touch-2", 0.7, 0.6), now + 1);
}

function countdownState(now = 0): FingerPickerState {
  const collecting = stateWithTwoContacts(now);
  return beginFingerPickerCountdown(
    collecting,
    collecting.quietDeadline ?? now + FINGER_PICKER_QUIET_PERIOD_MS,
  );
}

describe("Finger Picker contact collection", () => {
  it("waits for two active contacts before entering the quiet period", () => {
    const initial = createInitialFingerPickerState();
    const oneContact = addFingerContact(initial, contact("a"), 100);

    expect(oneContact.stage).toBe("idle");
    expect(oneContact.contacts).toHaveLength(1);
    expect(oneContact.quietDeadline).toBeNull();

    const twoContacts = addFingerContact(oneContact, contact("b"), 200);

    expect(twoContacts.stage).toBe("collecting");
    expect(twoContacts.contacts).toHaveLength(2);
    expect(twoContacts.quietDeadline).toBe(200 + FINGER_PICKER_QUIET_PERIOD_MS);
  });

  it("restarts the 1.5-second quiet period only when a new contact joins during collection", () => {
    const collecting = stateWithTwoContacts(100);
    const originalDeadline = collecting.quietDeadline;
    const afterNewContact = addFingerContact(collecting, contact("c"), 500);

    expect(originalDeadline).toBe(100 + 1 + FINGER_PICKER_QUIET_PERIOD_MS);
    expect(afterNewContact.quietDeadline).toBe(500 + FINGER_PICKER_QUIET_PERIOD_MS);
    expect(afterNewContact.stage).toBe("collecting");
  });

  it("does not restart the quiet period for a duplicate pointer/contact id", () => {
    const collecting = stateWithTwoContacts(0);
    const afterDuplicate = addFingerContact(collecting, contact("touch-2", 0.2, 0.2), 900);

    expect(afterDuplicate).toBe(collecting);
    expect(afterDuplicate.quietDeadline).toBe(collecting.quietDeadline);
  });

  it("starts countdown from the quiet deadline when a new contact arrives after a delayed callback", () => {
    const collecting = stateWithTwoContacts(0);
    const quietDeadline = collecting.quietDeadline ?? 0;
    const joined = addFingerContact(
      collecting,
      contact("joined-after-quiet", 0.4, 0.4),
      quietDeadline + 500,
    );

    expect(joined.stage).toBe("countdown");
    expect(joined.contacts).toHaveLength(3);
    expect(joined.quietDeadline).toBeNull();
    expect(joined.countdownDeadline).toBe(quietDeadline + FINGER_PICKER_COUNTDOWN_MS);
  });

  it("does not begin the countdown before the quiet deadline", () => {
    const collecting = stateWithTwoContacts(0);

    expect(beginFingerPickerCountdown(collecting, (collecting.quietDeadline ?? 0) - 1)).toBe(
      collecting,
    );
  });

  it("begins a three-second countdown once the quiet period expires with two contacts", () => {
    const collecting = stateWithTwoContacts(0);
    const countdown = beginFingerPickerCountdown(
      collecting,
      collecting.quietDeadline ?? FINGER_PICKER_QUIET_PERIOD_MS,
    );

    expect(countdown.stage).toBe("countdown");
    expect(countdown.quietDeadline).toBeNull();
    expect(countdown.countdownDeadline).toBe(
      (collecting.quietDeadline ?? 0) + FINGER_PICKER_COUNTDOWN_MS,
    );
  });

  it("returns to waiting when collection loses its minimum active pool", () => {
    const collecting = stateWithTwoContacts(0);
    const waiting = removeFingerContact(collecting, "touch-1", 1);

    expect(waiting.stage).toBe("idle");
    expect(waiting.contacts.map((item) => item.id)).toEqual(["touch-2"]);
    expect(waiting.quietDeadline).toBeNull();
  });

  it("keeps pointer movement at the real normalized position without resetting the timer", () => {
    const collecting = stateWithTwoContacts(0);
    const moved = moveFingerContact(collecting, "touch-1", { x: 1.4, y: -0.2 }, 2);

    expect(moved.contacts[0]).toMatchObject({ id: "touch-1", x: 1, y: 0 });
    expect(moved.quietDeadline).toBe(collecting.quietDeadline);
    expect(moveFingerContact(moved, "missing", { x: 0.2, y: 0.2 }, 3)).toBe(moved);
  });

  it("does not impose an application-defined contact maximum", () => {
    let state = createInitialFingerPickerState();

    for (let index = 0; index < 100; index += 1) {
      state = addFingerContact(
        state,
        contact(`contact-${index}`, (index % 10) / 10, Math.floor(index / 10) / 10),
        index,
      );
    }

    expect(state.contacts).toHaveLength(100);
  });
});

describe("Finger Picker countdown eligibility and result", () => {
  it("allows contacts to join during countdown without changing its deadline", () => {
    const countdown = countdownState(0);
    const deadline = countdown.countdownDeadline;
    const joined = addFingerContact(countdown, contact("late-joiner"), 2_000);

    expect(joined.stage).toBe("countdown");
    expect(joined.contacts).toHaveLength(3);
    expect(joined.countdownDeadline).toBe(deadline);
  });

  it("removes a lifted contact immediately but keeps the countdown running", () => {
    const countdown = countdownState(0);
    const updated = removeFingerContact(countdown, "touch-1", 2_000);

    expect(updated.stage).toBe("countdown");
    expect(updated.contacts.map((item) => item.id)).toEqual(["touch-2"]);
    expect(updated.countdownDeadline).toBe(countdown.countdownDeadline);
  });

  it("rejects a contact added at or after the countdown deadline", () => {
    const countdown = countdownState(0);
    const deadline = countdown.countdownDeadline ?? 0;

    expect(addFingerContact(countdown, contact("late"), deadline)).toBe(countdown);
    expect(addFingerContact(countdown, contact("late"), deadline + 1)).toBe(countdown);
  });

  it("freezes movement and removal once the countdown deadline has arrived", () => {
    const countdown = countdownState(0);
    const deadline = countdown.countdownDeadline ?? 0;

    expect(moveFingerContact(countdown, "touch-1", { x: 0.1, y: 0.1 }, deadline)).toBe(countdown);
    expect(removeFingerContact(countdown, "touch-1", deadline + 1)).toBe(countdown);
  });

  it("does not select anyone when fewer than two contacts remain at the deadline", () => {
    const countdown = removeFingerContact(countdownState(0), "touch-1", 2_000);
    const deadline = countdown.countdownDeadline ?? 0;
    const resolved = resolveFingerPickerCountdown(
      countdown,
      deadline,
      30,
      () => 0,
      () => 0,
    );

    expect(resolved.stage).toBe("idle");
    expect(resolved.winnerId).toBeNull();
    expect(resolved.taskIndex).toBeNull();
    expect(resolved.contacts).toHaveLength(1);
  });

  it("selects only from the contacts active at the exact deadline", () => {
    const countdown = countdownState(0);
    const withNewJoiner = addFingerContact(countdown, contact("joined-during-countdown"), 2_000);
    const withoutLifted = removeFingerContact(withNewJoiner, "touch-1", 2_500);
    const deadline = withoutLifted.countdownDeadline ?? 0;
    const resolved = resolveFingerPickerCountdown(
      withoutLifted,
      deadline,
      30,
      () => 0.999999,
      () => 0,
    );

    expect(resolved.stage).toBe("result");
    expect(resolved.winnerId).toBe("joined-during-countdown");
    expect(resolved.taskIndex).toBe(0);
  });

  it("does not allow new contacts to change a locked result", () => {
    const countdown = countdownState(0);
    const deadline = countdown.countdownDeadline ?? 0;
    const result = resolveFingerPickerCountdown(
      countdown,
      deadline,
      30,
      () => 0,
      () => 0.999999,
    );
    const afterResult = addFingerContact(result, contact("after-deadline"), deadline + 1);

    expect(afterResult).toBe(result);
    expect(result.stage).toBe("result");
    expect(result.winnerId).toBe("touch-1");
    expect(result.taskIndex).toBe(29);
  });

  it("uses independent contact and task random sources", () => {
    const countdown = countdownState(0);
    const result = resolveFingerPickerCountdown(
      countdown,
      countdown.countdownDeadline ?? 0,
      30,
      () => 0.999999,
      () => 0.5,
    );

    expect(result.winnerId).toBe("touch-2");
    expect(result.taskIndex).toBe(15);
  });

  it("allows the previous winner to participate in the next round", () => {
    const countdown = countdownState(0);
    const result = resolveFingerPickerCountdown(
      countdown,
      countdown.countdownDeadline ?? 0,
      30,
      () => 0,
      () => 0,
    );
    const next = startNextFingerPickerRound(result);

    expect(next.round).toBe(result.round + 1);
    expect(next.stage).toBe("idle");
    expect(next.contacts).toEqual([]);
    expect(next.winnerId).toBeNull();
    expect(next.taskIndex).toBeNull();
  });
});

describe("Finger Picker uniform selection helper", () => {
  it("selects the first and last possible indexes deterministically", () => {
    expect(selectUniformIndex(30, () => 0)).toBe(0);
    expect(selectUniformIndex(30, () => 0.999999)).toBe(29);
  });

  it("rejects empty pools and invalid random values", () => {
    expect(() => selectUniformIndex(0)).toThrow(RangeError);
    expect(() => selectUniformIndex(2, () => 1)).toThrow(RangeError);
    expect(() => selectUniformIndex(2, () => -0.01)).toThrow(RangeError);
  });
});
