# Phase 9 — Drinking Dice Sound Design Audit

**Status:** Owner-approved Dice Rattle direction — 2026-12-22. Implementation review and final Design Hard Gate: **PENDING**. Automated Quality Gate: **PENDING**. Physical Owner UAT: **PENDING**. Croc Dentist sound is out of scope.

## 1. Scope reviewed

- Shared Web Audio engine extension for cached noise-buffer voices.
- Drinking Dice Dice Rattle, Dice Settle, and Triple Accent.
- Audio activation on direct tray roll gesture and silent unlock on explicit shake-mode gesture.
- Existing result-commit event remains the source of truth for Settle and Triple.
- Existing CSS 3D dice, tray control, result card, and shake permission UI remain visually unchanged.

## 2. Design Hard Gate

| Area | Result | Audit requirement |
|---|---|---|
| 1Z identity / Anti-AI | **PENDING** | Original synthesized sound character; no stock audio, third-party sound pack, or generic game template. |
| Tactile Dice Rattle | **PENDING** | Irregular impacts with a clear taper; three-dice collisions should read as a physical tray event rather than a continuous buzz. |
| Result feedback | **PENDING** | Settle occurs exactly when the existing result is committed; Triple Accent is distinct and triple-only. |
| Interaction hierarchy | **PENDING** | Keep one tray action. No additional roll button, step, or sound settings UI. |
| Motion and reduced motion | **PENDING** | Normal sound cadence fits the existing 1,650 ms roll; compact pattern fits the 180 ms reduced-motion settle path. |
| Audio activation | **PENDING** | Tray tap activates audio from its gesture. Shake-mode activation silently unlocks audio before permission; no sound on toggle. |
| Mute / failure tolerance | **PENDING** | Muting stops tone and noise voices immediately. Missing/interrupted Web Audio never blocks gameplay. |
| Accessibility / responsive UI | **PENDING** | No visual or keyboard behavior regression; existing controls remain unchanged. |
| RNG integrity | **PENDING** | Noise-buffer generation uses a private deterministic seed and never consumes the dice game's Math.random stream. A regression test must prove this. |
| Non-regression | **PENDING** | Spin Wheel, Finger Picker, Croc Dentist, King's Cup, dice rules, task sources, and gameplay logic remain untouched. |

## 3. Design references and principles applied

- **1Z Design System:** established Ink / Ink Soft / Paper / Mustard / Brick / Olive system, existing dice tray as a tactile object, and short purposeful interaction feedback.
- **1Z Anti-AI Design Guidelines:** distinct bespoke sound identity instead of stock effects, avoid unnecessary UI or decorative feedback.
- **1Z Master Design Rules:** Feedback and system status, Cognitive Load, Fitts's Law, recognition over recall, mobile-first one-hand use, and reduced-motion support.
- **Sound identity:** irregular noise impacts are assigned to rolling, one dull tray impact to settling, and a separate rising three-note signature to a committed triple. The sound sequence follows the existing action and result rather than changing game mechanics.

## 4. Required evidence

| Evidence | Result |
|---|---|
| Source review of changed audio engine and provider | **PENDING** |
| Source review of Drinking Dice event integration | **PENDING** |
| TypeScript / Biome Lint / Biome Format | **PENDING** |
| Unit tests for noise buffer reuse, voice cleanup, mute, reduced-motion pattern and triple-only cue | **PENDING** |
| Production Build and PWA verification | **PENDING** |
| No added audio asset / remote dependency | **PENDING** |
| iPhone 17 Pro Max Safari — tap-to-roll audio | **PENDING — Owner UAT** |
| iPhone 17 Pro Max Safari — shake-to-roll audio | **PENDING — Owner UAT** |
| iPhone installed PWA — tap and shake audio | **PENDING — Owner UAT** |
| Desktop — tap-to-roll audio | **PENDING — Owner UAT** |
| Triple Accent / non-triple behavior | **PENDING — Owner UAT** |
| Mute, reduced motion, and failure tolerance | **PENDING — Owner UAT** |

**Audit conclusion:** Design direction is approved, but no implementation or UAT item is considered passed until evidence is recorded. Phase 9 remains open. Do not begin Croc Dentist sound work without separate Owner approval after Drinking Dice closure.
