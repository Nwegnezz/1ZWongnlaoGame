# Phase 5 — Finger Picker Technical Specification

> **Current Owner Amendment — 2026-12-21:** The authoritative task bank is the 12-entry Owner-controlled source at `src/games/finger-picker/tasks.ts`. This supersedes the earlier 30-task count in this historical specification. Keep that source file unchanged; select uniformly with replacement from its current 12 entries.

> **Owner-approved Home cover amendment — 2026-12-21:** Finger Picker's Home surface is assigned `Olive` (`#777A53`) so the five current game covers have unique primary surfaces. Paper panels with Ink text preserve WCAG AA contrast. This changes only Home presentation; the Finger Picker game shell and Owner-controlled task source are unchanged. See `docs/design/HOME-GAME-COVER-COLOR-DECISION.md`.

**Status:** Owner-approved Technical Specification (2026-12-19); implementation authorized after the Baseline Quality Gate passed.  
**Planning source:** feature/phase-5-finger-picker-planning  
**Implementation branch:** feature/phase-5-finger-picker-implementation, based on verified remediation HEAD `24ffc31f32aa32444a98cf5bef3551c19abe029f`  
**Related product requirements:** docs/phase-5/PRODUCT-REQUIREMENTS.md

## 1. Technical objectives

- Add Finger Picker without changing the behavior of King's Cup or Spin Wheel.
- Represent each active touch contact independently and reliably.
- Implement the 1.5-second quiet period and 3-second countdown as a deterministic state machine.
- Select uniformly from the contact points still active at the selection deadline.
- Support Desktop mouse virtual markers using the same selection/timing engine.
- Keep the gameplay viewport-bound, accessible, offline-capable, and testable without a physical device for core state logic.

## 2. Repository integration

**Owner-selected Home source baseline:** `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec`; its latest documentation-only successor is `2c506048a709f7dc6695e23138196386a6a32145`. The owner-approved remediation branch `fix/phase-4-baseline-quality-gate` was created from that successor and passed all seven local Quality Gate checks at `24ffc31f32aa32444a98cf5bef3551c19abe029f`. This Phase 5 implementation branch inherits that verified remediation. The Desktop Hero horizontal-scroll issue remains OPEN / DEFERRED; it is not considered fixed or passed. Preserve it as a known limitation and do not alter its behavior as part of Phase 5.

The selected base has a data-driven Home in which the `games` registry is used by both the separate Game Cards section and `HeroGameCarousel`. The implementation must integrate with these actual files:

| Existing location on selected base | Proposed Phase 5 change |
|---|---|
| `src/data/games.ts` | Add `finger-picker` to `GameId`, add its metadata, and extend `GameCoverKind` with `finger-picker`. The registry feeds both Home game cards and Hero slides. |
| `src/route.ts` | Accept `/games/finger-picker` and return the typed game route. |
| `src/App.tsx` | Dispatch the new game ID to `FingerPickerPage`; preserve existing exit confirmation and browser back handling. |
| `src/pages/HomePage.tsx` | The data-driven Game Cards section will include the new registry entry. Keep the existing Home layout and two-column desktop / single-column mobile grid unchanged. |
| `src/components/GameCoverArtwork.tsx` | Add an original, bespoke Finger Picker SVG cover variant. It must render correctly in both the Game Cards section and Hero slides. Leave the existing King's Cup and Spin Wheel artwork unchanged. |
| `src/components/HeroGameCarousel.tsx` | No intended behavior redesign. Its data-driven slides should include Finger Picker automatically. Add regression tests for three games, all loop copies/boundaries, active-game copy, and each card route. Preserve existing autoplay, scroll-snap/recenter, pause, reduced-motion, and diagnostic behavior. |
| `src/components/Icon.tsx` | Add a bespoke inline SVG Finger Picker symbol for the game shell; do not use platform-dependent Unicode glyphs. |
| `src/styles.css` | Add only scoped style rules needed for the new Finger Picker cover and game shell. Do not change existing Hero carousel geometry, Home layout, or existing cover styles. |
| `src/games/finger-picker/` | Add isolated game page, styles, state model, input adapter, task data, and tests. |

The active Phase 5 implementation branch contains the selected Phase 4 source plus the verified two-file baseline remediation and the approved Phase 5 documents. The integration table above was rechecked against the actual files on this branch. If the implementation parent or shared integration source changes, stop and repeat the branch/document/source inspection before continuing.

The new game must not modify existing King's Cup or Spin Wheel modules, rules, gameplay, or storage formats.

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
- Select one task uniformly from the 12 current Owner-confirmed entries in `src/games/finger-picker/tasks.ts`, independently of contact selection.
- Task selection is with replacement; the same task may appear in consecutive rounds.
- Treat `src/games/finger-picker/tasks.ts` as the authoritative Owner-controlled content source and ship it as static local data. The historical 30-task list in Product Requirements is not current gameplay content.

A statistical distribution test may be useful as a supplemental check, but deterministic unit tests of bounds and eligibility are mandatory and should not become flaky.

## 8. Desktop mouse virtual markers

Desktop mouse does not provide simultaneous independent held fingers. The approved interaction therefore uses persistent virtual markers:

- A mouse click on an empty play-surface location creates one virtual marker at that location.
- A click within a radius of **32 CSS px** from one or more existing marker centers removes the nearest marker. Measure Euclidean distance in CSS pixels.
- If no marker is within 32 CSS px, create a new marker at the clicked point.
- Virtual markers remain active until removed or the round is locked.
- Reuse the same 1.5-second quiet period, 3-second countdown, eligibility, and random-selection engine as Mobile.
- Mouse input must not create an additional marker from browser-synthesized compatibility events after touch input.

Keyboard and assistive-technology path:

- Provide an accessible **“เพิ่ม Marker”** action operable using Enter/Space. It must add a virtual marker without starting or resetting selection directly.
- Expose each active marker in an accessible list with its own **“ลบ Marker [ลำดับ]”** action, operable using keyboard and assistive technology.
- Use a stable, visible marker position for keyboard-created points and ensure repeated additions remain distinguishable.
- Marker list numbering is only an ephemeral reference for the control; it must not imply participant identity.
- There is no manual start/randomize button. The approved automatic quiet-period/countdown logic is the only selection trigger.

## 9. Task data and result

- Ship the current 12-entry Owner-confirmed task bank from `src/games/finger-picker/tasks.ts` as static local app data; do not copy the historical 30-task archive from Product Requirements into gameplay.
- Do not populate this bank with Spin Wheel entries or offer a user-editable task list, and do not edit or reformat the Owner-controlled source file.
- After contact selection is locked, independently select one task uniformly from the current 12 entries.
- Task selection is **with replacement**. The same task may appear in consecutive rounds; do not remove, rotate, or temporarily disable a task after it appears.
- Keep the task-selection function separate from contact selection so both can be tested independently.
- Show the complete selected task together with the winning contact. Do not silently truncate task text.
- A new round is started by the single primary **“เล่นอีกรอบ”** control. Activating it clears the previous result and all markers, then returns to the initial waiting state.
- Do not log task text or selected content in diagnostics.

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
- Task selection isolated from contact selection; the current 12 Owner-confirmed tasks are uniform and selected with replacement, including immediate repeats.

### Component/integration tests

- Touch/marker handlers add, move, and remove the correct pointer ID.
- Pointer cancellation and lost capture remove the contact.
- Mouse clicks add virtual markers; clicking within 32 CSS px removes the nearest marker.
- The countdown and selected marker are displayed correctly.
- Result task is announced accessibly.
- Home Game Cards and Hero both render the Finger Picker cover from the shared registry.
- Hero carousel supports all three games across its loop copies and boundaries; each game's eyebrow/description and route remain correct.
- Existing Hero autoplay, pause/resume conditions, manual input handling, reduced-motion behavior, scroll-settling/recenter logic, and diagnostics remain unchanged.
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
- No merge, release, or production deployment without separate explicit owner approval. The implementation branch was created only after the approved baseline and Phase 5 scope were re-inspected and the independent Baseline Quality Gate passed.

## 15. Implementation authorization

The Owner approved the original Phase 5 Product Requirements, 30-task bank, task-selection policy, repeat behavior, next-round control, Desktop 32 CSS px marker-removal rule, and keyboard/assistive-technology marker controls on 2026-12-19. On 2026-12-21, the Owner confirmed the current 12-entry source in `src/games/finger-picker/tasks.ts`, superseding the earlier task count for current gameplay. The Owner also approved the Implementation Plan and Detailed UX/UI Proposal on 2026-12-19.

The independent Baseline Quality Gate passed on the verified remediation commit `24ffc31f32aa32444a98cf5bef3551c19abe029f`. Implementation is authorized on `feature/phase-5-finger-picker-implementation`, which inherits the selected Phase 4 Home baseline and the approved baseline fixes.

Implement only the approved scope and preserve all existing King's Cup, Spin Wheel, Home, and Hero behavior except for the approved third-game registry/route/artwork integration. The Desktop Hero horizontal-scroll issue remains OPEN / DEFERRED and must not be changed as part of Phase 5.

The post-implementation Design System / Anti-AI Design Audit, automated verification, and Owner UAT remain mandatory. Do not merge, tag, or deploy without separate explicit owner approval.
