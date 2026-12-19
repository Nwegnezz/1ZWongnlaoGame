# Phase 5 — Finger Picker Implementation Plan

**Status:** Owner approved the implementation plan on 2026-12-19. Implementation branch creation is blocked until a Home baseline has passed Owner UAT and received explicit owner approval. This document is not authorization to modify production source code yet.  
**Planning branch:** feature/phase-5-finger-picker-planning  
**Current planning base:** feature/phase-3-spin-wheel-implementation at 9f79ddcb0bbca71344952d951e8cbe0841b647e4  
**Proposed implementation branch:** feature/phase-5-finger-picker-implementation  
**Plan date:** 2026-12-19

## 1. Source of truth and prerequisite gate

This plan is derived from the Phase 5 documents on this planning branch and the Phase 1–3 documents/source files that exist on its base:

- docs/phase-5/PRODUCT-REQUIREMENTS.md
- docs/phase-5/TECHNICAL-SPECIFICATION.md
- docs/phase-5/DESIGN-DIRECTION.md
- docs/phase-5/UAT-CHECKLIST.md
- docs/design/DESIGN-SYSTEM.md
- docs/design/ANTI-AI-DESIGN-GUIDELINES.md
- docs/design/MASTER-DESIGN-RULES.md
- docs/phase-1/TECHNICAL-SPECIFICATION.md
- docs/phase-2/TECHNICAL-SPECIFICATION.md
- docs/phase-3/TECHNICAL-SPECIFICATION.md
- docs/quality/DIAGNOSTICS-AND-UAT.md
- docs/product/DECISION-REVIEW-RULES.md

The Phase 4 specification and implementation are not present on this planning branch. The current planning source therefore does not assume Phase 4 Hero or artwork components exist.

At the time this plan was drafted, GitHub showed:
- PR #3 — Phase 3 implementation: open, Draft, not merged.
- PR #4 — Phase 4 planning: open, Draft, not merged.
- PR #5 — Phase 4 Home implementation: open, Draft, not merged.

**Recommended implementation prerequisite:** do not create the implementation branch until the owner has selected an accepted Home baseline. The recommended sequence is to complete the relevant Phase 4 review/UAT and receive owner approval first, then inspect that exact accepted branch and all its relevant documents again. Create the Phase 5 implementation branch from that accepted baseline so the new Home game entry does not fork from an unfinished Home redesign.

If the owner explicitly chooses parallel Phase 5 implementation from the Phase 3 baseline instead, record that decision and plan the later Home integration separately before creating the implementation branch. Do not make this choice silently.

## 2. Approved product behavior

Implementation must use the approved details recorded in PRODUCT-REQUIREMENTS.md:

- Game name: Finger Picker.
- Multiple participants place one finger each and hold.
- After 1.5 seconds without a newly added marker, automatically begin a 3-second countdown.
- New contacts may join during the countdown without restarting it.
- A released/cancelled contact is removed immediately; a participant may re-enter before the deadline.
- Select uniformly from only the contacts still active at the countdown deadline. At least two active contacts are required.
- No app-defined touch-point maximum, player names, or player-count setup.
- The game supplies one task from the 30 owner-approved Thai tasks.
- Task selection is uniform from all 30 with replacement; immediate repeats are allowed.
- Desktop clicks add virtual markers; a click within 32 CSS px of one or more marker centers removes the nearest marker, otherwise it adds a marker.
- Keyboard/assistive-technology users can use the accessible “เพิ่ม Marker” action and each marker's “ลบ Marker [ลำดับ]” action.
- The only next-round action is “เล่นอีกรอบ”; it clears the result, task, and all markers, then returns to waiting.
- The previous winner remains eligible in every later round.

Do not change these owner-approved rules during implementation without a new explicit decision.

## 3. Proposed implementation architecture

### 3.1 Game integration

On the selected and re-inspected implementation base:

1. Extend the existing typed game definition with the Finger Picker ID and metadata.
2. Add the /games/finger-picker route.
3. Add an explicit FingerPickerPage dispatch in App.tsx while preserving existing back confirmation and browser history behavior.
4. Add the Finger Picker entry to the current data-driven Home game list.
5. Add a bespoke inline SVG Finger Picker icon through the shared icon system, using the established 1Z tokens and avoiding platform-dependent Unicode symbols.
6. If the selected accepted base has a different Home architecture from the current planning base, re-read its documents and source and revise this integration plan before editing.

### 3.2 Isolated game modules

Use a dedicated src/games/finger-picker/ module. Keep pure game rules separate from UI and browser event handling.

Expected responsibilities:
- Pure model/state machine: idle, collecting, countdown, result.
- Pointer-event adapter: register, move, release, cancel, and clean up contacts by pointer ID.
- Game hook/controller: own quiet-period/countdown deadlines and timer cleanup.
- Static task data: exact 30 approved task strings.
- Page and scoped styles: play surface, active markers, countdown, result, task, and next-round control.
- Unit, component, and input-adapter tests.

Do not add a new router dependency, backend, account, analytics, player identity store, or persistent contact session.

### 3.3 Contact and timer engine

- Key touch contacts by pointerId; one pointer creates one active marker.
- Remove the matching marker on pointerup, pointercancel, and lostpointercapture.
- Re-entry creates a new contact ID.
- Keep normalized coordinates relative to the play surface.
- Start/restart the 1,500 ms quiet timer when a new contact is added while collecting.
- When the quiet timer expires with at least two active contacts, start the 3,000 ms countdown.
- Contacts added during countdown join immediately and do not restart the countdown.
- Contacts removed during countdown leave the eligible pool immediately.
- At the deadline, take one snapshot of active contacts. If at least two remain, select one uniformly; otherwise return to collection without selecting.
- Lock the result after the deadline; later contacts cannot alter it.
- Clear timers and listeners on visibility cancellation, navigation, and unmount. Use stale-callback protection.
- Do not impose a fixed touch limit; rely on contacts actually delivered by the device/browser.

### 3.4 Desktop and keyboard input

- Empty-surface click: add virtual marker.
- Click within 32 CSS px of marker center: remove the nearest matching marker.
- Click outside the threshold: add marker.
- Accessible “เพิ่ม Marker” action: add a distinguishable virtual marker using Enter/Space.
- Each marker is represented in an accessible list with its own keyboard-operable “ลบ Marker [ลำดับ]” action.
- Keyboard and mouse operations use the same contact state machine and do not provide a manual selection trigger.
- The automatic quiet-period/countdown remains the only way to start selection.

### 3.5 Task and result

- Store the approved 30 task strings as static app data, separate from contact-selection logic.
- Select one task uniformly with replacement after the winning contact is locked.
- Do not maintain task history or remove a task after use.
- Present the selected contact and the complete task together.
- “เล่นอีกรอบ” clears every marker, winner, and task before returning to the idle state.

## 4. UX/UI and Anti-AI Design Hard Gate

Apply the current branch's Design System, Master Design Rules, and Anti-AI Guidelines:

- Use the approved Ink, Ink Soft, Paper, Paper Deep, Mustard, Brick, and restrained Olive tokens.
- Use Chonburi sparingly for display and Anuphan for controls, status, and task copy.
- Follow the 4px spacing rhythm and minimum 44×44 CSS px control targets.
- Respect safe areas, the shared landscape instruction, and the viewport-bound no-scroll game-shell requirement.
- Build the play surface and contact markers as original 1Z print-inspired objects, not stock hands/fingerprints or generic game-template cards.
- Active, removed, and selected marker states must be distinguishable by shape/outline as well as color.
- Motion must communicate registration, countdown, selection, and result; no ambient decorative motion.
- Respect prefers-reduced-motion without changing the selected outcome.
- Announce meaningful state changes to assistive technology; do not announce every pointer movement.
- Review every screen, state, control, icon, and marker using all six questions in ANTI-AI-DESIGN-GUIDELINES.md.
- Do not mark the design as delivered until every component passes the Design Audit.

## 5. Development sequence

1. **Baseline verification:** inspect branch, repository status, relevant docs, actual Home/game integration files, and owner-approved decisions on the selected implementation base.
2. **Pure engine:** implement state transitions, timer boundaries, contact snapshot, and deterministic/injectable random selection; write unit tests first.
3. **Input adapters:** implement multi-touch pointer lifecycle, Desktop 32 CSS px nearest-marker behavior, and keyboard/assistive-technology add/remove paths.
4. **Game UI:** implement waiting, collecting, countdown, result/task, and next-round states with scoped styles.
5. **Game registration:** add the route, app dispatch, Home card, icon, and required responsive styling.
6. **Verification:** run repository-required format, lint, typecheck, unit tests, production build, PWA checks, and applicable Playwright E2E diagnostics. Report each result precisely.
7. **Design Audit:** review every screen and component against the Design System and Anti-AI Hard Gate; correct all failures before UAT.
8. **Owner UAT:** test on iPhone 17 Pro Max Safari and installed PWA, Desktop Chrome at 1366×768 and 1920×1080, reduced motion, landscape, safe area, and offline behavior.
9. **Report and approval:** provide changed-file inventory, design principles/references used, test results, diagnostics, known limitations, and UAT evidence. Keep the PR Draft until owner approval.

## 6. Required test coverage

### Pure logic
- 1,500 ms quiet-period start and reset on a newly added contact.
- 3-second countdown begins automatically.
- New contacts join during countdown without resetting it.
- Removed contacts are immediately ineligible.
- Re-entry before deadline is eligible.
- One active contact at deadline produces no winner.
- Selection uses only active contacts at the exact deadline.
- Contacts added after the deadline cannot change the result.
- Every active contact has equal selection probability and no inactive contact can be returned.
- Task selection is uniform across all 30 approved tasks and permits immediate repeats.
- “เล่นอีกรอบ” clears all round state.
- Timer/listener cleanup and stale-callback prevention.

### Input and UI
- Touch pointer down/move/up/cancel/lost capture.
- No duplicate touch/mouse compatibility marker.
- Desktop 32 CSS px threshold, nearest marker removal, and add behavior outside the threshold.
- Keyboard add action and independent accessible removal action for each marker.
- Accessible countdown/result/task announcements.
- Existing King's Cup and Spin Wheel routes/back confirmation remain unchanged.

### Device and release verification
- Physical simultaneous-touch behavior on iPhone 17 Pro Max Safari and installed PWA.
- Desktop mouse and keyboard operation.
- 1366×768 and 1920×1080 layout, no clipping, no game-page scrolling.
- Safe area, landscape instruction, reduced motion, offline task availability.
- Diagnostics for console warnings/errors, runtime exceptions, failed requests, and HTTP 4xx/5xx according to docs/quality/DIAGNOSTICS-AND-UAT.md.

## 7. Explicit non-goals

- No changes to King's Cup or Spin Wheel gameplay, rules, random selection, or persistence.
- No arbitrary task editor, task history, player identity, player count setup, or contact persistence.
- No backend, accounts, networking, analytics, music, sound effects, or haptics.
- No unrelated Home redesign or unrelated issue fixes.
- No merge, release tag, or production deployment as part of implementation without separate owner authorization.

## 9. Owner approval record and Home baseline gate

The owner explicitly approved this Implementation Plan on 2026-12-19. The approval covers the planned approach and the requirement that implementation branch creation must wait until a Home baseline has passed UAT and received explicit owner approval. It does not waive the baseline gate or authorize production source edits before that gate is met.

### Repository evidence checked on 2026-12-19

| Candidate / phase | GitHub state | Relevant repository evidence | Baseline decision |
|---|---|---|---|
| Phase 1 — PR #1 | Open, Draft, not merged | `docs/phase-1/TECHNICAL-SPECIFICATION.md` still says “Implementation in progress”; its Owner iPhone/Desktop UAT and explicit approval acceptance criteria remain unchecked. No Phase 1 UAT checklist file is present on the branch. | Not accepted as a completed baseline. |
| Phase 3 — PR #3 | Open, Draft, not merged | Depends on the Phase 1 branch and does not provide an accepted Home sign-off. | Not an accepted Home baseline. |
| Phase 4 planning — PR #4 | Open, Draft, not merged | Planning proposal only; not a completed implementation/UAT sign-off. | Not an accepted Home baseline. |
| Phase 4 implementation — PR #5 | Open, Draft, not merged | `docs/phase-4/HOME-UAT-CHECKLIST.md` identifies the implementation as Draft, states visual review and owner UAT are outstanding, has 107 unchecked criteria at review time, and records Desktop Hero horizontal scrolling as OPEN / DEFERRED, not passed. | Not accepted as a completed Home baseline. |

### Gate outcome

**No eligible Home baseline was found. Do not create `feature/phase-5-finger-picker-implementation` and do not edit production source code yet.**

When a candidate Home branch has completed the applicable automated checks, physical iPhone/Desktop UAT, Design Audit, and explicit owner approval, re-inspect its current repository state and all relevant documents. Then update this plan with the exact accepted base branch and commit SHA before creating the Phase 5 implementation branch.

Do not infer approval from an open PR, a previously passed test, a planning approval, or an implementation that remains Draft. Do not use the Phase 4 branch while its owner UAT remains outstanding.

## 10. Approval gate

This plan is submitted for owner review only.

Before source code changes:
- Confirm the implementation base branch after inspecting its actual current documents and source.
- Review the detailed screen/component design and keyboard-control presentation.
- Explicitly approve this implementation plan and authorize the dedicated implementation branch.

Approval of this document does not authorize merge, release, or deployment. Those remain separate owner decisions after automated verification, Design Audit, and Mobile/Desktop UAT.
