# Phase 5 — Finger Picker Technical Specification

**Status:** Planning specification; implementation has not been approved.  
**Planning branch:** feature/phase-5-finger-picker-planning  
**Base:** feature/phase-3-spin-wheel-implementation at 9f79ddcb0bbca71344952d951e8cbe0841b647e4  
**Related product requirements:** docs/phase-5/PRODUCT-REQUIREMENTS.md

## 1. Technical objectives

- Add Finger Picker without changing the behavior of King's Cup or Spin Wheel.
- Represent each active touch contact independently and reliably.
- Implement the 1.5-second quiet period and 3-second countdown as a deterministic state machine.
- Select uniformly from the contact points still active at the selection deadline.
- Support Desktop mouse virtual markers using the same selection/timing engine.
- Keep the gameplay viewport-bound, accessible, offline-capable, and testable without a physical device for core state logic.

## 2. Repository integration

The current application uses a typed game registry and a small route layer. The implementation proposal should extend these existing patterns rather than introduce a new router or restructure unrelated code.

| Existing location | Proposed Phase 5 change |
|---|---|
| src/data/games.ts | Extend GameId with finger-picker; add metadata and a dedicated cover kind without changing existing entries. |
| src/route.ts | Accept /games/finger-picker and return the typed game route. |
| src/App.tsx | Dispatch the new game ID to FingerPickerPage; preserve existing exit confirmation and browser back handling. |
| src/components/GameCoverArtwork.tsx | Add original Finger Picker artwork as a separate cover variant. |
| src/pages/HomePage.tsx / Phase 4 Hero carousel | The game collection should expose the new game through existing data-driven rendering. Integrate with the approved Phase 4 Home implementation only after the Phase 4 branch is accepted; do not copy or rework its in-progress code into this planning branch. |
| src/games/finger-picker/ | Add isolated game page, styles, state model, input adapter, task data, and tests. |

The new game must not modify existing King's Cup or Spin Wheel modules, CSS, game rules, or storage formats.

## 3. Proposed module structure

A focused implementation could use the following files:

- src/games/finger-picker/FingerPickerPage.tsx
- src/games/finger-picker/finger-picker.css
- src/games/finger-picker/model.ts and model.test.ts
- src/games/finger-picker/useFingerPickerGame.ts and useFingerPickerGame.test.ts
- src/games/finger-picker/pointerInput.ts and pointerInput.test.ts
- src/games/finger-picker/tasks.ts

Responsibilities:

- model.ts: pure state transitions, contact-pool eligibility, timer transition decisions, and injected-random selection.
- pointerInput.ts: browser pointer-event adaptation into normalized contact-added, contact-moved, and contact-removed actions.
- useFingerPickerGame.ts: lifecycle/timer orchestration, state subscription, and cleanup.
- tasks.ts: the static, owner-approved task bank. Do not populate it with unreviewed content.
- FingerPickerPage.tsx: viewport composition, accessible status, active markers, result and next-round presentation.
- finger-picker.css: scoped game styles only; do not change global tokens or other game styles.

The exact file split may be adjusted during implementation planning, but the pure state/selection logic must remain independently testable.

## 4. State model

Use an explicit finite state machine rather than coupling pointer handlers, timeout callbacks, and visual state directly.

Proposed stages:

| Stage | Meaning |
|---|---|
| idle | Fewer than two active contacts; waiting for participants. |
| collecting | At least two contacts are active; the 1.5-second quiet timer is running. |
| countdown | Automatic 3-second countdown is in progress. |
| result | Selection is locked; show the selected marker and the app-supplied task. |

The state model should contain only the information needed for the current round:

- Current stage.
- Active contact map keyed by an opaque contact ID.
- Normalized marker coordinates relative to the play surface.
- Input source (touch, mouse, or an accessible keyboard-generated virtual marker).
- Monotonic timer deadlines or remaining duration.
- Selected contact ID, after selection.
- Selected task ID, after the task-selection policy is approved.

Do not store player names, participant identity, contact histories, analytics, or personal data. Contact IDs are ephemeral and must be discarded when a round ends.

## 5. Touch input and multi-contact handling

### Recommended input model

Use Pointer Events as the primary browser input adapter and keep the contact pool keyed by pointerId.

For touch input:

1. On pointerdown with pointerType equal to touch, create a unique active contact and record its position relative to the play surface.
2. On pointermove, update that contact's position while it remains active.
3. On pointerup, remove the contact immediately.
4. On pointercancel or lostpointercapture, remove the contact immediately as a defensive path.
5. If a participant touches again after lifting, the new pointer contact is treated as a new eligible contact.
6. Ignore duplicate events for an already-registered pointer ID and ignore move/up events for unknown IDs.

Implementation details to validate on physical iPhone:

- Use pointer capture only if it is verified to work with simultaneous touch pointers in the target Safari and installed PWA contexts.
- Scope touch-action: none to the interactive play surface only. Do not suppress native behavior on the whole document or unrelated controls.
- Convert client coordinates to normalized surface coordinates (0–1) so marker positions remain proportional to the play surface.
- Clamp visual marker positions to the visible play-surface bounds if a captured pointer moves outside the surface.
- Do not claim an arbitrary supported contact count. The browser/device determines how many distinct simultaneous contacts are delivered.
- Do not substitute a fabricated extra contact when the device reaches its physical/browser limit.
- Ensure one actual pointer contact creates exactly one active marker, not both a touch marker and a synthetic mouse marker.

### Contact eligibility

- An active contact is eligible immediately after registration.
- A contact remains eligible only while its pointer is active.
- Removing a pointer removes its eligibility immediately, including during the countdown.
- Re-entry creates a new contact; it does not resurrect the old pointer ID.
- The active-contact count is the number of unique active IDs, not the number of pointer events received.
- Each participant should contribute one finger. The application cannot reliably determine whether two fingers belong to the same person.

## 6. Timing and selection state machine

The approved timing defaults are:

- Quiet period: **1,500 ms** after the latest newly added marker.
- Countdown: **3,000 ms**.
- Minimum active pool at selection time: **2**.

### Proposed transitions

1. When fewer than two contacts are active, remain in idle and show a short instruction to add more fingers.
2. When the active pool reaches two or more contacts, enter collecting and start/restart a 1,500 ms quiet timer.
3. Every newly added contact during collecting restarts the quiet timer.
4. When the quiet timer expires and at least two contacts remain active, enter countdown and start the 3,000 ms countdown.
5. A new contact added during countdown joins the eligible pool immediately. It does not restart the countdown under this approved planning behavior.
6. A contact lifted/cancelled during countdown is removed immediately.
7. When the countdown deadline is reached, read the active-contact map once:
   - If at least two contacts remain, select one uniformly from that exact snapshot and enter result.
   - If fewer than two remain, do not select anyone; return to idle or collecting based on the current contact count.
8. After selection, lock the current round. New contacts must not alter the displayed result.
9. A new round clears the prior selection and task; no participant is excluded.

The selected contact must never be derived from the visual animation. The selection function returns the winner; the UI animation only communicates that already-determined result.

### Timer implementation

- Keep timer orchestration in one hook/controller, not scattered across individual marker components.
- Use cancellable timeout references and a monotonic clock (performance.now() where available) for deadline calculations.
- Clear quiet/countdown timers on stage change, route exit, and component unmount.
- Prevent stale timeout callbacks from selecting after a round was cancelled or superseded. A round/session sequence token may be used to ignore stale callbacks.
- Unit tests must use fake timers and cover exact boundary behavior, including contact changes immediately before the deadline.
- Do not use animation-frame timing as the source of truth for the countdown.

## 7. Random selection

- Select uniformly among active contact IDs captured at the countdown deadline.
- Do not weight a marker by location, duration, visual size, or order of arrival.
- Keep the random selection function pure or dependency-injected so tests can supply a deterministic random source.
- Test empty and single-contact inputs as defensive cases; neither may return a winner.
- Test that every eligible contact can be returned and that no ineligible ID can be returned.
- Do not use the animation to generate or modify the winner.
- The task-selection algorithm and whether tasks may repeat remain open product decisions; do not assume a repeat policy in the implementation.

A statistical distribution test may be useful as a supplemental check, but deterministic unit tests of bounds and eligibility are mandatory and should not become flaky.

## 8. Desktop mouse virtual markers

Desktop mouse does not provide simultaneous independent held fingers. The approved interaction therefore uses persistent virtual markers:

- A mouse click on an empty play-surface location creates one virtual marker at that location.
- A second click within an owner-approved proximity threshold of an existing marker removes that marker.
- If a click is not near an existing marker, add a new marker.
- Virtual markers remain active until removed or the round is locked.
- The same 1.5-second quiet period, 3-second countdown, active-pool rule, and random selection function are reused.
- Mouse input must not create an additional marker from the browser's synthesized compatibility events after touch input.
- The marker-removal proximity threshold remains an open decision and must be tested on target desktop viewports.

A keyboard and assistive-technology alternative is required, but the precise interaction (for example, accessible add/remove virtual-marker controls) is unresolved. It must be reviewed before implementation; do not ship a mouse-only interaction and claim full Desktop accessibility.

## 9. Task data and result

- Task content is shipped as static local data so the game works offline.
- Each task needs a stable internal ID and Thai display text.
- The UI displays the task together with the selected marker so the group understands who has been selected and what the game asks them to do.
- Task text must be readable at target viewport sizes and must not be truncated silently.
- Task selection must be separate from contact selection so each can be tested independently.
- The task bank and repeat policy are not yet approved. Do not write or ship production task content until the owner reviews it.
- Avoid logging task text or selected content in diagnostics.

The exact result-to-next-round interaction is not yet approved. The design proposal should provide one clear, accessible continuation action and ensure every participant—including the previous winner—can join the next round.

## 10. Persistence and data handling

- Do not persist contact positions, participant identity, selected contact identity, or a participant history.
- No backend, account, analytics, or network request is required.
- The task bank is static app data and is available offline.
- A page reload returns Finger Picker to its initial waiting state; no active finger session is restored.
- Do not store transient pointer IDs in local storage.
- Existing app-wide diagnostics may report runtime and resource failures, but must not record personal data, task text, or contact-level behavioral history.

## 11. UI, accessibility, and platform requirements

- Primary target: iPhone 17 Pro Max Safari, including installed PWA behavior.
- Desktop target viewports: 1366×768 and 1920×1080.
- Gameplay shell uses the shared viewport-bound layout, safe areas, and no-scroll behavior.
- The play surface must be large enough for several people to place fingers without crowding controls.
- Each marker must have a clear visible active state and selected state; do not rely on color alone.
- Do not render a player name or imply that marker order is a player identity.
- Present quiet-period/countdown status as concise Thai copy.
- Announce meaningful state changes to assistive technology (countdown start, selection, task); do not announce every pointer movement.
- Controls must have accessible names, visible focus/pressed state, and at least 44×44 CSS px target size.
- Respect prefers-reduced-motion by minimizing/replacing selection motion while preserving the same result and clear feedback.
- Preserve the Phase 1 shared back-to-Home confirmation and narrow-landscape instruction.
- The page itself must not scroll on either axis. Do not hide overflow in a way that clips active contact markers or task content.

## 12. Failure handling

- If Pointer Events are unavailable or multiple contacts cannot be delivered by the current browser, show a clear input-support message rather than pretending multi-touch works.
- If the browser reports fewer simultaneous contacts than participants attempt to place, accept the supported contacts; do not impose a second application-level cap.
- If fewer than two contacts remain at the deadline, do not select; return to collection without crashing or retaining stale markers.
- If pointer capture fails, continue using the available event path and remove stale contacts on cancellation/visibility loss where possible.
- On visibilitychange to hidden, cancel the current collection/countdown round and clear ephemeral contacts; do not select a person while the app is backgrounded.
- On route change or unmount, remove listeners and clear all timers.
- The game must remain usable if task data fails validation: surface a clear recoverable error and do not show a blank result.

## 13. Test strategy

### Pure unit tests

- State transitions for idle, collecting, countdown, result.
- The 1,500 ms quiet-period reset after a new marker.
- Countdown duration and no-reset behavior when a new marker is added during countdown.
- Contact removal during quiet period/countdown.
- Re-entry before deadline.
- One contact at deadline produces no winner.
- Two or more contacts at deadline select only from currently active IDs.
- Contact added after deadline is not part of the locked result.
- Previous winner can join a later round.
- Uniform-selection function bounds and deterministic injection.
- Timer cleanup and stale-callback prevention.
- Task selection isolated from contact selection.

### Component/integration tests

- Touch/marker handlers add, move, and remove the correct pointer ID.
- Pointer cancellation and lost capture remove the contact.
- Mouse clicks add/remove virtual markers.
- The countdown and selected marker are displayed correctly.
- Result task is announced accessibly.
- New round clears the old result and admits all participants.
- Back navigation preserves the shared exit-confirmation behavior.
- Existing King's Cup and Spin Wheel routes remain unchanged.

### Browser/device tests

- iPhone 17 Pro Max Safari and installed PWA multi-touch.
- Desktop Chrome and another supported desktop browser if part of repository UAT.
- Physical simultaneous-touch capacity is tested on target hardware; desktop simulation cannot prove iPhone touch behavior.
- Reduced-motion, landscape notice, safe area, no-scroll, and offline task availability.
- Console errors, page errors, failed requests, and HTTP 4xx/5xx follow docs/quality/DIAGNOSTICS-AND-UAT.md.

## 14. Explicit non-goals

- No changes to current King's Cup or Spin Wheel logic.
- No new router dependency.
- No player identity, participant count setup, accounts, cloud sync, networking, or analytics.
- No history, statistics, leaderboards, or result elimination.
- No user-defined task editor or prefilled Spin Wheel options.
- No sound, music, or haptics in the initial planned scope.
- No merge, release, deployment, or production implementation approval.

## 15. Implementation authorization

This is a planning artifact only. Before implementation, the owner must approve the complete task-content proposal, unresolved decisions in the Product Requirements, Design Direction, and UAT Checklist, and the final implementation scope.

Do not modify production source code until that approval is explicit. Keep Phase 4 work and its outstanding Desktop Hero horizontal-scroll issue separate. Do not merge, tag, or deploy without separate owner approval.
