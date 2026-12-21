# Phase 7 — Croc Dentist UAT Checklist

**Scope:** Gameplay behavior for `/games/croc-dentist`. The Home cover surface has its own separate acceptance and is not part of this gameplay verdict.

**Current status:** **PHASE 7 CLOSED — Owner Approval granted 2026-12-21.** Gameplay UAT and focused Croc Dentist snapped-result visual re-UAT: **PASS** (Owner-reported). Mandatory Quality Gate: **PASS** — run [#50754429977](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50754429977). Optional Chromium E2E: **PASS — 42 passed, 4 skipped** — run [#50754429966](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50754429966).

**Specification:** `docs/phase-7/TECHNICAL-SPECIFICATION.md`
**Primary device:** iPhone 17 Pro Max, Safari / installed PWA.
**Desktop:** Chrome at 1366×768 and 1920×1080.

## 1. Preflight

- [x] Test the exact implementation branch/commit in the latest UAT handoff.
- [x] Open Croc Dentist from Home and confirm `/games/croc-dentist` loads without a blank screen.
- [x] Confirm the default is 10 teeth and there is exactly one trap tooth per round.
- [ ] Record iOS/browser version, PWA/Safari mode, desktop browser, tested commit, and diagnostics.

## 2. iPhone 17 Pro Max — portrait

### Tooth-count selector and layout
- [x] Select 8 teeth; exactly 8 tooth controls are visible and tappable.
- [x] Select 10 teeth; exactly 10 tooth controls are visible and tappable.
- [x] Select 12 teeth; exactly 12 tooth controls are visible and tappable.
- [x] Select 16 teeth; exactly 16 tooth controls are visible and tappable.
- [x] The active size is clearly indicated; changing size starts a fresh round and resets the remaining counter.
- [x] At 16 teeth, all 8 teeth in each row remain distinct and comfortably tappable.
- [x] Every tooth target is at least 44×44 CSS px; no tooth is clipped or outside the mouth board.
- [x] The game screen has no horizontal overflow or unintended page scrolling.

### Safe tooth and trap behavior
- [x] Press a safe tooth; it visibly depresses/marks as pressed and the remaining count decreases by one.
- [x] The pressed tooth becomes disabled and cannot be pressed again.
- [x] Continue until the trap is selected; the crocodile jaw snaps closed with the intended short animation.
- [x] The trap tooth is clearly identified and the result panel displays the penalty title and full description.
- [x] After the snap, every tooth is disabled; further taps do not change the result or select a second penalty.
- [x] Tap **เล่นรอบใหม่**; the mouth reopens, pressed states clear, the result/penalty disappears, and the same tooth-count preset starts a fresh round.
- [x] Repeat at least one full round with a different tooth-count preset.

## 3. iPhone landscape and reduced motion

- [x] Narrow-landscape instruction appears as intended.
- [x] Safe-area/system UI does not cover the selector, teeth, result, or replay control.
- [x] With Reduce Motion enabled, the snap transition is effectively immediate while the trap result and disabled state remain clear.

## 4. Desktop Chrome — 1366×768 and 1920×1080

- [x] All four tooth-count choices are visible and keyboard/mouse operable.
- [x] Mouse click on a safe tooth marks it pressed and updates the remaining count.
- [x] Mouse click on the trap tooth snaps the jaw, shows the penalty, and locks all teeth.
- [x] Enter/Space activate focused buttons; visible focus treatment remains clear.
- [x] Replay restores the selected tooth count with every tooth enabled.
- [x] No controls or result text are clipped; the game shell does not scroll in either axis.

## 5. Accessibility and diagnostics

- [x] Every tooth has a meaningful accessible name (e.g. ซี่ที่ 3) and disabled state is announced correctly.
- [x] Tooth-count controls expose their selected state.
- [x] The snapped result is announced through the live result region.
- [x] Thai task copy, vowels, tone marks, and wrapping remain legible on the physical iPhone.
- [x] Touch targets and hit areas remain usable at all four presets.
- [x] No console errors, uncaught exceptions, failed assets, or unexpected HTTP 4xx/5xx responses occur.

## 6. Evidence and verdict

Record device/browser, OS version, implementation commit, test date, steps, expected/actual result, and screenshots/video where useful.

| Evidence | Result |
|---|---|
| Unit/component tests / Automated Quality Gate | **PASS — Run [#50752172523](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50752172523)** |
| Playwright Chromium E2E | **PASS — 42 passed, 4 skipped; Run [#50752172590](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50752172590)** |
| iPhone 17 Pro Max portrait | **PASS — Owner-reported** |
| iPhone 17 Pro Max landscape | **PASS — Owner-reported** |
| Installed PWA | **PASS — Owner-reported** |
| Desktop 1366×768 and 1920×1080 | **PASS — Owner-reported** |
| Reduced Motion | **PASS — Owner-reported** |
| Final gameplay verdict | **PASS — Owner-reported 2026-12-21** |

Chromium evidence does not replace physical-device verification or Owner acceptance. Gameplay PASS requires the Owner's explicit verdict.


## Owner UAT sign-off record — 2026-12-21

**Owner-reported result: PASS for all Phase 7 gameplay UAT items.** The Owner explicitly stated “ผ่านหมด” after the iPhone 17 Pro Max and Desktop test plan was presented. This records the Owner's acceptance of all Phase 7 gameplay checks in this checklist.

This is an Owner-reported verdict, not an independently captured hardware log. Exact OS/browser build numbers and device screenshots were not supplied in this conversation and are therefore not invented here. Automated Playwright E2E status is tracked separately and is non-gating under `docs/quality/DIAGNOSTICS-AND-UAT.md`.


## Automated verification update — 2026-12-21

- Mandatory Quality Gate: **PASS** — TypeScript, Biome Lint, Biome Format, Unit Tests, Production Build, PWA Output. [Run #50752172523](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50752172523).
- Optional Chromium E2E: **PASS — 42 passed, 4 skipped**. [Run #50752172590](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50752172590).
- Owner-reported physical-device/gameplay UAT: **PASS** (2026-12-21).
- Source-level Design Hard Gate: **PASS** — result-panel contrast is corrected to 14.36:1 and verified by rendered-style regression tests. Focused Owner visual re-UAT on iPhone 17 Pro Max and Desktop: **PASS — Owner-reported 2026-12-21**; the original gameplay UAT PASS is retained. Separate Owner Approval for phase closure: **APPROVED — Phase 7 CLOSED (2026-12-21).**


## Focused visual re-UAT after contrast correction — 2026-12-21

This is a separate, narrowly scoped visual check after the approved result-panel color correction. It does not replace or invalidate the original Owner-reported gameplay UAT PASS above.

- [x] Automated rendered-style check confirms Text Light `#F8F3E8` on Ink Soft `#24221D` at **14.36:1** in Desktop and Mobile Chromium.
- [x] Owner visually checks the result state on iPhone 17 Pro Max.
- [x] Owner visually checks the result state on Desktop.
- [x] Owner reports the result state passes visual inspection after the color-only change.

Target state: Croc Dentist snapped penalty result (`.croc-result-card.is-snapped`); Mustard remains its border and the Brick mouth artwork is unchanged.


**Owner visual re-UAT sign-off — 2026-12-21:** The Owner explicitly reported “ผ่านหมด” after running the requested focused checks. Record the Croc Dentist snapped penalty result panel as visually accepted on iPhone 17 Pro Max and Desktop. This is an Owner-reported result; exact OS/browser versions and screenshots were not supplied. Final phase closure: **APPROVED — Phase 7 CLOSED (2026-12-21).**


## Owner Approval and Phase Closure — 2026-12-21

- **Owner Approval:** APPROVED.
- **Phase 7 status:** CLOSED.
- Original gameplay UAT: PASS.
- Focused visual re-UAT after the Result Panel contrast correction: PASS — iPhone 17 Pro Max and Desktop (Owner-reported).
- Design Hard Gate: PASS.
- Mandatory Quality Gate: PASS — [Run #50754429977](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50754429977).
- Optional Chromium E2E (non-gating): PASS — 42 passed, 4 skipped — [Run #50754429966](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50754429966).
- Merge / Deploy: not performed; Owner Approval applies to phase closure only.
