# Phase 5 — Finger Picker UAT Checklist

**Status:** Acceptance checklist for the approved Finger Picker implementation. On source-test commit `0b72c7cce98c92c3a6ff4094543c1f6a70b5ad89`, Mandatory Quality Workflow #60 and Optional E2E Run #4 both passed (2026-12-19). Home Hero/Game Card rendered evidence and Desktop Keyboard Enter/Space evidence are recorded. Physical Owner UAT and final Owner acceptance remain pending.  
**Planning source:** feature/phase-5-finger-picker-planning  
**Implementation branch:** feature/phase-5-finger-picker-implementation  
**Related documents:** PRODUCT-REQUIREMENTS.md, TECHNICAL-SPECIFICATION.md, DESIGN-DIRECTION.md

> **Owner Amendment — 2026-12-21:** The current task bank is the 12-entry Owner-controlled source in `src/games/finger-picker/tasks.ts`. This supersedes the earlier 30-task count in this checklist. Do not edit or reformat the source file.

## 1. UAT purpose

Verify that Finger Picker accurately registers simultaneous contacts, automatically begins its countdown, selects only from contacts still active at the deadline, supplies the approved game task, and remains usable on iPhone 17 Pro Max and Desktop.

A test pass must be based on the actual implementation and recorded device/browser evidence. A design preview or unit test does not replace physical-device UAT.

## 2. Preconditions

- [x] The owner initially approved a 30-task bank on 2026-12-19, then confirmed the current 12-entry `tasks.ts` bank on 2026-12-21; uniform selection with replacement (including immediate repeats) and the “เล่นอีกรอบ” interaction remain the policy.
- [x] The owner has approved Desktop virtual markers with 32 CSS px nearest-marker removal and keyboard/assistive-technology add/remove actions.
- [ ] The owner has reviewed the detailed UI and Design Audit.
- [x] The implementation passed TypeScript → Lint → Format → Unit Test → Production Build/PWA checks on source-test commit `0b72c7cce98c92c3a6ff4094543c1f6a70b5ad89` (Quality Workflow #60).
- [x] The test build is identified by implementation branch and source-test commit SHA in the evidence log.
- [x] The implementation branch and its current Home architecture were re-inspected before UAT. Test only the Home and game-entry behavior present on that approved implementation base.

## 3. Required environments

| Environment | Required checks |
|---|---|
| iPhone 17 Pro Max — Safari, portrait | Multi-touch capture, touch release/re-entry, timing, selected marker, task readability, safe area |
| iPhone 17 Pro Max — installed PWA | Repeat the multi-touch and timer checks; standalone launch and no-scroll behavior |
| iPhone 17 Pro Max — landscape | Shared landscape instruction; no clipped controls |
| Desktop — 1366×768 | Mouse virtual markers, add/remove, countdown, result, keyboard alternative, no clipping |
| Desktop — 1920×1080 | Balanced composition, hit areas, marker/task visibility, no excessive stretching |
| Reduced motion | Selection and state feedback remain clear without relying on motion |
| Offline after successful app-shell load | Finger Picker opens and bundled task data remains available |

Record the browser and OS version actually used. Do not assume the device OS version from an older test log.

## 4. Functional test cases

### A. Game entry and navigation

- [ ] Finger Picker appears as a third game choice after implementation integration.
- [ ] The Home game card opens /games/finger-picker.
- [ ] The Home game-card entry opens the Finger Picker route using the approved Home implementation base.
- [ ] King's Cup and Spin Wheel cards still open their existing routes.
- [ ] Back opens the shared exit confirmation.
- [ ] Cancel keeps the user in Finger Picker.
- [ ] Confirm returns to Home.
- [ ] Browser back follows the existing exit-confirmation behavior.

### B. Touch collection

- [ ] One finger creates one visible marker at the contact location.
- [ ] Two simultaneous fingers create two distinct active markers.
- [ ] Additional fingers are accepted up to the real device/browser simultaneous-contact capacity.
- [ ] There is no arbitrary app-defined maximum marker count.
- [ ] Moving a held finger updates only its own marker.
- [ ] Lifting one finger removes only the matching marker.
- [ ] A pointer cancellation/lost contact does not leave a stale marker.
- [ ] The same person can touch again after lifting and create a new active marker before the deadline.
- [ ] The UI does not request player names or a player-count setup.
- [ ] The instructions clearly recommend one finger per participant.

### C. Quiet period and countdown

- [ ] With fewer than two active markers, the game does not start a countdown.
- [ ] When the second active marker arrives, the 1.5-second quiet period begins.
- [ ] A new marker during the quiet period restarts the 1.5-second quiet period.
- [ ] When 1.5 seconds pass without a new marker and at least two markers remain, the 3-second countdown starts automatically.
- [ ] No separate start/randomize button is required.
- [ ] A new marker added during the 3-second countdown joins the eligible pool immediately.
- [ ] A new marker added during countdown does not restart the countdown.
- [ ] A marker lifted during countdown is removed immediately from the eligible pool.
- [ ] A lifted participant who touches again before the deadline is eligible again.
- [ ] The countdown reaches selection at 3 seconds, not at an approximate animation end.
- [ ] If fewer than two markers remain at the deadline, nobody is selected and the game returns to collection.
- [ ] A contact added after the deadline cannot change the locked result.

### D. Selection and result

- [ ] Only the active contacts at the exact countdown deadline are eligible.
- [ ] A lifted or cancelled pointer is never selected.
- [ ] Each eligible contact has equal selection weight independent of position, duration, and arrival order.
- [ ] The result marker corresponds to the contact ID returned by the selection function.
- [ ] The selected marker is visually distinguishable without color alone.
- [ ] The game displays the built-in task assigned by the game.
- [ ] The complete task text is readable and not silently truncated.
- [ ] The displayed task matches one of the 12 current Owner-confirmed Thai task strings in `src/games/finger-picker/tasks.ts`.
- [ ] Every task has equal probability; task selection uses replacement.
- [ ] A task may repeat immediately in consecutive rounds.
- [ ] Task repeat behavior matches the owner-approved policy.
- [ ] The selected participant is not excluded from the next round.
- [ ] Pressing “เล่นอีกรอบ” clears the previous result, task, and every marker, then returns to the initial waiting state.
- [ ] Starting another round permits all participants, including the previous winner, to join again.
- [ ] Contacts from a completed round do not remain active in the next round without the approved re-entry behavior.

### E. Desktop virtual markers

- [ ] Clicking an empty play-surface position creates one virtual marker.
- [ ] Clicking within 32 CSS px of marker centers removes the nearest marker.
- [ ] Clicking exactly at the 32 CSS px threshold removes the nearest marker; a click beyond 32 CSS px adds a marker.
- [ ] When two markers are within the threshold, the closest one is removed.
- [ ] A click elsewhere adds another virtual marker.
- [ ] Virtual markers remain active until removed or the round is locked.
- [ ] The 1.5-second quiet period and 3-second countdown work the same as Mobile.
- [ ] New virtual markers during countdown are eligible.
- [ ] Removed virtual markers are not eligible at selection.
- [ ] The accessible “เพิ่ม Marker” action adds a marker using Enter/Space.
- [ ] Each active marker has its own accessible “ลบ Marker [ลำดับ]” action operable by keyboard and assistive technology.
- [ ] Keyboard add/remove actions never manually trigger selection or bypass the automatic countdown.
- [ ] There is no manual start/randomize button.
- [ ] Desktop clicks do not generate duplicate markers through compatibility events.

## 5. Resilience and boundary tests

- [ ] Rapid touch-down/up sequences do not create stale contacts or double-count one pointer.
- [ ] Pointer IDs are handled independently when contacts move or release in a different order.
- [ ] Pointercancel and lostpointercapture clear the correct contact.
- [ ] App visibility/backgrounding during collection/countdown cancels the current round and clears ephemeral contacts.
- [ ] Navigating away or unmounting clears every timer and event listener.
- [ ] A stale timer callback cannot select a result after a newer round begins.
- [ ] Fewer than two active contacts at the deadline is handled without a crash.
- [ ] No supported touch input is silently ignored due to an app-imposed cap.
- [ ] If a platform limitation prevents multi-touch, the game communicates the limitation rather than pretending to support it.
- [ ] Missing or invalid bundled task data produces a recoverable error, not a blank result.
- [ ] Reload returns to the initial waiting state; no contact/player identity is restored.
- [ ] No network request, account, or backend is required for the core game.

## 6. Visual and accessibility audit

- [ ] Finger Picker uses the approved Ink, Ink Soft, Paper, Paper Deep, Mustard, Brick, and restrained Olive tokens.
- [ ] Typography follows Chonburi for display and Anuphan for body/control copy.
- [ ] Spacing follows the 4px rhythm.
- [ ] Thai vowels, tone marks, and line wrapping are correct at real target sizes.
- [ ] Every active/removed/selected state is distinguishable without color alone.
- [ ] Meaningful state changes are announced accessibly; pointer movement is not announced continuously.
- [ ] Back and next-round controls have visible focus/pressed states and at least 44×44 CSS px target sizes.
- [ ] prefers-reduced-motion produces a clear result without requiring animation.
- [ ] No horizontal or vertical page scrolling appears during gameplay.
- [ ] Safe-area insets are respected.
- [ ] No controls or task text are clipped in portrait or Desktop target viewports.
- [ ] The cover artwork clearly differs from King's Cup and Spin Wheel, while remaining within the 1Z print-inspired identity.
- [ ] No generic AI-looking gradients, gratuitous glassmorphism, stock art, decorative metrics, generic casino styling, random 3D objects, or repetitive card/pill patterns appear.
- [ ] Every screen, component, state, and cover passes the Anti-AI Design Audit.

## 7. Mandatory Automated Quality Checks and optional regression


### Latest verification after evidence completion

| Workflow | Run | Source-test commit | Result | Scope |
|---|---|---|---|---|
| Mandatory Automated Quality Checks | [#60](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50456374053) | `0b72c7cce98c92c3a6ff4094543c1f6a70b5ad89` | **PASS** | TypeScript, Biome lint, Biome format, unit tests, production build, PWA verification |
| Optional Playwright E2E | [#4](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50456374056) | `0b72c7cce98c92c3a6ff4094543c1f6a70b5ad89` | **PASS** | 22 passed, 4 expected project-specific skips, 0 failures, 0 flaky |

The new Home Hero/Game Card test passed in both Chromium Desktop and Chromium Mobile projects. It captured one screenshot for each surface in both projects and verified that the bespoke SVG cover remains inside its parent bounds. The Keyboard test passed in Chromium Desktop: Enter added Marker 1; Space added Marker 2; Space removed Marker 2; Enter removed Marker 1. The expected Mobile skip reflects the Desktop-only Keyboard Side Rail.

All completed Playwright browser-diagnostic attachments were empty. The new screenshots, geometry JSON and report are available in [the E2E Run #4 artifact](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50456374056/artifacts/17297017013).

These are Chromium browser-regression results only. They do not replace physical iPhone 17 Pro Max Safari/PWA UAT, screen-reader testing, reduced-motion verification, or Owner acceptance. Playwright remains optional and non-gating.

### Biome Lint warning review

The successful Quality Workflow #62 completed Biome Lint with **16 non-blocking warnings and 7 informational notes**. The warning locations were reviewed:

- \`lint/style/noDescendingSpecificity\`: 9 existing selectors in \`src/games/spin-wheel/spin-wheel.css\` (lines 332, 620, 655, 696, 727, 753, 754, 764, 771) and 3 existing selectors in \`src/styles.css\` (lines 297, 458, 483).
- \`lint/complexity/noImportantStyles\`: 4 declarations in the existing global \`prefers-reduced-motion\` rule at \`src/styles.css:500\`.
- The GitHub Actions Node toolchain also emitted \`[DEP0040]\` for the deprecated \`punycode\` module. This is a tooling/runtime deprecation notice, not a browser diagnostic from the app.

These warnings are recorded as reviewed and non-blocking; no existing Home, Global, or Spin Wheel CSS was changed under this evidence-completion scope. The 7 informational notes were emitted alongside the same Biome lint analysis and did not fail the check.

### Previous verified automation baseline (before evidence additions)

| Workflow | Run | Commit | Result | Scope |
|---|---|---|---|---|
| Mandatory Automated Quality Checks | [#57](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50455367961) | `de07507b0a489d93ea715c9e664503fadd42764d` | PASS | TypeScript, Biome lint, Biome format, unit tests, production build, PWA verification |
| Optional Playwright E2E | [#1](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50455367978) | `de07507b0a489d93ea715c9e664503fadd42764d` | PASS | 19 passed, 3 expected project-specific skips, 0 failures, 0 flaky |

This is the historical pre-evidence baseline and is superseded by the latest verification table above. The new rendered Home and Keyboard evidence is recorded only against the latest source-test commit. Playwright remains optional and non-gating.

Run the mandatory checks in this exact order on the commit proposed for UAT:

- [x] TypeScript typecheck passes.
- [x] Biome lint passes with any remaining warning explicitly reviewed and reported.
- [x] Biome format check passes for changed files.
- [x] All unit tests pass, including existing King's Cup and Spin Wheel coverage.
- [x] Production build passes.
- [x] PWA artifact checks pass (manifest, service worker, Apple touch icon, and bundled WOFF2 fonts).

Playwright E2E is **optional and non-gating**. Its separate workflow may be run when browser-regression evidence is useful. A skipped or failed optional E2E run does not change the result of the mandatory Quality Checks and does not replace or block Owner UAT.

During Owner UAT, record any visible runtime errors, unhandled rejections, failed requests, or critical resource failures using the diagnostics guidance in docs/quality/DIAGNOSTICS-AND-UAT.md.

- [ ] No unrelated Home layout or existing game's behavior is modified as part of this UAT.

## 8. Evidence log

For each failure or important observation, record:

- Device model and OS version.
- Browser/version and whether Safari or installed PWA was used.
- Desktop viewport dimensions where applicable.
- Branch and commit SHA.
- Exact steps to reproduce.
- Expected behavior and actual behavior.
- Number of simultaneous contacts attempted and number visibly registered.
- Whether each contact was held, lifted, cancelled, or re-added during the countdown.
- Screenshot/video and sanitized console/runtime diagnostics where useful.

Do not record player names, personal information, or task content in diagnostic logs.

## 9. Sign-off

- [x] Owner confirmed the current 12 built-in task strings in `src/games/finger-picker/tasks.ts`, uniform selection, and repeat-with-replacement policy on 2026-12-21.
- [x] Owner has approved the “เล่นอีกรอบ” control to clear markers and return to waiting.
- [ ] Owner confirms Mobile UAT on iPhone 17 Pro Max.
- [ ] Owner confirms installed-PWA UAT.
- [ ] Owner confirms Desktop UAT, including mouse radius behavior and keyboard/assistive-technology paths.
- [ ] Owner accepts the Design Audit / Anti-AI Hard Gate.
- [ ] Owner explicitly approves Phase 5 completion.
- [ ] Owner separately authorizes merge/release/deployment.

A successful automated test run or screenshot review does not replace owner UAT. Do not merge, tag, deploy, or report Phase 5 as complete before all required gates pass.
