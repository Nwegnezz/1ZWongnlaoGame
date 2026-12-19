# Phase 5 — Finger Picker Implementation Plan

**Status:** Implementation plan and Detailed UX/UI Proposal are Owner Approved (2026-12-19). The selected baseline is `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec`; the branch currently has one additional documentation-only commit. Desktop Hero horizontal-scroll remains OPEN / DEFERRED under the approved carry-forward exception. Latest automated checks after Hero diagnostics remain unverified; implementation branch creation and source changes remain gated on those checks.  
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

The Phase 4 documents and implementation are not present on this planning branch. They were separately re-inspected on the selected implementation base `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec` before this update. That base contains `HeroGameCarousel.tsx`, `GameCoverArtwork.tsx`, the updated Home composition, and the latest diagnostic instrumentation.

**Owner carry-forward decision — 2026-12-19:** The owner reports Home UAT passed for Phase 5 progression and instructs the team to skip the already-documented Desktop Hero horizontal-scroll issue now, with a separate fix later. The Phase 4 checklist records this exception. The issue remains OPEN / DEFERRED, is not a passing criterion, and remains tracked for later investigation/fix. This exception waives only the requirement to resolve that issue before Phase 5 progression; it does not waive automated quality checks or the Phase 5 Design Audit/UAT gates.

At the time this plan was drafted, GitHub showed:
- PR #3 — Phase 3 implementation: open, Draft, not merged.
- PR #4 — Phase 4 planning: open, Draft, not merged.
- PR #5 — Phase 4 Home implementation: open, Draft, not merged.

**Selected implementation prerequisite:** the owner has selected `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec` as the Phase 5 baseline. The Home UAT is owner-reported as passed for Phase 5 progression, subject to the explicitly accepted OPEN / DEFERRED Desktop Hero scroll issue. The Phase 5 branch must include this Home implementation rather than forking from the Phase 3-only baseline.

**Remaining quality gate:** automated formatting, lint, typecheck, unit, production build, and PWA checks must be verified against the latest source including Hero diagnostic instrumentation. This is independent of the deferred scroll issue and has not been waived. The current repository workflow does not trigger on the Phase 4 branch, and no GitHub Actions run or commit status was found for the selected baseline.

**Verification attempt — 2026-12-19:** the connected GitHub read tools returned no `push` or `pull_request` workflow runs and no commit status checks for either the selected baseline SHA or its current Phase 4 branch head. `.github/workflows/phase-1-ci.yml` only triggers on `main` and `feature/phase-1-foundation-app-shell`, so it does not validate this Phase 4 baseline. A local clone attempt from the available execution environment failed because `github.com` could not be resolved; the local npm cache contains no cached packages. Therefore no fresh format, lint, typecheck, unit, build, or PWA command was run in this verification attempt. These checks remain **UNVERIFIED**, not failed and not passed.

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

1. Extend the existing typed game definition with the Finger Picker ID, metadata, and a new `finger-picker` cover kind.
2. Add the /games/finger-picker route.
3. Add an explicit FingerPickerPage dispatch in App.tsx while preserving existing back confirmation and browser history behavior.
4. Add the Finger Picker entry to the shared data-driven `games` registry. On the selected base, that same registry feeds both the Game Cards section and Hero carousel.
5. Add a bespoke 1Z SVG Finger Picker cover variant in `GameCoverArtwork.tsx`, so it appears correctly in both Home surfaces. Keep the existing King's Cup and Spin Wheel cover art unchanged.
6. Add a bespoke inline SVG Finger Picker icon through the shared icon system for the game shell, using established 1Z tokens and avoiding platform-dependent Unicode symbols.
7. Add regression coverage for three-game Hero slides, loop boundaries, current game's Hero copy, card routes, and cover rendering. Preserve all existing Hero behavior and the known Desktop scroll issue without attempting its fix in Phase 5.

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
5. **Game registration and Home artwork:** add the route, app dispatch, registry entry, bespoke shared cover variant, game-shell icon, and only the scoped styling required. Do not restructure Home or change Hero behavior.
6. **Home regression:** verify that both Game Cards and Hero display all three games, that active copy/route mapping is correct, and that loop/recenter/autoplay/input/reduced-motion tests still pass. Keep the Desktop scroll issue explicitly OPEN / DEFERRED.
7. **Verification:** run repository-required format, lint, typecheck, unit tests, production build, PWA checks, and applicable Playwright E2E diagnostics. Report each result precisely.
8. **Design Audit:** review every screen and component against the Design System and Anti-AI Hard Gate; correct all failures before UAT.
9. **Owner UAT:** test on iPhone 17 Pro Max Safari and installed PWA, Desktop Chrome at 1366×768 and 1920×1080, reduced motion, landscape, safe area, and offline behavior.
10. **Report and approval:** provide changed-file inventory, design principles/references used, test results, diagnostics, known limitations, and UAT evidence. Keep the PR Draft until owner approval.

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
- Home Game Cards and Hero both render the Finger Picker cover from the shared registry.
- Hero carousel supports all three games across its loop copies and boundaries; each game's eyebrow/description and route remain correct.
- Existing Hero autoplay, pause conditions, manual input handling, reduced-motion behavior, scroll-settling/recenter logic, and diagnostics remain unchanged.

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

The owner approved this Implementation Plan on 2026-12-19. On 2026-12-19, the owner confirmed that Home UAT had passed for Phase 5 progression and explicitly instructed the team to skip the documented Desktop Hero horizontal-scroll issue for now because it is already recorded and can be fixed later. This is an explicit carry-forward exception for Phase 5 baseline selection only. The issue remains OPEN / DEFERRED, is not marked fixed or passed, and remains tracked for a later investigation/fix.

### Repository evidence checked on 2026-12-19

| Candidate / phase | GitHub state | Relevant repository evidence | Baseline decision |
|---|---|---|---|
| Phase 1 — PR #1 | Open, Draft, not merged | The Phase 1 technical specification still says “Implementation in progress”; its Owner iPhone/Desktop UAT and explicit approval acceptance criteria remain unchecked. |
| Phase 3 — PR #3 | Open, Draft, not merged | Depends on the Phase 1 branch. Its current PR is not merged into main. |
| Phase 4 planning — PR #4 | Open, Draft, not merged | Planning proposal only; it is not the implementation base. |
| Phase 4 implementation — PR #5 | Open, Draft, not merged; selected branch `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec` | The selected branch is 93 commits ahead of the Phase 3 base and contains the Phase 4 Hero carousel, the two approved cover variants, current Home composition, and diagnostics instrumentation. The owner reports Home UAT passed for Phase 5 progression. The Phase 4 checklist records the carry-forward exception; its itemized checks/final Phase 4 sign-off remain open. Desktop Hero horizontal scrolling remains OPEN / DEFERRED, not fixed or passed. No GitHub status checks are present for the selected commit, and the PR records that automated checks were not rerun after the latest diagnostic instrumentation. | Selected by the owner as the Phase 5 Home base, subject to the remaining automated-check gate. |

### Gate outcome

**Home baseline selection is resolved:** use `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec`. The owner-approved Desktop Hero scroll carry-forward exception allows Phase 5 progression without fixing that issue now. Do not attempt its fix as part of Phase 5.

**Implementation branch creation remains gated:** automated formatting, lint, typecheck, unit, production build, and PWA checks must be verified against the latest source including the diagnostics instrumentation. The current GitHub status list is empty and no applicable workflow run was returned. This is independent of the deferred scroll issue and has not been waived.

After those automated checks are verified, re-inspect the selected baseline and create `feature/phase-5-finger-picker-implementation` from the exact approved Home source baseline above (or its verified documentation-only successor if the source tree is unchanged). Do not create it from the original Phase 3-only planning base. The Detailed UX/UI Proposal is Owner Approved; the rendered Design System / Anti-AI Design Audit remains mandatory during and after implementation.

No merge, release tag, or deployment is authorized by this decision. PR #5 and all existing Phase 1–4 pull requests remain untouched.

## 10. Approval gate

The implementation plan and detailed UX/UI direction are Owner Approved, and the selected Home base is recorded above. The Phase 5 implementation branch is not yet created because automated checks on the latest Phase 4 diagnostic source remain unverified.

Before source code changes:
- Verify the outstanding automated checks on the exact selected baseline.
- Preserve the Owner-approved detailed UX/UI decisions in `DETAILED-UX-UI-PROPOSAL.md`; do not re-open already approved Product Behavior or design details without new evidence or a scope conflict.
- Pass the Design System and Anti-AI Design Hard Gate.

The Owner's approval of the detailed proposal does not waive the outstanding baseline verification gate, post-implementation Design Audit, or Mobile/Desktop UAT. It also does not authorize merge, release, or deployment; those remain separate owner decisions after implementation verification, Design Audit, and UAT.
