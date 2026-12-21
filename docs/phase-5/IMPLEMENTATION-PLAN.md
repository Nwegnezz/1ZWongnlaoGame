# Phase 5 — Finger Picker Implementation Plan

**Status:** Implementation Plan, Product Requirements, Technical Specification, Design Direction, and Detailed UX/UI Proposal are Owner Approved (2026-12-19). Phase 5 source and focused geometry review are recorded at `2a0a0419c55a1f29226f4a99f9741404b2ef7507`. Automated Quality Gate and Desktop/Mobile Chromium Playwright E2E **PASSED** on 2026-12-19 (Run `50454513404`; 19 passed, 3 expected skips, 0 failures, 0 flaky). Full Design Audit and physical Owner UAT (iPhone 17 Pro Max Safari, installed PWA, landscape, Desktop, accessibility/reduced-motion and offline checks) remain **PENDING**. The implementation branch does not authorize merge/release/deployment. Desktop Hero horizontal-scroll remains OPEN / DEFERRED under the approved carry-forward exception.  
**Planning branch:** feature/phase-5-finger-picker-planning  
**Current planning base:** feature/phase-3-spin-wheel-implementation at 9f79ddcb0bbca71344952d951e8cbe0841b647e4  
**Active implementation branch:** `feature/phase-5-finger-picker-implementation`  
**Plan date:** 2026-12-19

**Owner Amendment — 2026-12-21:** Current Finger Picker gameplay uses the 12 Owner-confirmed entries in `src/games/finger-picker/tasks.ts`, superseding the earlier 30-task count. Treat that source as Owner-controlled and do not edit or reformat it. The historical 30-task approval details below are retained only where explicitly marked as historical evidence.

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

This plan was originally authored on `feature/phase-5-finger-picker-planning`, which did not contain the Phase 4 files. Those files were separately re-inspected on the selected Home baseline. The active implementation branch now includes that Home implementation, the two-file baseline remediation, and all six approved Phase 5 documents. The actual source is authoritative on `feature/phase-5-finger-picker-implementation`; do not use the original planning branch as a development base.

**Owner carry-forward decision — 2026-12-19:** The owner reports Home UAT passed for Phase 5 progression and instructs the team to skip the already-documented Desktop Hero horizontal-scroll issue now, with a separate fix later. The Phase 4 checklist records this exception. The issue remains OPEN / DEFERRED, is not a passing criterion, and remains tracked for later investigation/fix. This exception waives only the requirement to resolve that issue before Phase 5 progression; it does not waive automated quality checks or the Phase 5 Design Audit/UAT gates.

At the time this plan was drafted, GitHub showed:
- PR #3 — Phase 3 implementation: open, Draft, not merged.
- PR #4 — Phase 4 planning: open, Draft, not merged.
- PR #5 — Phase 4 Home implementation: open, Draft, not merged.

**Selected implementation base — completed:** the owner selected `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec`; its latest Home/UAT documentation successor is `2c506048a709f7dc6695e23138196386a6a32145`. The Phase 5 implementation branch was created from the verified remediation HEAD `24ffc31f32aa32444a98cf5bef3551c19abe029f`, which inherits that Home source and the owner-verified baseline fixes. The Phase 4 feature branch and `main` remain unchanged. The Desktop Hero horizontal-scroll issue remains OPEN / DEFERRED.

**Baseline remediation and verification — owner run, 2026-12-19:** The selected Phase 4 source branch was left unchanged. A dedicated branch, `fix/phase-4-baseline-quality-gate`, was created from its latest Home/UAT documentation successor `2c506048a709f7dc6695e23138196386a6a32145`. The remediation is limited to `src/components/HeroGameCarousel.tsx` and `src/App.test.tsx`; no CSS, layout, artwork, game rules, or Hero horizontal-scroll behavior was changed. Its verified HEAD is `24ffc31f32aa32444a98cf5bef3551c19abe029f`.

The owner checked out this exact branch and ran the repository checks locally on Windows. Reported results at the verified HEAD:

| Check | Exit code | Result |
|---|---:|---|
| Biome format | 0 | PASS |
| Lint | 0 | PASS |
| TypeScript typecheck | 0 | PASS |
| Unit tests | 0 | PASS |
| Production build | 0 | PASS |
| Git diff check | 0 | PASS |
| PWA artifacts (manifest, service worker, Apple touch icon, WOFF2 fonts) | 0 | PASS |

The final local status showed only the pre-existing untracked `tsconfig.app.tsbuildinfo` and `tsconfig.node.tsbuildinfo`; they were not modified, removed, or committed. The Phase 4 feature branch remains unchanged at `2c506048a709f7dc6695e23138196386a6a32145`. GitHub Actions did not report a run for the remediation commit; the PASS evidence is the owner's local execution and reported exit codes, not a hosted CI run.

**Phase 5 implementation branch created:** `feature/phase-5-finger-picker-implementation` was created directly from `fix/phase-4-baseline-quality-gate` at `24ffc31f32aa32444a98cf5bef3551c19abe029f`. The Phase 5 planning documents were copied into this branch after creation. Finger Picker engine, pointer geometry, hook, page, scoped styling, Home/route/icon/cover integration, unit/component tests, and Playwright E2E source have since been added. The Phase 4 feature branch and `main` remain unchanged.

The owner's Desktop Hero horizontal-scroll carry-forward exception remains limited to allowing Phase 5 progression. The issue remains OPEN / DEFERRED and is not treated as fixed or passed.
## 2. Approved product behavior

Implementation must use the approved details recorded in PRODUCT-REQUIREMENTS.md:

- Game name: Finger Picker.
- Multiple participants place one finger each and hold.
- After 1.5 seconds without a newly added marker, automatically begin a 3-second countdown.
- New contacts may join during the countdown without restarting it.
- A released/cancelled contact is removed immediately; a participant may re-enter before the deadline.
- Select uniformly from only the contacts still active at the countdown deadline. At least two active contacts are required.
- No app-defined touch-point maximum, player names, or player-count setup.
- The game supplies one task from the 12 current Owner-confirmed Thai tasks in `src/games/finger-picker/tasks.ts`.
- Task selection is uniform from the current 12 entries with replacement; immediate repeats are allowed.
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
- Static task data: the 12 current Owner-controlled task strings in `src/games/finger-picker/tasks.ts`; preserve this file unchanged.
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

- Use the 12 current Owner-controlled task strings from `src/games/finger-picker/tasks.ts` as static app data, separate from contact-selection logic; do not edit or reformat that file.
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

## 5. Development and delivery sequence

Every Phase follows the owner's current five-stage delivery order:

1. **Develop** — implement the code strictly against the approved Product Requirements, Technical Specification, and UX/UI decisions. Do not begin implementation before the relevant Specification is approved.
2. **Automated Quality Checks** — run in this exact order: TypeScript → Lint → Format → Unit Test → Production Build (including the PWA artifact checks). All five must pass before Design Audit.
3. **Design Audit** — audit every changed screen, state, and component against the current Design System and all Anti-AI Design Hard Gate questions. Correct every failure before UAT.
4. **Owner UAT** — the owner tests the real experience on iPhone 17 Pro Max and Desktop, including the applicable Safari, installed-PWA, viewport, accessibility, safe-area, and offline checks in the UAT checklist.
5. **Owner Approval** — the owner explicitly approves completion before the Phase can be closed. Passing automated checks or Design Audit does not grant permission to close, merge, release, or deploy.

**E2E policy:** Playwright E2E remains available as an optional browser-regression diagnostic. It is not part of Automated Quality Checks, is not a blocking Quality Gate, and is not a prerequisite for Owner UAT or Phase closure. Use it selectively when a browser regression needs investigation; its separate workflow must not gate the mandatory Quality Checks workflow.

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
- Task selection is uniform across the current 12 Owner-confirmed tasks and permits immediate repeats.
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

### Optional browser regression (non-gating)

- Playwright E2E source remains in the repository and can be used for targeted browser-regression diagnosis.
- The separate `.github/workflows/phase-5-e2e.yml` workflow is independent from Automated Quality Checks. Its result is informational and must not block the mandatory Quality Gate, Owner UAT, or Phase closure.
- Run the optional E2E suite only when it provides useful evidence for a specific browser interaction or regression.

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

**Phase 4 Home baseline selection:** The owner-selected source remains `feature/phase-4-home-card-artwork`; its latest branch head is `2c506048a709f7dc6695e23138196386a6a32145`, a documentation-only successor to the originally selected source SHA. Its Phase 4 Home UAT PASS and outstanding item-level evidence/final sign-off are recorded separately. Desktop Hero horizontal-scroll remains OPEN / DEFERRED.

**Automated baseline gate: PASSED by owner local verification on 2026-12-19.** All seven reported checks passed at remediation HEAD `24ffc31f32aa32444a98cf5bef3551c19abe029f`: Biome format, lint, typecheck, unit tests, production build, `git diff --check`, and PWA artifact checks. See the verification table in Section 1. This is local Windows validation reported by the owner; there is no corresponding GitHub Actions run.

**Implementation branch parent:** `fix/phase-4-baseline-quality-gate` at `24ffc31f32aa32444a98cf5bef3551c19abe029f`. This is the verified Phase 4 baseline plus only the two approved remediation files. It is the correct parent for `feature/phase-5-finger-picker-implementation`, so Phase 5 retains the verified fixes without modifying the Phase 4 feature branch or `main`.

No merge, release tag, or deployment is authorized by this decision. PR #5 and all existing Phase 1–4 pull requests remain untouched.
## 9A. Implementation checkpoint — automated gates passed; Owner UAT pending

The following Phase 5 implementation and approved-scope remediation are present on the active implementation branch:

- Finger Picker deterministic state model, timing/eligibility rules, and uniform selection helper.
- **Historical baseline note (superseded 2026-12-21):** the original implementation used the 30-task bank recorded in the then-approved Product Requirements and tested its former Task 11 wording. The Owner later edited `src/games/finger-picker/tasks.ts` to the current 12-entry bank and confirmed it as authoritative. Current tests must assert the current source content without modifying that Owner-controlled file.
- Pointer coordinate adapter with exact 32 CSS px desktop removal radius, 34 CSS px marker-center insets to keep 48/68px markers visible at surface edges, and keyboard marker positioning.
- Timer/lifecycle hook with visibility cancellation, cleanup, and deadline reconciliation when browser callbacks are delayed so contacts are eligible only at the exact Countdown deadline.
- Mobile/Desktop Finger Picker page, independent touch contacts, mouse virtual markers, keyboard add/remove controls, selected-marker result, accessible Task live region, and separate replay action.
- Home registry, route, bespoke SVG cover, and shared inline SVG icon integration.
- Mobile Play Surface uses a positioned semantic `section` with an accessible name. The mobile main column fills the available vertical space so the Surface can contain the play markers and result UI without the previously observed clipping.
- Mobile Task Panel placement measures the actual panel dimensions, Surface bounds, selected marker and “ถูกเลือก” label. It chooses the opposite edge using a 16 CSS px inset and minimum separation, instead of inferring placement from marker position alone. The selected label is moved to the opposite side of the marker where required. Decorative panel spacing was reduced while retaining 18px task text and full, untruncated copy.
- Playwright geometry assertions verify every active marker stays inside the Play Surface; the Task Panel stays within the viewport; Mobile Task Panel stays inside the Play Surface; and the Task Panel remains at least 16 CSS px away from the selected marker and its label. Missing layout measurements fail explicitly.
- Deterministic Mobile E2E cases force the selected contact into the upper and lower halves separately and verify that the Task Panel is placed at the opposite edge in both cases. Screenshot/layout attachments are captured for both result positions.
- Model, pointer geometry, timer hook, page-level, Home integration, Hero three-game regression, and Playwright E2E tests retain browser diagnostics for console warnings/errors, runtime exceptions, failed requests, and HTTP 4xx/5xx responses.

**Automated Quality Checks — previously PASSED on source HEAD `2a0a0419c55a1f29226f4a99f9741404b2ef7507`:** GitHub Actions Run [50454513404](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50454513404). The approved workflow-policy update in this commit will rerun the mandatory checks in the newly approved order.

| Check | Result |
|---|---|
| Biome Format | PASS |
| Biome Lint | PASS |
| TypeScript | PASS |
| Unit Tests | PASS |
| Production Build | PASS |
| PWA Artifacts | PASS |
| Optional Desktop/Mobile Chromium Playwright E2E (not a Quality Gate) | PASS |

Optional Playwright diagnostic report: **19 passed, 3 skipped, 0 unexpected/failures, 0 flaky**. This result is supporting browser evidence only and is not a required Quality Gate. The three skips are expected project-specific skips: the Desktop mouse virtual-marker test is skipped under the Mobile project, and the two Mobile-only winner-placement regressions are skipped under the Desktop project. Browser diagnostics were empty for Desktop 1366×768 and 1920×1080, and Mobile 390×664.

**Focused geometry and screenshot review — PASSED for the tested Chromium layouts:** On Mobile 390×664, the Play Surface measured 358×452 CSS px. In the forced upper-winner case, the selected marker is in the upper half and the Task Panel is placed at the bottom; in the forced lower-winner case, the selected marker is in the lower half and the Task Panel is placed at the top. Both cases pass viewport, Surface containment and 16 CSS px separation checks. The regular Mobile Result also shows the full Paper Task Panel and selected marker/label within the Surface. On Desktop 1366×768, the Play Surface and Side Rail remain in the approved two-column composition; the Task Panel and Replay action remain in the Side Rail. Screenshots, geometry JSON, report and browser diagnostics are retained in [the Playwright artifact for Run 50454513404](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50454513404/artifacts/17296286980).

**Remaining acceptance work — PENDING:** Chromium checks and focused geometry review do not replace a full rendered Design Audit or physical Owner UAT. The owner still needs to review all screens/states/components against the Design System and Anti-AI Hard Gate, then test on iPhone 17 Pro Max Safari (portrait and landscape), installed PWA, and Desktop. Reduced-motion, keyboard/assistive technology, safe-area behavior and offline operation also remain Owner UAT checks. Do not mark Phase 5 complete or owner-accepted until those reviews are recorded.

## 10. Approval gate

The Implementation Plan and Detailed UX/UI Proposal are Owner Approved. The independent Baseline Quality Gate **PASSED** on 2026-12-19 using the exact remediation HEAD recorded above. The implementation branch `feature/phase-5-finger-picker-implementation` has been created from `fix/phase-4-baseline-quality-gate` at `24ffc31f32aa32444a98cf5bef3551c19abe029f`, and all six approved Phase 5 planning documents have been carried into it. Do not use the Phase 3-only planning base.

Before and during source implementation:
- Preserve the approved Product Behavior and detailed UX/UI decisions; do not re-open them without new evidence or a scope conflict.
- Use the selected Phase 4 Home implementation and carry-forward remediation parent stated in Section 9.
- Follow the five-stage delivery sequence in Section 5. E2E is optional and never blocks the mandatory Quality Checks workflow.
- Pass the rendered Design System and Anti-AI Design Hard Gate for every screen, state, and component before delivery.
- Complete Owner UAT on iPhone 17 Pro Max, installed PWA, and Desktop.

The baseline PASS does not waive Phase 5 Design Audit or UAT. It does not mark the Desktop Hero horizontal-scroll issue fixed; that issue remains OPEN / DEFERRED. The approval does not authorize merge, release, or deployment; those remain separate owner decisions after implementation verification, Design Audit, and UAT.
