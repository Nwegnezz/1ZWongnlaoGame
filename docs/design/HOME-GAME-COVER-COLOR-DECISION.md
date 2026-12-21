# Home Game-Cover Color Allocation

**Status:** Owner-approved on 2026-12-21.  
**Applies to:** Home Game Cards and the Hero game-card carousel, using the shared `games` registry.

## Decision

Every current game has its own distinct primary cover surface. Do not reuse a primary surface between the current games.

| Game | Registry surface | Design System token | Hex |
|---|---|---|---|
| King's Cup | `mustard` (accent fallback) | Mustard | `#E4B64F` |
| Spin Wheel | `brick` (accent fallback) | Brick | `#B95740` |
| Finger Picker | `olive` | Olive | `#777A53` |
| Drinking Dice | `ink` | Ink | `#191814` |
| Croc Dentist | `paper-deep` | Paper Deep | `#E7DDC8` |

The surface assignment is shared by the Home Game Cards and Hero carousel. The Game Cards read `game.cardSurface ?? game.accent`; the Hero cards use the same registry value. Keep the assignments synchronized through `src/data/games.ts`.

## Contrast and artwork constraints

- Finger Picker's Olive background is a decorative surface, not a text surface. Its game index, copy panel, and action label use Paper panels with Ink text. Do not put normal-sized text directly on Olive.
- Keep normal text at WCAG AA contrast (at least 4.5:1). Ink on Paper is approximately 14.98:1.
- Continue using only existing Design System tokens. Do not add a new accent color for this change.
- Preserve each game's own SVG artwork and silhouette. The colors within artwork may reuse the shared palette; the uniqueness rule applies to the primary Home cover surface.
- Keep Hero overlay, carousel geometry/motion, Home layout, routes, game mechanics, and game-shell accents unchanged.

## Future game entries

A future game must not reuse one of the currently assigned primary surfaces. Use a distinct unused approved Design System token only when its text contrast and overall hierarchy are valid. If no suitable unused token remains, stop and obtain an Owner decision rather than silently reusing a color or inventing a new token.

## Verification

The Home regression test asserts the current five-game surface mapping and uniqueness. Owner visual UAT must still verify the rendered cards on iPhone 17 Pro Max and Desktop; source assertions and CI do not replace visual UAT.


The physical-device visual acceptance items for this allocation are tracked in `docs/phase-4/HOME-UAT-CHECKLIST.md`, under “Brand and visual quality”. Those checklist items remain open until the Owner completes visual UAT.
