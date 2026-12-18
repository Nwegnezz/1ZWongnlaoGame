# Phase 3 — Spin Wheel Design Direction

**Status:** Direction proposal for owner review. No implementation is authorized by this document alone.

## Design problem

The wheel must make user-entered options feel like physical parts of one shared party game. Players should understand the choices at a glance, see the wheel move in response to their tap, and identify the winner without leaving the wheel screen.

## Proposed visual direction: 1Z printed decision wheel

- Continue the established Warm Charcoal, Paper, Mustard, Brick, and restrained Olive palette.
- Build the wheel as a tactile printed object: clear radial dividers, slightly imperfect print details, a strong outer ring, and a restrained center medallion.
- Avoid generic casino styling: no neon gradients, glossy glass, poker-table felt, roulette-room gold trim, or unrelated slot-machine decoration.
- Use a fixed pointer at the top of the wheel and a central control integrated into the wheel itself.
- Alternate a small number of high-contrast 1Z surface colors across segments. Keep text contrast readable; color must not be the only way to identify the winning segment.
- Give each segment a legible label or short identifier. Because player-entered Thai text can be long, show the complete winning entry in the center result treatment after the stop. Never silently truncate the underlying option.
- Highlight the winning segment with a clear outline/contrast change while keeping the pointer visible.

## Layout proposal

### Setup state
- A focused editor for the user's own options.
- Each option appears as a simple editable row with a remove action.
- A single add-option affordance.
- A compact preview or segment-count summary may show how many equal slices will be created.
- The next-step action is outside the wheel because setup is a distinct state; it must not become a second spin control on the playing screen.

### Wheel state
- One prominent wheel, sized for the iPhone portrait viewport.
- The fixed pointer sits above the wheel.
- One central button is the only action that starts a spin.
- The same central button changes its visual label/state after the first result but remains the same interaction target.
- A small edit-options control may return to setup; it must be visually secondary and clearly distinct from the spin target.
- The complete result is displayed in the wheel center after the wheel stops.

## Motion proposal

- One purposeful spin with clear acceleration and deceleration, ending exactly on the selected segment.
- The result should settle cleanly; no endless rotation, bouncing that obscures the winner, or random decorative motion.
- Do not commit to a duration or number of rotations until a prototype is checked on the target iPhone.
- Respect `prefers-reduced-motion` by selecting the same winner and showing it immediately or with a brief non-spinning transition.
- Sound and vibration are intentionally excluded from this phase's first implementation.

## Typography and content

- Thai is the default language.
- Use Anuphan for controls and editable text; use the established Chonburi display face sparingly for expressive headings or the wheel medallion.
- Prioritize full readability of the selected result over fitting long sentences inside narrow wedges.
- Keep setup copy short and conversational. Do not add instructional paragraphs if a short label and preview can explain the interaction.

## Review questions for the owner

- Is the proposed printed 1Z wheel direction right, or should the wheel be flatter and more minimal?
- Should all labels appear directly in each segment, or should segments use compact labels with the full result shown in the center after stopping?
- Is a separate setup state acceptable, with a secondary “แก้ตัวเลือก” route from the wheel screen?

