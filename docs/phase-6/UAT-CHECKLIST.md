# Phase 6 — Drinking Dice Gameplay UAT Checklist

**Scope:** Gameplay behavior for `/games/drinking-dice`. The Home cover color has its own separate accepted UAT record and is not part of this gameplay verdict.

**Current status:** Owner-reported Gameplay UAT: **PASS** (2026-12-21). The Owner explicitly confirmed that all checklist items passed. Automated Chromium E2E remains a separate non-gating diagnostic and must be recorded independently; earlier E2E run failures were test-authoring mismatches and have been corrected for rerun.

**Specification:** `docs/phase-6/TECHNICAL-SPECIFICATION.md`
**Primary device:** iPhone 17 Pro Max, Safari / installed PWA.
**Desktop:** Chrome at 1366×768 and 1920×1080.

## 1. Preflight and environment

- [ ] Test the exact implementation branch/commit in the latest UAT handoff.
- [ ] Open `/games/drinking-dice` through Home and confirm the route loads without a blank screen.
- [ ] Confirm the dice tray, all three dice, result panel, and Home/back control are visible.
- [ ] For iOS motion permission, use a secure HTTPS origin and tap the permission control directly; plain LAN HTTP is not a valid substitute for the iOS motion-permission path.
- [ ] Record iOS version, Safari/PWA mode, browser version, tested commit, and console/runtime diagnostics.

## 2. iPhone 17 Pro Max — portrait

### Tap-to-roll and feedback
- [ ] Tap the dice tray once; all three dice begin the roll animation.
- [ ] Confirm the tray becomes disabled while the dice are rolling.
- [ ] Tap repeatedly while rolling; no extra roll starts and the current result is not replaced.
- [ ] Wait for all dice to settle; the tray becomes available again and the result panel shows the three values, total, Hi-Lo label, rule badge, title, and full Thai rule description.
- [ ] Tap again after the result; a new roll begins normally.
- [ ] Confirm the result panel does not clip Thai text or cause page overflow.

### Shake-to-roll permission and sensor behavior
- [ ] Tap **เปิดโหมดเขย่า**; iOS presents its motion permission prompt from that user gesture.
- [ ] Grant permission; the control changes to the active shake state.
- [ ] Shake the iPhone intentionally; one roll begins and the tray locks during the animation.
- [ ] Further motion while the roll is in progress does not queue another roll.
- [ ] After the roll settles, a later deliberate shake can initiate the next roll.
- [ ] Disable shake mode; motion no longer initiates rolls, while tap-to-roll remains available.
- [ ] Deny permission (or revoke it in iOS settings), re-enter the game if necessary, and confirm the UI reports denial without breaking tap-to-roll.
- [ ] Normal handling/walking motion does not repeatedly trigger unintended rolls.
- [ ] If permission is unsupported or unavailable, tap-to-roll remains fully usable.

### Rule/result coverage
- [ ] Observe at least one triple result and confirm the matching triple rule appears.
- [ ] Observe an 11 total with no triple; confirm **11 ไฮโล** takes priority over a pair rule.
- [ ] Observe a pair; confirm the pair-specific rule takes priority over generic High/Low.
- [ ] Observe a non-pair total from 4–10; confirm the Low rule appears.
- [ ] Observe a non-pair total from 12–17; confirm the High rule appears.
- [ ] Confirm each result includes correct dice values, total, badge, title, and full description.

## 3. iPhone 17 Pro Max — landscape and reduced motion

- [ ] The existing narrow-landscape instruction behaves as intended.
- [ ] No control is clipped by the notch, safe areas, or system UI.
- [ ] With iOS Reduce Motion enabled, the result resolves without rapid tumbling and the game remains usable.

## 4. Desktop Chrome — 1366×768 and 1920×1080

- [ ] Dice tray and all three dice are fully visible without clipping.
- [ ] Click the tray; rolling, locking, settling, result display, and subsequent roll all work.
- [ ] Keyboard Tab reaches the tray; Enter and Space each activate it.
- [ ] Visible focus indication is clear.
- [ ] No horizontal or vertical game-shell scrolling is introduced.
- [ ] Shake controls are hidden when motion is unsupported, or display a truthful permission state when the browser exposes the API.

## 5. Accessibility and diagnostics

- [ ] Interactive targets are comfortable and at least 44×44 CSS px where required.
- [ ] Thai text, vowels, tone marks, and line wrapping are legible on the actual device.
- [ ] Reduced-motion behavior is respected.
- [ ] Result announcements are exposed through the live result region.
- [ ] No console errors, uncaught exceptions, failed assets, or unexpected HTTP 4xx/5xx responses occur.

## 6. Evidence and verdict

Record device/browser, OS version, implementation commit, test date, steps, expected/actual result, and screenshots/video where useful.

| Evidence | Result |
|---|---|
| Unit/component tests / Phase 7 quality workflow | Existing — verify latest run |
| Playwright Chromium E2E | Pending new run |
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
