# Phase 7 — Croc Dentist Gameplay Design Audit

**Status:** **BLOCKED — one WCAG AA text-contrast failure requires an approved visual correction.**
**Reviewed branch:** `feature/phase-7-croc-dentist`
**Reviewed source commit:** `bec3683102be809a1623b7e5a2fc222852c68b90`
**Owner gameplay UAT:** PASS (Owner-reported 2026-12-21).
**Automated Quality Gate:** PASS — [Run #50750666245](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666245).
**Optional Chromium E2E:** PASS — 38 passed, 4 skipped — [Run #50750666217](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666217).

## 1. Design System and Anti-AI review

| Area | Result | Finding |
|---|---|---|
| 1Z visual identity | **PASS — source review** | Dark-first Ink / Ink Soft, Olive crocodile, Brick mouth, Paper teeth and Mustard highlights use the established flat palette. |
| Game object | **PASS — source review** | Original inline SVG upper snout and custom jaw/tooth geometry create a recognizable Croc Dentist object. |
| Interaction hierarchy | **PASS — source review + E2E** | Direct tooth-count choices (8 / 10 / 12 / 16), one trap tooth, safe press, snap result and one replay action. No player-name or player-count setup. |
| Feedback and state | **PASS — source review + E2E** | Remaining count, depressed/disabled safe teeth, visible trap identification, snap state and replay reset. |
| Touch targets | **PASS — source E2E + Owner UAT** | Existing geometry test measures tooth controls at 390px and 440px mobile viewports for all four presets; Owner reported physical-device UAT PASS. |
| Accessibility semantics | **PASS — source review** | Native buttons, labelled tooth positions, `aria-pressed` size selectors, disabled state and live result region; global focus treatment is present. |
| Reduced motion | **PASS — source review + E2E** | Snap transitions collapse to 0.01ms under `prefers-reduced-motion`. |
| Viewport / safe areas | **PASS — source review + E2E + Owner UAT** | Shared viewport-bound game shell and narrow-landscape instruction are retained. |
| Anti-AI gate | **PASS — source review** | Bespoke crocodile illustration and tactile flat shapes; no stock art, neon gradient, glass panels or generic casino treatment. |

## 2. Contrast hard gate

<badge>FAIL — WCAG AA</badge>

The snapped penalty result currently renders normal-size text using Paper on Brick:

- Source: `src/games/croc-dentist/croc-dentist.css`, selector `.croc-result-card.is-snapped`.
- Foreground: Paper `#F2EBDD`.
- Background: Brick `#B95740`.
- Calculated contrast: **3.93:1**.
- Affected copy: `.croc-result-desc`, 12–14 CSS px, and the compact penalty badge.

Normal text requires at least **4.5:1**. This does not meet the project's contrast hard gate.

## 3. Recommended correction

Retain the existing dark result-card base and Mustard snap border, but do not override the base Ink Soft background with Brick:

```css
.croc-result-card.is-snapped {
  color: var(--text-light);
  background: var(--ink-soft);
  border-color: var(--mustard);
}
```

Text Light `#F8F3E8` on Ink Soft `#24221D` is approximately **14.36:1**. Brick remains the crocodile mouth/interior color, while the Mustard border continues to emphasize the snap result. No new design token is needed.

This is a recommendation only; no gameplay CSS was changed by this audit. Owner approval is required before applying the visual correction. After implementation, repeat focused visual UAT for the snapped penalty result on iPhone 17 Pro Max and Desktop.

## 4. Acceptance

- Gameplay source and automated tests: **PASS**.
- Owner-reported gameplay UAT: **PASS**.
- Visual system / Anti-AI source review: **PASS**.
- Snapped result-panel contrast: **FAIL — pending approved correction and focused re-UAT**.
- Final Design Hard Gate / phase closure: **PENDING**.
