# Phase 6 — Drinking Dice (3-Dice Hi-Lo) Technical Specification

**Status:** Owner-approved scope complete. **Phase 6 CLOSED — Owner Approval granted 2026-12-21.** Gameplay UAT, focused Result Panel visual re-UAT, Design Hard Gate and mandatory Automated Quality Gate: **PASS**.
**Implementation branch:** `feature/phase-6-drinking-dice`
**Base:** `fix/phase-4-baseline-quality-gate`
**Scope:** New playable game `/games/drinking-dice` with 3 CSS-3D dice, Hi-Lo-inspired drinking rules, and shake-to-roll via `DeviceMotionEvent` with tap/click/keyboard fallback.

## 1. Confirmed product decisions

- **Game name & route:** `Drinking Dice` (`/games/drinking-dice`).
- **Dice count:** 3 standard 6-sided dice (values `1`–`6`, total `3`–`18`), Hi-Lo party drinking style.
- **No setup:** App supplies a standard Thai drinking rule set out of the box (no player names, no player-count input, no betting/chips/real-money mechanics).
- **Rule priority:**
  1. **Triple (ตอง 1-1-1 to 6-6-6)** overrides all other rules.
  2. **11 Hi-Lo (รวม 11, ไม่ตอง)** overrides normal sum/high-low rules.
  3. **Pair / Double (คู่)** gives a specific rule and takes precedence over generic High/Low.
  4. **High (สูง 12–17)** / **Low (ต่ำ 4–10)** when neither triple, 11 Hi-Lo, nor pair applies.
- **Interaction:** Shake the phone (opt-in `DeviceMotionEvent` with iOS permission button) **or** tap/click/activate the dice tray directly to roll. No separate secondary roll button required; tray is a semantic `<button>`.
- **3D Animation:** Dramatic CSS 3D cube tumbling animation with staggered landing across the 3 dice for suspense. While rolling, further rolls/shakes are locked until the animation completes.
- **Reduced motion:** When `prefers-reduced-motion: reduce` is active, skip rapid 3D spinning and show the resolved dice faces cleanly with a brief fade.
- **Persistence:** Session resets on reload (no `localStorage` persistence).
- **History:** Single latest roll only to preserve viewport-bound clarity (`100dvh`, no two-axis scrolling).
- **Audio & haptics:** Deferred (not included in Phase 6 baseline, consistent with Phases 1–5).

## 2. Design & accessibility constraints

- Follows `docs/design/DESIGN-SYSTEM.md`, `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`, and `docs/design/MASTER-DESIGN-RULES.md`.
- Flat, tactile print-inspired 1Z surfaces using approved tokens only: `Ink`, `Ink Soft`, `Paper`, `Paper Deep`, `Mustard`, `Brick`, `Olive`, `Text Light`, `Text Dark`.
- No Unicode dice glyphs (`⚀`–`⚅`); pips are rendered with bespoke CSS/inline SVG dots.
- No casino felt, neon gradients, or glassmorphism.
- Home card uses `ink` surface (`#191814`) with `paper` text (`#F8F3E8`, WCAG AA contrast > 15:1) and `olive` (`#777A53`) as a supporting accent in the cover artwork, avoiding text-contrast failure of light/dark text directly on `olive` (~4.06:1).
- Shake toggle uses explicit `DeviceMotionEvent.requestPermission()` on iOS Safari (HTTPS + user gesture); denied or unsupported devices smoothly continue using tap/click/keyboard.
- Preserves Phase 1 shared back-to-Home exit confirmation and narrow landscape notice.
- All controls meet at least 44×44 CSS px touch targets with visible focus states.

## 3. Module structure

- `src/games/drinking-dice/model.ts`: pure types, `rollDice`, `getDiceTotal`, `classifyRoll`, deterministic RNG injection.
- `src/games/drinking-dice/rules.ts`: editable Thai 3-dice Hi-Lo drinking rules table.
- `src/games/drinking-dice/useShakeToRoll.ts`: `DeviceMotionEvent` opt-in permission & shake-threshold hook with cleanup.
- `src/games/drinking-dice/DiceCube.tsx`: pure CSS 3D 6-sided die with inline SVG/CSS pips and landing transform angles.
- `src/games/drinking-dice/DrinkingDicePage.tsx`: viewport-bound game shell, shake toggle, interactive dice tray, result panel, aria-live region.
- `src/games/drinking-dice/drinking-dice.css`: scoped styles only.
- `src/games/drinking-dice/model.test.ts`: deterministic unit tests for rolling, classification, triples, 11 Hi-Lo, pairs, High/Low, and bounds.

## 4. Known constraints / pre-existing issues

- `src/games/finger-picker/tasks.test.ts` has a pre-existing TypeScript error (`TS2493`) on the base branch; left untouched to preserve strict Phase 6 scope.
- Physical iOS `DeviceMotionEvent` shake sensitivity requires owner UAT on iPhone 17 Pro Max over HTTPS.


## 5. UAT and acceptance

The owner-run gameplay UAT matrix is maintained in [`docs/phase-6/UAT-CHECKLIST.md`](./UAT-CHECKLIST.md). It separates Chromium automation from iPhone 17 Pro Max Safari / installed-PWA evidence. iOS motion permission and physical accelerometer behavior require a secure-origin physical-device test; they cannot be marked PASS from unit tests or desktop emulation.


## 6. Phase closure and Owner Approval

- **Owner Approval:** APPROVED — 2026-12-21.
- **Phase status:** CLOSED.
- Gameplay Owner UAT: PASS.
- Focused Result Panel visual re-UAT: PASS on iPhone 17 Pro Max and Desktop (Owner-reported).
- Design Hard Gate: PASS; normal text contrast on the updated Result Panel is 14.36:1.
- Mandatory Quality Gate: PASS — TypeScript, Biome Lint, Biome Format, Unit Tests, Production Build and PWA Output.
- Merge / Deploy: **not performed**; this approval closes the phase only.
