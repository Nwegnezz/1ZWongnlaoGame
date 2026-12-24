# Phase 7 — Croc Dentist Technical Specification

**Status:** Owner-approved scope complete. **Phase 7 CLOSED — Owner Approval granted 2026-12-21.** Gameplay UAT, focused snapped-result visual re-UAT, Design Hard Gate and mandatory Automated Quality Gate: **PASS**.
**Target branch:** `feature/phase-7-croc-dentist` (note: sandboxed runs leave files in the working tree for owner branching/commit).
**Scope:** New playable game `/games/croc-dentist` with bespoke inline SVG crocodile jaw, selectable tooth count (`8 / 10 / 12 / 16`), 1 uniform trap tooth per round, snap animation, and instant new round reset.

## 1. Confirmed product decisions

- **Game name & route:** `Croc Dentist` (`/games/croc-dentist`).
- **Tooth count selector:** Quick-pick chips directly selecting **8, 10, 12, or 16 teeth** (default **10**). No player-name or player-count inputs.
- **Trap selection:** Exactly **1 trap tooth** per round selected uniformly from `0..toothCount - 1` using an injectable pure function.
- **Interaction:**
  - Safe tooth: immediately depresses/marks pressed and becomes disabled.
  - Trap tooth: snaps the jaw closed (`380ms` short animation; instant under `prefers-reduced-motion`), disables remaining teeth, and reveals a drinking penalty card.
  - Remaining counter displayed concisely (e.g. `เหลือ 6 ซี่`).
  - Single **“เล่นรอบใหม่”** button resets all teeth and chooses a new random trap tooth immediately.
- **Penalties:** App-supplied short colloquial Thai drinking penalty bank (random with replacement when snapped).
- **Persistence:** Resets on page reload (no `localStorage`).
- **Audio & haptics:** Deferred (consistent with Phases 1–6).

## 2. Design & accessibility constraints

- Follows `docs/design/DESIGN-SYSTEM.md`, `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`, and `docs/design/MASTER-DESIGN-RULES.md`.
- Flat, print-inspired 1Z SVG crocodile artwork using approved tokens only: `Olive` (body), `Ink` (outline/shadow), `Paper` (teeth), `Paper Deep` (muted/pressed teeth), `Brick` (mouth interior/tongue/trap highlight), `Mustard` (active highlights).
- Home card uses `paper-deep` (`#E7DDC8`) surface with `ink` (`#191814`) text (contrast > 13:1, WCAG AA pass).
- Every tooth is a semantic `<button>` with `aria-label` (e.g. `ซี่ที่ 3`) and `disabled` state once pressed or after the trap snaps.
- Touch targets meet `>= 44×44 CSS px` across all 4 presets (`8 / 10 / 12 / 16`) on portrait phone viewports (`390–440px`).
- Viewport-bound `100dvh` game shell with no two-axis scrolling, safe-area support, landscape notice, and Phase 1 exit confirmation.
- `prefers-reduced-motion: reduce` skips the snapping transition and reveals the closed jaw/result immediately.

## 3. Module structure

- `src/games/croc-dentist/model.ts`: pure state types, `TOOTH_COUNT_OPTIONS`, `pickTrapIndex`, `createCrocRound`, `pressTooth`.
- `src/games/croc-dentist/tasks.ts`: static approved-style colloquial Thai penalty messages and `pickSnapPenalty`.
- `src/games/croc-dentist/model.test.ts`: deterministic unit tests for all tooth counts, trap selection, safe presses, snap behavior, double-press guards, and reset.
- `src/games/croc-dentist/CrocDentistPage.tsx`: viewport-bound game shell, tooth-count selector, SVG jaw & interactive tooth buttons, result panel, aria-live region.
- `src/games/croc-dentist/croc-dentist.css`: scoped styles only.
- `src/games/croc-dentist/CrocDentistPage.test.tsx`: component tests for safe press, snap reveal, tooth-count switch, new round, and back callback.

## 4. Known constraints

- Cross-phase quality dependency (Owner-authorized remediation 2026-12-21): the previous `TS2493` and four Finger Picker task-test failures came from assertions that still expected the superseded 30-entry task bank. Remediation is limited to updating `src/games/finger-picker/tasks.test.ts` and the related Phase 5 documentation to match the Owner-confirmed 12-entry source. The Owner-controlled `src/games/finger-picker/tasks.ts` must remain byte-for-byte unchanged.


## 5. UAT and acceptance

The owner-run gameplay UAT matrix is maintained in [`docs/phase-7/UAT-CHECKLIST.md`](./UAT-CHECKLIST.md). Automated Chromium geometry and state-transition checks supplement but do not replace physical iPhone 17 Pro Max Safari / installed-PWA UAT and Desktop owner verification.


## 6. Phase closure and Owner Approval

- **Owner Approval:** APPROVED — 2026-12-21.
- **Phase status:** CLOSED.
- Gameplay Owner UAT: PASS.
- Focused Result Panel visual re-UAT: PASS on iPhone 17 Pro Max and Desktop (Owner-reported).
- Design Hard Gate: PASS; normal text contrast on the updated Result Panel is 14.36:1.
- Mandatory Quality Gate: PASS — TypeScript, Biome Lint, Biome Format, Unit Tests, Production Build and PWA Output.
- Merge / Deploy: **not performed**; this approval closes the phase only.
