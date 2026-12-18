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
- A distinct setup screen appears before the wheel.
- Restore the option list saved on the same device and allow the group to add, edit, and remove rows.
- Each option appears as a simple editable row with a remove action; the list itself can scroll vertically.
- Provide one clear add-option affordance and a continue action that is enabled only when at least two valid unique entries exist.
- Enforce 40 user-perceived characters per entry, reject blank and duplicate text, and show validation without silently truncating content.
- Do not impose a product-level maximum row count. Because browser/device resources are finite, handle exceptional storage or rendering limits explicitly rather than pretending capacity is infinite.
- A compact count/preview may communicate how many equal segments will be created.
- The continue action belongs to setup. It must not become a second spin control on the wheel screen.

### Wheel state
- One prominent wheel, sized for the iPhone portrait viewport.
- Create exactly one equal-angle segment for every valid user entry; no outcome is weighted by text length or position.
- The fixed pointer sits above the wheel.
- One central button is the only action that starts a spin.
- The same central button changes its visual label/state after the first result but remains the same interaction target.
- A small edit-options control returns to the separate setup screen; it must be visually secondary and clearly distinct from the spin target.
- For large entry counts, segment lettering may become too small to read. Do not force tiny labels into every wedge; keep segments visually distinct and show the complete selected text in the wheel center after stopping.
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

Product behavior already confirmed:
- Minimum 2 entries, no product-imposed maximum.
- 40 user-perceived characters per entry.
- Reject duplicate entries after trimming and Unicode normalization.
- Save and restore the option list locally on the same device.
- Separate setup screen with a secondary “แก้ตัวเลือก” route from the wheel screen.
- Sound and vibration remain deferred.

Visual choices still awaiting owner approval:
- Is the printed 1Z wheel direction right, or should the wheel be flatter and more minimal?
- Should segment faces show compact labels only when space permits, or use visual markers while the full selected text appears in the center?

