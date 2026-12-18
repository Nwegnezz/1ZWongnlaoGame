# Phase 3 — Spin Wheel Design Direction

**Status:** Printed 1Z visual direction approved by the owner for Phase 3 implementation on 2026-12-18.

## Design problem

The wheel must make user-entered options feel like physical parts of one shared party game. Players should understand the choices at a glance, see the wheel move in response to their tap, and identify the winner without leaving the wheel screen.

## Proposed visual direction: 1Z printed decision wheel

- Continue the established Warm Charcoal, Paper, Mustard, Brick, and restrained Olive palette.
- Build the wheel as a tactile printed object: clear radial dividers, slightly imperfect print details, a strong outer ring, and a restrained center medallion.
- Avoid generic casino styling: no neon gradients, glossy glass, poker-table felt, roulette-room gold trim, or unrelated slot-machine decoration.
- Use a fixed pointer at the top of the wheel and a central control integrated into the wheel itself.
- Alternate a small number of high-contrast 1Z surface colors across segments. Keep text contrast readable; color must not be the only way to identify the winning segment.
- Use the approved **visual-marker-only (B)** treatment on segment faces: distinguish wedges with the 1Z color palette and restrained symbols or print marks; do not force text labels into wedges, even when a small label might technically fit.
- Color must not be the only way to distinguish segments or the winner. Use a clear visual marker/highlight treatment in addition to color.
- Show the complete winning entry in the center result treatment after the stop. Never silently truncate the underlying option.
- Highlight the winning segment with a clear outline/contrast change while keeping the pointer visible.

## Layout proposal

### Setup state
- A distinct setup screen appears before the wheel.
- Restore the option list saved on the same device and allow the group to add, edit, and remove rows.
- The primary entry path is a paper-like multiline workspace for pasting a whole set of tasks. Use a restrained ink rule and offset print shadow to make it feel like a purposeful 1Z writing surface, not a dashboard form.
- Each non-empty line becomes one task; explain the newline rule in short natural Thai copy.
- Preview candidates in an editorial numbered list with inline validation, not a repeated stack of generic cards.
- Make append (default) and replace choices clear, and preserve current options until import is explicitly confirmed.
- Keep the existing one-at-a-time editable rows with remove actions; the list itself can scroll vertically.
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
- Segment faces use visual markers rather than entry text. Keep wedges visually distinct through restrained 1Z color, symbols, or print marks; never rely on color alone.
- Show the complete selected text in the wheel center after stopping, regardless of entry count.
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

## Owner-approved direction

- **Printed 1Z:** Use the tactile printed-object direction with the established Warm Charcoal, Paper, Mustard, Brick, and restrained Olive palette. Avoid generic casino styling.
- **Segment treatment B:** Segment faces use visual markers (color, restrained symbols, or print marks) rather than text labels. The complete winning text appears in the wheel center.
- Product behavior remains as confirmed in the technical specification: minimum 2 entries, no product-imposed maximum, 40 user-perceived characters per entry, duplicate input rejected after trimming and Unicode normalization, local save/restore, separate setup, and sound/vibration deferred.

## Owner-approved navigation copy

- Setup-to-wheel action label: **“ไปที่วงล้อ”**.
- Secondary edit-options label on the wheel screen: **“แก้ตัวเลือก”**.

