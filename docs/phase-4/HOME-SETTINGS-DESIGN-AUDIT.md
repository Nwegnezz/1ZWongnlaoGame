# Phase 4 — Home Settings Entry: Design Audit

**Status:** Source-level Design Hard Gate: **PASS**. Physical-device and Owner UAT: **PENDING**.

## 1. Design problem

Players need a clear, global place to change the shared Sound and Haptics preferences without first entering a game. The existing preferences already live in the shared feedback provider; this change adds an access point rather than introducing another settings system.

## 2. Implemented design response

- A single gear-style Settings button sits at the right side of the existing Home Header.
- The button opens a focused paper-surface modal using the existing Ink, Paper, Paper Deep, Mustard, and Brick tokens.
- The modal contains exactly two rows: Sound and Haptics.
- Both supported options use labelled, semantic switches with immediate feedback and automatic persistence.
- If the browser does not expose the Vibration API, Haptics is shown as unsupported rather than as an active switch.
- Escape and backdrop dismiss the panel. Keyboard focus is contained while open and restored to the Settings button on close.
- No sound or haptic cue is played from Home.

## 3. Design Hard Gate

| Principle | Result | Evidence |
| --- | --- | --- |
| 1Z visual identity | **PASS — source review** | Existing dark Ink Header, paper-like settings surface, approved palette, Chonburi display, Anuphan controls, and shared inline SVG icon language. |
| Anti-AI design | **PASS — source review** | No generic gradients, glassmorphism, stock artwork, decorative metrics, or extra settings categories. |
| Clear hierarchy | **PASS — source review** | One Settings entry point; only two clearly named options; no secondary save step. |
| Touch target | **PASS — source review** | Home Settings button and both switch controls meet the 44 × 44 CSS px minimum. |
| Accessibility | **PASS — source review** | Dialog name/description, semantic switch roles and states, unsupported status, Escape handling, focus containment/restoration, and visible focus styles. |
| Mobile-first / safe areas | **PASS — source review** | Modal backdrop accounts for safe-area insets, panel height is bounded, and narrow headers hide the non-essential English note below 350 CSS px. |
| Non-regression | **PASS — source review** | Hero, game cards, routes, footer, game mechanics, and existing preferences store remain unchanged. |
| Home behavior | **PASS — source review** | Home does not play sound or vibration; settings only update the existing shared preferences. |

## 4. Design references and principles applied

- **1Z Design System:** Ink/Paper/Mustard/Brick palette, Anuphan controls, Chonburi heading, 4px rhythm, 44 × 44 CSS px targets, and visible focus.
- **1Z Anti-AI Design Guidelines:** purposeful paper-like surface, short Thai copy, no generic dashboard or unnecessary settings.
- **1Z Master Design Rules:** Fitts's Law, Recognition over Recall, feedback/system status, accessibility, and one-hand mobile-first use.
- **Existing Phase 4 Header direction:** keep the Header quiet and preserve the Brand Lockup; the Settings entry point is a focused, separately Owner-approved addition.

## 5. Required Owner UAT

| Environment | Required validation | Status |
| --- | --- | --- |
| iPhone 17 Pro Max Safari | Header position, 44 × 44 target, panel layout, safe areas, toggles, focus/close | **PENDING** |
| iPhone 17 Pro Max Installed PWA | Standalone Header, panel layout, preference persistence, safe areas | **PENDING** |
| Desktop browser | Header hierarchy, mouse/keyboard behavior, focus containment, panel width | **PENDING** |

Source review and automated checks do not replace physical-device Owner UAT.
