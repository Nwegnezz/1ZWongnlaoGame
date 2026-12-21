# Phase 6 — Drinking Dice Gameplay UAT Checklist

**Scope:** Gameplay behavior for `/games/drinking-dice`. The Home cover color has its own separate accepted UAT record and is not part of this gameplay verdict.

**Current status:** **PHASE 6 CLOSED — Owner Approval granted 2026-12-21.** Gameplay UAT and focused Drinking Dice Brick Result Panel visual re-UAT: **PASS** (Owner-reported). Mandatory Quality Gate: **PASS** — run [#50754429977](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50754429977). Optional Chromium E2E: **PASS — 42 passed, 4 skipped** — run [#50754429966](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50754429966).

**Specification:** `docs/phase-6/TECHNICAL-SPECIFICATION.md`
**Primary device:** iPhone 17 Pro Max, Safari / installed PWA.
**Desktop:** Chrome at 1366×768 and 1920×1080.

## 1. Preflight and environment

- [x] Test the exact implementation branch/commit in the latest UAT handoff.
- [x] Open `/games/drinking-dice` through Home and confirm the route loads without a blank screen.
- [x] Confirm the dice tray, all three dice, result panel, and Home/back control are visible.
- [x] For iOS motion permission, use a secure HTTPS origin and tap the permission control directly; plain LAN HTTP is not a valid substitute for the iOS motion-permission path.
- [ ] Record iOS version, Safari/PWA mode, browser version, tested commit, and console/runtime diagnostics.

## 2. iPhone 17 Pro Max — portrait

### Tap-to-roll and feedback
- [x] Tap the dice tray once; all three dice begin the roll animation.
- [x] Confirm the tray becomes disabled while the dice are rolling.
- [x] Tap repeatedly while rolling; no extra roll starts and the current result is not replaced.
- [x] Wait for all dice to settle; the tray becomes available again and the result panel shows the three values, total, Hi-Lo label, rule badge, title, and full Thai rule description.
- [x] Tap again after the result; a new roll begins normally.
- [x] Confirm the result panel does not clip Thai text or cause page overflow.

### Shake-to-roll permission and sensor behavior
- [x] Tap **เปิดโหมดเขย่า**; iOS presents its motion permission prompt from that user gesture.
- [x] Grant permission; the control changes to the active shake state.
- [x] Shake the iPhone intentionally; one roll begins and the tray locks during the animation.
- [x] Further motion while the roll is in progress does not queue another roll.
- [x] After the roll settles, a later deliberate shake can initiate the next roll.
- [x] Disable shake mode; motion no longer initiates rolls, while tap-to-roll remains available.
- [x] Deny permission (or revoke it in iOS settings), re-enter the game if necessary, and confirm the UI reports denial without breaking tap-to-roll.
- [x] Normal handling/walking motion does not repeatedly trigger unintended rolls.
- [x] If permission is unsupported or unavailable, tap-to-roll remains fully usable.

### Rule/result coverage
- [x] Observe at least one triple result and confirm the matching triple rule appears.
- [x] Observe an 11 total with no triple; confirm **11 ไฮโล** takes priority over a pair rule.
- [x] Observe a pair; confirm the pair-specific rule takes priority over generic High/Low.
- [x] Observe a non-pair total from 4–10; confirm the Low rule appears.
- [x] Observe a non-pair total from 12–17; confirm the High rule appears.
- [x] Confirm each result includes correct dice values, total, badge, title, and full description.

## 3. iPhone 17 Pro Max — landscape and reduced motion

- [x] The existing narrow-landscape instruction behaves as intended.
- [x] No control is clipped by the notch, safe areas, or system UI.
- [x] With iOS Reduce Motion enabled, the result resolves without rapid tumbling and the game remains usable.

## 4. Desktop Chrome — 1366×768 and 1920×1080

- [x] Dice tray and all three dice are fully visible without clipping.
- [x] Click the tray; rolling, locking, settling, result display, and subsequent roll all work.
- [x] Keyboard Tab reaches the tray; Enter and Space each activate it.
- [x] Visible focus indication is clear.
- [x] No horizontal or vertical game-shell scrolling is introduced.
- [x] Shake controls are hidden when motion is unsupported, or display a truthful permission state when the browser exposes the API.

## 5. Accessibility and diagnostics

- [x] Interactive targets are comfortable and at least 44×44 CSS px where required.
- [x] Thai text, vowels, tone marks, and line wrapping are legible on the actual device.
- [x] Reduced-motion behavior is respected.
- [x] Result announcements are exposed through the live result region.
- [x] No console errors, uncaught exceptions, failed assets, or unexpected HTTP 4xx/5xx responses occur.

## 6. Evidence and verdict

Record device/browser, OS version, implementation commit, test date, steps, expected/actual result, and screenshots/video where useful.

| Evidence | Result |
|---|---|
| Unit/component tests / Automated Quality Gate | **PASS — Run [#50752172523](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50752172523)** |
| Playwright Chromium E2E | **PASS — 42 passed, 4 skipped; Run [#50752172590](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50752172590)** |
| iPhone 17 Pro Max Safari portrait | **PASS — Owner-reported** |
| iPhone 17 Pro Max landscape | **PASS — Owner-reported** |
| Installed PWA | **PASS — Owner-reported** |
| Desktop 1366×768 and 1920×1080 | **PASS — Owner-reported** |
| Reduced Motion | **PASS — Owner-reported** |
| Final gameplay verdict | **PASS — Owner-reported 2026-12-21** |

Chromium evidence does not prove iOS Safari motion permission, physical accelerometer behavior, installed-PWA behavior, or physical-device usability. Gameplay PASS requires the Owner's explicit verdict.


## Owner UAT sign-off record — 2026-12-21

**Owner-reported result: PASS for all Phase 6 gameplay UAT items.** The Owner explicitly stated “ผ่านหมด” after the iPhone 17 Pro Max and Desktop test plan was presented. This records the Owner's acceptance of all Phase 6 gameplay checks in this checklist.

This is an Owner-reported verdict, not an independently captured hardware log. Exact OS/browser build numbers and device screenshots were not supplied in this conversation and are therefore not invented here. Automated Playwright E2E status is tracked separately and is non-gating under `docs/quality/DIAGNOSTICS-AND-UAT.md`.


## Automated verification update — 2026-12-21

- Mandatory Quality Gate: **PASS** — TypeScript, Biome Lint, Biome Format, Unit Tests, Production Build, PWA Output. [Run #50752172523](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50752172523).
- Optional Chromium E2E: **PASS — 42 passed, 4 skipped**. [Run #50752172590](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50752172590).
- Owner-reported physical-device/gameplay UAT: **PASS** (2026-12-21).
- Source-level Design Hard Gate: **PASS** — result-panel contrast is corrected to 14.36:1 and verified by rendered-style regression tests. Focused Owner visual re-UAT on iPhone 17 Pro Max and Desktop: **PASS — Owner-reported 2026-12-21**; the original gameplay UAT PASS is retained. Separate Owner Approval for phase closure: **APPROVED — Phase 6 CLOSED (2026-12-21).**


## Focused visual re-UAT after contrast correction — 2026-12-21

This is a separate, narrowly scoped visual check after the approved result-panel color correction. It does not replace or invalidate the original Owner-reported gameplay UAT PASS above.

- [x] Automated rendered-style check confirms Text Light `#F8F3E8` on Ink Soft `#24221D` at **14.36:1** in Desktop and Mobile Chromium.
- [x] Owner visually checks the result state on iPhone 17 Pro Max.
- [x] Owner visually checks the result state on Desktop.
- [x] Owner reports the result state passes visual inspection after the color-only change.

Target state: Drinking Dice Brick-tone result (`.dice-result-card--brick`); Brick remains its border/accent.


**Owner visual re-UAT sign-off — 2026-12-21:** The Owner explicitly reported “ผ่านหมด” after running the requested focused checks. Record the Drinking Dice Brick result panel as visually accepted on iPhone 17 Pro Max and Desktop. This is an Owner-reported result; exact OS/browser versions and screenshots were not supplied. Final phase closure: **APPROVED — Phase 6 CLOSED (2026-12-21).**


## Owner Approval and Phase Closure — 2026-12-21

- **Owner Approval:** APPROVED.
- **Phase 6 status:** CLOSED.
- Original gameplay UAT: PASS.
- Focused visual re-UAT after the Result Panel contrast correction: PASS — iPhone 17 Pro Max and Desktop (Owner-reported).
- Design Hard Gate: PASS.
- Mandatory Quality Gate: PASS — [Run #50754429977](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50754429977).
- Optional Chromium E2E (non-gating): PASS — 42 passed, 4 skipped — [Run #50754429966](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50754429966).
- Merge / Deploy: not performed; Owner Approval applies to phase closure only.
