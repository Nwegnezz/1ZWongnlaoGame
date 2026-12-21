# Phase 6 — Drinking Dice Gameplay Design Audit

**Status:** **BLOCKED — one WCAG AA text-contrast failure requires an approved visual correction.**
**Reviewed branch:** `feature/phase-7-croc-dentist`
**Reviewed source commit:** `bec3683102be809a1623b7e5a2fc222852c68b90`
**Owner gameplay UAT:** PASS (Owner-reported 2026-12-21).
**Automated Quality Gate:** PASS — [Run #50750666245](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666245).
**Optional Chromium E2E:** PASS — 38 passed, 4 skipped — [Run #50750666217](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50750666217).

This audit reviews the Drinking Dice gameplay screen, not the already accepted Home cover-color follow-up.

## 1. Design System and Anti-AI review

| Area | Result | Finding |
|---|---|---|
| 1Z visual identity | **PASS — source review** | Dark-first Ink / Ink Soft surfaces, warm Paper, Mustard, Brick and restrained Olive; no generic neon or purple/blue gradients. |
| Game object | **PASS — source review** | Three bespoke CSS 3D dice with controlled SVG pip faces; the dice are meaningful game objects, not decorative random 3D blobs. |
| Primary interaction | **PASS — source review + E2E** | One large semantic dice-tray button starts a roll. No redundant secondary roll button. |
| Motion and feedback | **PASS — source review + E2E** | Staggered roll animation, disabled tray while rolling, clear result panel, one latest result only. |
| Shake permission and fallback | **PASS — source review + E2E simulation** | Permission is requested from a direct user gesture; denial does not remove tap-to-roll. Browser test simulates granted/denied permission and synthetic motion events. Real iOS sensor behavior remains covered by Owner UAT, not by that simulation. |
| Reduced motion | **PASS — source review + E2E** | Rapid dice animation is removed and the result resolves through the reduced-duration path. |
| Keyboard / semantics | **PASS — source review** | Dice tray and navigation controls are semantic buttons with global visible focus treatment. |
| Viewport / responsive | **PASS — source review + E2E** | Shared game shell is viewport-bound and includes safe-area padding; browser checks cover Desktop and mobile Chromium viewports. |
| Anti-AI gate | **PASS — source review** | Bespoke object, tactile tray texture, flat palette, natural Thai copy; no stock artwork, gratuitous glass, neon or generic casino dashboard. |

## 2. Contrast hard gate

<badge>FAIL — WCAG AA</badge>

The Brick result variant currently renders normal-size description text using Paper on Brick:

- Source: `src/games/drinking-dice/drinking-dice.css`, selector `.dice-result-card--brick`.
- Foreground: Paper `#F2EBDD`.
- Background: Brick `#B95740`.
- Calculated contrast: **3.93:1**.
- Affected copy: `.dice-result-desc`, 13–15 CSS px, plus the compact result badge.

Normal text requires at least **4.5:1**. The visual design is coherent, but this color combination fails the project's contrast requirement.

## 3. Recommended correction

Use the existing Ink Soft surface for the Brick result variant and retain Brick as the visible accent/border:

```css
.dice-result-card--brick {
  color: var(--text-light);
  background: var(--ink-soft);
  border-color: var(--brick);
}
```

Text Light `#F8F3E8` on Ink Soft `#24221D` is approximately **14.36:1**. This introduces no new token and preserves the Brick identity as a strong result accent. The Mustard, Paper and Olive result variants remain unchanged.

This is a recommendation only; no gameplay CSS was changed by this audit. Owner approval is required before applying the visual correction. After implementation, repeat focused visual UAT for the Brick result state on iPhone 17 Pro Max and Desktop.

## 4. Acceptance

- Gameplay source and automated tests: **PASS**.
- Owner-reported gameplay UAT: **PASS**.
- Visual system / Anti-AI source review: **PASS**.
- Result-panel contrast: **FAIL — pending approved correction and focused re-UAT**.
- Final Design Hard Gate / phase closure: **PENDING**.
