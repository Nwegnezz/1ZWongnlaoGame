# Home Game-Cover Color Allocation

**Status:** Owner-approved on 2026-12-21.  
**Applies to:** Home Game Cards and the Hero game-card carousel, using the shared `games` registry.

## Decision

Every current game has its own distinct primary cover surface. Do not reuse a primary surface between the current games.

| Game | Registry surface | Design System token | Hex |
|---|---|---|---|
| King's Cup | `mustard` (accent fallback) | Mustard | `#E4B64F` |
| Spin Wheel | `brick` (accent fallback) | Brick | `#B95740` |
| Finger Picker | `olive-deep` | Olive Deep (Owner-approved cover-only variant of Olive) | `#696C48` |
| Drinking Dice | `muted-petrol` | Muted Petrol (Owner-approved cover-only surface) | `#456D68` |
| Croc Dentist | `paper-deep` | Paper Deep | `#E7DDC8` |

The surface assignment is shared by the Home Game Cards and Hero carousel. The Game Cards read `game.cardSurface ?? game.accent`; the Hero cards use the same registry value. Keep the assignments synchronized through `src/data/games.ts`.

## Contrast and artwork constraints

- Finger Picker uses Olive Deep (#696C48), an Owner-approved tonal variant of Olive, as its Home cover surface. Preserve the existing Olive token (#777A53) for other supporting accents and artwork.
- Use Text Light (#F8F3E8) directly on Olive Deep; the contrast ratio is approximately 4.94:1 and meets WCAG AA for normal text. Keep the game index, copy, and action label unboxed: no Paper panels, enclosing borders, or backgrounds around these text elements. Small copy must remain fully opaque.
- Olive Deep is a cover-only surface variant, not a new general-purpose accent. Do not change other uses of the Olive token.
- Preserve each game's own SVG artwork and silhouette. The colors within artwork may reuse the shared palette; the uniqueness rule applies to the primary Home cover surface.
- Keep Hero overlay, carousel geometry/motion, Home layout, routes, game mechanics, and game-shell accents unchanged.

## Future game entries

A future game must not reuse one of the currently assigned primary surfaces. Use a distinct unused approved Design System token only when its text contrast and overall hierarchy are valid. If no suitable unused token remains, stop and obtain an Owner decision rather than silently reusing a color or inventing a new token.

## Verification

The Home regression test asserts the current five-game surface mapping and uniqueness. Owner visual UAT must still verify the rendered cards on iPhone 17 Pro Max and Desktop; source assertions and CI do not replace visual UAT.


The physical-device visual acceptance items for this allocation are tracked in `docs/phase-4/HOME-UAT-CHECKLIST.md`, under “Brand and visual quality”. Those checklist items remain open until the Owner completes visual UAT.


### Drinking Dice contrast and separation

- Drinking Dice uses Muted Petrol (#456D68) as its Home cover surface so the card is visibly distinct from the global Ink Home background (#191814).
- Pair Muted Petrol with fully opaque Text Light (#F8F3E8); the contrast ratio is approximately 5.21:1 and meets WCAG AA for normal text.
- Use the same `muted-petrol` registry surface in the Game Card and Hero carousel. Preserve the existing dice SVG and all game-screen accents.


## Focused Drinking Dice cover follow-up — closed (2026-12-21)

**Scoped task status: CLOSED — Owner-approved.**

- Implementation: Muted Petrol (#456D68) is assigned to Drinking Dice in the shared registry and is used by both the Home Game Card and Hero.
- Design / regression checks: source-level Design Audit and focused regression test are included.
- Automated Quality Checks: PASS on implementation commit `c74bc54f4f24bedf60b0ac1a314cc42c0a026b7b`; the latest documentation commit `c6bb464bc376f9ef89848bfd76a22a83182100dc` also passed the Phase 7 quality workflow.
- Owner UAT: PASS, explicitly reported by the Owner on 2026-12-21 and recorded in `docs/phase-4/HOME-UAT-CHECKLIST.md`.
- Owner Approval to close this focused follow-up: granted through the Owner's instruction on 2026-12-21 to execute the recommended sequence, beginning with closing this item.

This closure applies only to the Drinking Dice cover-color follow-up. It does not close the overall Phase 4 Home redesign, resolve the separately deferred Desktop Hero horizontal-scroll issue, authorize a merge, or authorize deployment. Merge remains subject to a separate explicit Owner command.
