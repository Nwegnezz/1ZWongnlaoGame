# Phase 7 — Croc Dentist UAT Checklist

**Scope:** Gameplay behavior for `/games/croc-dentist`. The Home cover surface has its own separate acceptance and is not part of this gameplay verdict.

**Current status:** Owner-reported Gameplay UAT: **PASS** (2026-12-21). All functional checklist items are marked complete from the Owner's report. Automated Quality Gate: **PASS** on commit `bec3683102be809a1623b7e5a2fc222852c68b90`. Optional Playwright Chromium E2E: **PASS — 38 passed, 4 skipped** (non-gating), run [#50750666217](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666217). Exact OS/browser build numbers and owner screenshots were not supplied here and are not invented.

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
| Unit/component tests / Automated Quality Gate | **PASS — Run [#50750666245](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666245)** |
| Playwright Chromium E2E | **PASS — 38 passed, 4 skipped; Run [#50750666217](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666217)** |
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

- Mandatory Quality Gate: **PASS** — TypeScript, Biome Lint, Biome Format, Unit Tests, Production Build, PWA Output. [Run #50750666245](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666245).
- Optional Chromium E2E: **PASS — 38 passed, 4 skipped**. [Run #50750666217](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666217).
- Owner-reported physical-device/gameplay UAT: **PASS** (2026-12-21).
- Design Hard Gate: **BLOCKED** by the result-panel text-contrast finding in `docs/phase-7/DESIGN-AUDIT.md`. The gameplay UAT verdict remains recorded as PASS; phase closure remains pending resolution of the independent Design Hard Gate and explicit Owner Approval.
