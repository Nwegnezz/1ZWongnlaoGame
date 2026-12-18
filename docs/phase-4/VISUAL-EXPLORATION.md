# Phase 4 — Home Visual Exploration

**Status:** The Hero-only horizontal game-card carousel direction was approved on 2026-12-18. The active game's data updates the Hero supporting copy while the main headline remains fixed. The owner approved a narrow autoplay exception for this game-discovery strip; all other Home changes remain subject to separate approval.  
**Related specification:** `docs/phase-4/TECHNICAL-SPECIFICATION.md`  
**Related design direction:** `docs/phase-4/DESIGN-DIRECTION.md`  
**Planning branch:** `feature/phase-4-home-redesign-planning`

## 1. Design file

Figma: https://www.figma.com/design/trWefj9fZwSSerJfSXBLkz

Initial frames:
- Desktop Home, 1440 × 1080: node `2:23`
- Mobile Home viewport, 402 × 874: node `2:24`
- Mobile Home full page, 402 × 930: node `2:25`

The file contains editable text, vector artwork, shapes, components, and local 1Z color/spacing variables. It is a design exploration, not production code and not an interactive prototype.

## 2. Applied repository rules

The visual exploration uses:
- Ink `#191814`, Ink Soft `#24221D`, Paper `#F2EBDD`, Paper Deep `#E7DDC8`, Mustard `#E4B64F`, Brick `#B95740`, Olive `#777A53`.
- Chonburi for display text and Anuphan for supporting text and controls.
- A 1Z color-token collection and a 4px spacing-token set.
- Large brand and action targets, Thai-first copy, purposeful print-like surfaces, and restrained original illustration.

The Hero now uses a full-height, full-bleed horizontal data-driven game-card carousel as its background layer. The cards fill the Hero vertically and span edge-to-edge across the viewport, one viewport-wide slide at a time with no blank side gutters. The fixed headline, active-game copy, and CTA remain aligned to the existing centered content container. An Ink-based dark gradient is strongest on the left beneath the copy and becomes lighter toward the right.

## 3. Current proposal structure

### Desktop

- Brand Lockup at the top.
- A full-height, full-bleed game-card background fills the Hero section edge-to-edge behind the stable Thai headline, active-game supporting copy, and CTA. Each slide spans the complete viewport with no side gaps; the foreground copy/CTA remain aligned to the centered content container. An Ink-based left-to-right gradient darkens the cards most strongly beneath the copy on the left.
- One primary action that points to game selection.
- A two-card game selection row.
- A restrained footer.

### Mobile

- Compact Brand Lockup.
- Thai Hero headline and supporting copy.
- A full-height, horizontally scrollable game-card background fills the Hero from the phone's left edge to its right edge behind the foreground headline, active-game supporting text, and CTA. Each slide is full viewport width with no blank side gutters, while the copy and CTA stay in the centered content container; the left side is darkest beneath the copy.
- One primary action.
- Stacked King's Cup and Spin Wheel cards.
- Minimal footer.

The mobile exploration includes both an initial viewport frame and a full-page frame to compare first-screen visibility with natural page scrolling.

## 4. Draft copy and game descriptions

The required headline remains exactly:

**พร้อมยัง วงนี้ใครจะซวย?**

Draft supporting line (not final owner-approved copy):

**มือถือเครื่องเดียว สนุกกันได้ทั้งวง**

Draft game descriptions:
- King's Cup: **เปิดไพ่ทีละใบ แล้วทำตามกติกาของไพ่**
- Spin Wheel: **ใส่ตัวเลือกของวง แล้วหมุนหาผลลัพธ์**

The copy must be checked against the current Phase 2 and Phase 3 Technical Specifications. The supporting line and descriptions are still proposals and can be revised during owner review.

## 5. Color and contrast decision in this draft

The current cards use:
- King's Cup: Mustard surface with Ink text.
- Spin Wheel: Paper Deep surface with Ink text and a Brick icon accent.

This is a proposed contrast-safe alternative to small light text on the Brick surface. It retains the approved Brick token as an accent rather than inventing a new shade. The final card treatment remains subject to owner review and contrast measurement of every rendered text style.

## 6. Reusable design elements

Local editable components currently include:
- Brand Mark / 1Z.
- Game Card / King's Cup / Desktop.
- Game Card / Spin Wheel / Desktop.
- Game Card / King's Cup / Mobile.
- Game Card / Spin Wheel / Mobile.

The game cards remain presentation components only. They do not change game routes, setup steps, game rules, or mechanics.

## 7. Owner-approved game-cover direction — 2026-12-18

The owner approved distinct game-cover identities. The earlier static Hero illustration and fixed mobile Hero proportions were superseded by the later Hero carousel approval. The game-cover artwork itself must continue to meet these distinct identities:

### King's Cup

- Main object: an unmistakable physical playing card silhouette.
- Inside the card face: a clearly visible bespoke crown emblem.
- The crown must sit inside the card rather than float beside it as a generic icon.
- Use custom printed-card geometry and 1Z tactile detailing, avoiding casino/poker clichés.
- Do not rely on Unicode suit characters or platform-dependent glyphs.

### Spin Wheel

- Main object: an unmistakable circular wheel.
- Show radial wedge/segment divisions, a visible central hub, and a fixed pointer/indicator.
- The illustration should suggest an actual wheel that can spin, not a circular arrow, reload icon, or generic circle.
- Do not put fixed outcome text into the wedges or imply predefined options; the real wheel creates its segments from player-provided entries.

### Required distinction

- King's Cup uses a rectangular playing-card silhouette with a crown inside.
- Spin Wheel uses a circular segmented wheel with a hub and pointer.
- They must have different compositions and recognizable game-specific objects, not one repeated generic card layout with interchangeable icons.
- Both remain part of the same 1Z brand through approved palette, typography, tactile print language, and level of craft.

These cover images are static representations on the Home page only; no gameplay, setup, routing, or interaction behavior changes are authorized by this decision.

## 8. Current implementation status and limitation

The Figma file still contains the first-pass generic crown and circular-arrow marks for the game cards. They do not satisfy the owner's latest cover-art direction and are explicitly superseded. The Figma MCP call limit on the Starter plan prevented the card artwork from being edited in this session. The owner then instructed direct implementation in code instead of waiting for a Figma edit.

Figma: https://www.figma.com/design/trWefj9fZwSSerJfSXBLkz

The implementation branch `feature/phase-4-home-card-artwork` contains two original inline SVG game covers and a Hero-only data-driven horizontal carousel that uses those covers and existing game titles. The approved presentation fills the complete Hero section with the moving cards as a full-bleed background layer spanning the viewport edge-to-edge, with one viewport-wide slide at a time and no side gutters or slide gaps. The fixed headline and active game's data-driven eyebrow/description/CTA remain aligned to the centered content container in their existing position. An Ink-based gradient above the cards is darkest on the left. The strip loops automatically, supports manual horizontal scrolling, pauses on hover/focus/touch and while the document is hidden, and has no manual pause/resume button. Reduced-motion disables autoplay and smooth scrolling. The Figma draft remains unchanged. No game mechanics, routes, setup, or persistence were changed. Local automated checks and owner visual UAT for this latest presentation remain outstanding.

## 7. Review limitations and next approval gate

The Figma file and its frames were created successfully. A final visual screenshot review could not be completed because the Figma Starter plan's MCP call limit was reached. The code implementation therefore uses the owner's written, explicit art direction and must not be represented as a Figma-reviewed design or as having passed visual UAT.

The owner has approved the Hero-only full-height background carousel described above; this expands the earlier code authorization to include its responsive background/foreground layering, left-to-right Ink gradient, interaction, motion behavior without a manual pause/resume button, focused tests, and Phase 4 documentation. Remaining review and UAT items for this scope are the Mobile and Desktop rendering, card visibility and active-copy sync, gradient direction/contrast, keyboard/touch behavior, reduced-motion behavior, page overflow, and preservation of the Hero CTA. Decisions about Header, Footer, the separate Game Cards section, and other Home redesign details remain outside this approval and require a separate review.

The Home UAT Checklist remains the validation source. Do not treat a passing code test or the implementation itself as owner UAT. No global Design System token, game screen, route, or game mechanic may be changed under this narrow authorization.
