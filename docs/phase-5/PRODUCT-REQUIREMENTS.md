# Phase 5 — Finger Picker Product Requirements

**Status:** Planning document created after owner approval on 2026-12-19. Implementation is not yet authorized.  
**Planning branch:** `feature/phase-5-finger-picker-planning`  
**Base:** `feature/phase-3-spin-wheel-implementation` at `9f79ddcb0bbca71344952d951e8cbe0841b647e4`  
**Scope:** Add a new game named **Finger Picker** as a separate phase.  
**Out of scope:** Changes to King's Cup, Spin Wheel, Phase 4 Home redesign, or existing game rules.

## 1. Product goal

Let a group use one shared phone or supported desktop input surface to place multiple finger markers at the same time. After a short quiet period and an automatic countdown, the game selects one marker that is still active and displays a built-in game task for the selected participant.

The phone facilitates the group. It must not require player names, a player-count setup, account creation, or a separate start button.

## 2. Source-of-truth requirements

This phase extends and must preserve the following repository requirements:

- `docs/phase-1/TECHNICAL-SPECIFICATION.md`: group play, 3+ people, no names/player-count setup, iPhone 17 Pro Max as the primary device, Desktop support, safe areas, game screens without scrolling, PWA foundation, and shared exit confirmation.
- `docs/design/DESIGN-SYSTEM.md`: approved color tokens, Chonburi and Anuphan typefaces, 4px spacing rhythm, visible focus states, and touch targets of at least 44×44 CSS px.
- `docs/design/MASTER-DESIGN-RULES.md`: one-phone group play, low cognitive load, mobile-first behavior, Thai-first copy, and feedback that follows user action.
- `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`: avoid generic gradients, gratuitous glassmorphism, stock artwork, repeated card/pill patterns, generic casino styling, and decorative motion.
- `docs/product/DECISION-REVIEW-RULES.md`: challenge conflicts, resolve scope before implementation, test rather than assume, and do not merge/release without separate owner approval.
- Phase 2 and Phase 3 technical specifications remain authoritative for their existing games and must not be changed by this phase.

If a requirement conflicts with an authoritative repository document, stop and resolve the conflict with the owner before implementation.

## 3. Confirmed owner decisions

The owner confirmed the following behavior during Phase 5 planning:

1. **Core mechanic:** multiple participants place a finger on the screen at the same time; the system randomly selects one active finger.
2. **Automatic start:** when no new finger has been added for a quiet period, the game starts a 3-second countdown automatically. No separate start button is used.
3. **Hold behavior:** participants keep their finger in contact while they are eligible. A lifted finger is no longer eligible.
4. **Re-entry:** a participant whose finger was lifted may touch the screen again before the countdown expires and rejoin that round.
5. **Minimum selection pool:** no player-count field or setup is required. At selection time, at least two active contact points are required; one point alone cannot be selected.
6. **Repeat participation:** the participant selected in one round may participate again in the next round. No one is excluded from later rounds.
7. **Task ownership:** the game supplies the task for the selected participant. This is not a user-entered option list and is not a group-authored task prompt.
8. **Desktop:** mouse input is supported through virtual finger markers.
9. **Game name:** Finger Picker.
10. **Touch capacity:** do not impose an app-defined maximum number of touch points. Accept as many distinct active contacts as the device and browser can report.
11. **Contact changes during countdown:** at the end of the countdown, use only contacts that are still active. A lifted contact is removed, and the same participant may rejoin with a new contact before time expires.

## 4. Approved timing defaults

The owner approved these proposed defaults:

- After the latest new finger/virtual marker is added, wait **1.5 seconds** without another new marker.
- If at least two markers remain active after that quiet period, begin a **3-second countdown**.
- New markers can still join during the countdown.
- A marker that is lifted/removed during the countdown immediately leaves the eligible pool.
- If fewer than two markers remain active when the countdown ends, do not select anyone; return to collection and wait until at least two active markers are available again.
- The random selection uses a snapshot of the active markers at the countdown deadline.

The 1.5-second quiet period is a debounce/stabilization period, not a requirement that participants hold their fingers for 1.5 seconds before being counted. A contact is eligible as soon as it is registered and remains active.

## 5. Product rules

### Group and identity

- Preserve the Phase 1 group-play context of 3+ people.
- A round requires at least two active contact points to produce a winner. The group-size requirement and active-contact threshold are distinct: the game does not ask how many people are present.
- Do not ask for player names, player count, or player identity.
- Do not store a mapping between a person and a finger marker.
- Each participant should use one finger per person. The app cannot infer whether multiple contacts belong to one person.

### Finger collection and selection

- Each distinct active touch contact represents one eligible marker.
- Every active marker has equal selection weight; screen position, contact duration, or order of entry must not change probability.
- A new contact may join while collecting or during the countdown.
- Lifting, cancelling, or losing a contact removes that marker immediately.
- A lifted participant may re-enter before the countdown deadline. The re-entry is a new active contact and is included if still active at selection time.
- Once the countdown reaches zero, take the active-contact snapshot, select one marker, and lock the round result. Contacts added after that point belong to the next round.
- Never select a marker that has already been lifted or cancelled.
- No player is excluded from the next round, including the previous winner.

### Built-in task

- The game, not the participants, supplies the task shown with the selected marker.
- Tasks must be bundled with the app so core play does not require an account, backend, or network request.
- Do not reuse Spin Wheel's user-editable option editor or introduce arbitrary task entry as part of this phase.
- Task content must fit the 1Z party context while remaining non-harassing, non-exclusionary, and reasonably safe. Avoid instructions that pressure a participant into dangerous, humiliating, or unwanted behavior.
- The exact task bank, its size, the task selection policy, and whether a task can repeat are unresolved content decisions. They must be reviewed and approved before implementation of the task bank.

### Desktop virtual markers

- Desktop mouse clicks create virtual finger markers on the play surface.
- A second click near an existing virtual marker removes that marker.
- Virtual markers remain active until removed or the round ends; this is a mouse-based approximation of simultaneous touch, not a claim that a mouse provides multi-touch.
- Use the same quiet-period, countdown, eligibility, and random-selection rules as touch input.
- Keyboard and assistive-technology users must have an equivalent accessible way to add/remove virtual markers; the exact keyboard interaction is a design decision to validate before implementation.

## 6. First-use interaction flow

1. The group opens **Finger Picker** from the Home game choices.
2. The play surface explains briefly that each participant should place and hold one finger.
3. The first contacts appear as visible markers at their touch positions.
4. The active marker count/status updates without requiring names or player-count setup.
5. When at least two contacts are active and no new marker has been added for 1.5 seconds, a 3-second countdown begins.
6. Additional contacts may join during the countdown. Lifted/cancelled contacts are removed immediately.
7. At zero, the game snapshots active contacts and randomly selects one.
8. The selected marker is highlighted and the game displays the built-in task assigned to the selected participant.
9. The result remains understandable until the group proceeds to another round.
10. The next round admits everyone again, including the previous winner.

The result-to-next-round control and exact presentation of task content remain proposals for owner review in the Design Direction document.

## 7. In scope

- Add Finger Picker as a third game entry without changing existing game definitions or behavior.
- Add the Finger Picker route and dedicated game page.
- Add touch multi-contact capture, active-marker rendering, timing state machine, random marker selection, and result presentation.
- Add Desktop mouse virtual markers and an accessible keyboard alternative.
- Add a bundled, owner-approved task bank.
- Add original Finger Picker cover artwork in the existing 1Z visual language and make the new game discoverable through the data-driven Home/game-choice presentation.
- Add focused unit, component, accessibility, and browser tests.
- Add Finger Picker UAT coverage for iPhone 17 Pro Max, installed PWA, and Desktop.

## 8. Out of scope

- Changes to King's Cup card rules, deck, session storage, or gameplay.
- Changes to Spin Wheel editor, entries, wheel geometry, selection, or local persistence.
- Editing Phase 4 Hero carousel behavior, the deferred Desktop Hero horizontal-scroll issue, or unrelated Home regions.
- Player names, player registration, player count, accounts, cloud sync, networking, analytics, or a person-to-marker identity system.
- Sound effects, music, or haptic feedback unless separately proposed and approved.
- New game categories, a user-authored task editor, or a task-history feature.
- Any merge, release tag, production deployment, or Phase 5 implementation authorization.

## 9. Accessibility, platform, and resilience requirements

- Mobile-first, portrait-first; primary device is iPhone 17 Pro Max Safari.
- Respect iOS safe-area insets and the shared narrow-landscape instruction.
- Keep the gameplay shell viewport-bound without horizontal or vertical page scrolling.
- Support Desktop mouse and keyboard as specified above.
- Make marker states understandable without relying only on color.
- Use visible focus and pressed feedback, accessible names, and touch targets at least 44×44 CSS px where controls are used.
- Respect `prefers-reduced-motion`; the selected marker and task must remain clear without relying on animation.
- Handle `pointerup`, `pointercancel`, and lost-contact paths without leaving stale active markers.
- Clean up timers and listeners on route change/unmount.
- A device/browser may limit simultaneous touch points. Do not invent a larger capacity or display a false maximum; accept the contacts reported by the platform.
- Core tasks and selection must work offline after the app shell is available.

## 10. Acceptance criteria

- [ ] Finger Picker appears as a third game entry and opens its own route.
- [ ] Existing King's Cup and Spin Wheel routes and game behavior remain unchanged.
- [ ] No player names or player-count setup is requested.
- [ ] The screen clearly explains one finger per participant and hold-to-participate.
- [ ] Multiple touch points are registered independently.
- [ ] There is no app-imposed maximum number of active touch points.
- [ ] A lifted/cancelled contact is removed from the active pool immediately.
- [ ] A participant can re-enter before the countdown deadline.
- [ ] At least two active contacts are required at selection time.
- [ ] The quiet period is 1.5 seconds after the most recent new marker.
- [ ] The 3-second countdown starts automatically after the quiet period when at least two markers are active.
- [ ] New contacts can join during the countdown.
- [ ] Selection uses only contacts still active at the countdown deadline.
- [ ] If fewer than two contacts remain at the deadline, no participant is selected and collection resumes.
- [ ] Active markers have equal selection probability independent of position, duration, or entry order.
- [ ] The selected marker is clearly highlighted and paired with an app-supplied task.
- [ ] Task content and repeat policy are owner-reviewed before implementation.
- [ ] The previous winner may participate in the next round.
- [ ] Desktop mouse can add and remove virtual markers using the approved interaction.
- [ ] Keyboard and assistive-technology operation has an equivalent path.
- [ ] Reduced-motion, safe-area, landscape, and no-scroll requirements pass.
- [ ] Automated format, lint, typecheck, unit, build, PWA, and applicable E2E checks pass.
- [ ] Owner UAT passes on iPhone 17 Pro Max and Desktop.
- [ ] Design Audit / Anti-AI Hard Gate passes for every Finger Picker screen and component.
- [ ] Owner explicitly approves Phase 5 before any merge, release tag, or deployment.

## 11. Open decisions before implementation

The following are intentionally not treated as approved facts:

1. The exact built-in task bank: number of tasks, task wording, content categories (if any), and owner sign-off.
2. Whether tasks can repeat across consecutive or later rounds and how a task is selected.
3. The result screen's exact "next round" interaction and copy.
4. The keyboard-accessible Desktop method for adding/removing virtual markers.
5. The spatial tolerance for a second Desktop click to remove a virtual marker.

Resolve these together in the implementation proposal before coding. Do not silently infer answers.

## 12. Phase gate

This document authorizes planning only. The owner must review the Phase 5 technical specification, Design Direction, task content proposal, and UAT checklist and explicitly approve the implementation proposal before code changes begin.

Do not merge, tag, deploy, or proceed to the next phase without separate owner approval.
