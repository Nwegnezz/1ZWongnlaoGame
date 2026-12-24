# 1Z — Design System (Phase 1 baseline)

## Brand
- Working name: **1Z วงเหล้า / 1Z Wonglao**
- Voice: playful, direct, colloquial Thai; not corporate.
- Personality: warm, lively, bold, tactile, slightly mischievous.

## Color tokens
| Token | Value | Use |
| --- | --- | --- |
| Ink | #191814 | Main dark background |
| Ink Soft | #24221D | Raised dark surfaces |
| Paper | #F2EBDD | Main light surface |
| Paper Deep | #E7DDC8 | Borders and muted surfaces |
| Mustard | #E4B64F | Primary action and highlight |
| Brick | #B95740 | Secondary action and expressive accent |
| Olive | #777A53 | Restrained supporting accent and existing artwork |
| Olive Deep | #696C48 | Owner-approved Finger Picker Home cover surface only; pair with Text Light (4.94:1) |
| Muted Petrol | #456D68 | Owner-approved Drinking Dice Home cover surface only; pair with Text Light (5.21:1) |
| Text Light | #F8F3E8 | Text on dark surfaces |
| Text Dark | #24221D | Text on paper |

Avoid introducing new accent colors without checking hierarchy, contrast, and consistency.

## Typography
Bundled typefaces:
- Display: Chonburi 400, self-hosted through `@fontsource/chonburi`.
- Body and controls: Anuphan Variable 100–700, self-hosted through `@fontsource-variable/anuphan`.
- Both packages use the SIL Open Font License 1.1. Their CSS and WOFF2 assets are bundled by Vite, so the app does not depend on a live Google Fonts request after installation.
- Check Thai vowels, tone marks, line height, and small-size legibility on actual devices.
- Validate Thai vowels, tone marks, line height, and small-size legibility on actual devices.

## Spacing and shape
- 4px base spacing rhythm.
- Touch targets: aim for at least 44×44 CSS px; make primary actions larger where appropriate.
- Rounded corners are purposeful; not every component should become a pill.
- Cards should feel like designed objects, not interchangeable dashboard widgets.
- Keep visible focus states.

## Icon and illustration
- Choose one icon family per context; consistent stroke and optical size.
- App UI icons use shared inline SVG primitives from `src/components/Icon.tsx`; avoid Unicode dingbats or text glyphs for icons because operating-system font fallback changes their shape. Keep paths, stroke, and sizing controlled by the shared component and CSS.
- Phosphor and Lucide are references; avoid mixing icon styles in one control group.
- Favor original doodles/CSS shapes or approved artwork over generic stock illustration.
- Decorative art must not be the only carrier of essential instructions.

## Motion and responsive behavior
- Short, purposeful, interruptible; respect prefers-reduced-motion.
- Home scrolls vertically.
- Game shell fits 100svh/100dvh, respects safe areas, and prevents both-axis scrolling.
- Narrow mobile landscape shows an instructional overlay.
- Desktop retains the same brand language with balanced composition.


### Owner-approved Home cover variant — 2026-12-21

Olive Deep (#696C48) is a tonal variant of Olive approved specifically for the Finger Picker Home Game Card and Hero cover. It does not replace the existing Olive token (#777A53) for supporting accents or artwork. Use Text Light (#F8F3E8) directly on Olive Deep; the contrast ratio is approximately 4.94:1. Do not add Paper text panels or enclosing text frames to this cover.


### Owner-approved Drinking Dice cover variant — 2026-12-21

Muted Petrol (#456D68) is an owner-approved Home cover-only surface for Drinking Dice. Keep the global Ink background (#191814) unchanged. Use Text Light (#F8F3E8) directly on Muted Petrol; the contrast ratio is approximately 5.21:1. The token does not change the Drinking Dice game-screen palette or artwork.
