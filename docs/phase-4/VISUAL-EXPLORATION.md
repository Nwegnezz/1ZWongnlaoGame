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

The Hero illustration represents a shared phone and hands reaching toward it. It intentionally avoids making a playing card or wheel the main 1Z brand symbol.

## 3. Current proposal structure

### Desktop

- Brand Lockup at the top.
- Hero copy with the stable Thai headline and game-specific supporting copy, followed by a separate horizontal strip of game cards. The strip uses the existing cover artwork and game titles; it does not overlap text.
- One primary action that points to game selection.
- A two-card game selection row.
- A restrained footer.

### Mobile

- Compact Brand Lockup.
- Thai Hero headline and supporting copy.
- A horizontally scrollable game-card strip with the current game's cover and title; the active game's supporting text changes in sync.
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

The owner approved the Hero concept/composition and the mobile Hero size/proportions. The initial game-cover graphics are **not approved** and must be replaced with these distinct designs:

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

The implementation branch `feature/phase-4-home-card-artwork` now contains two original inline SVG cover illustrations: a physical card with an internal crown for King's Cup, and a segmented wheel with a hub and fixed pointer for Spin Wheel. The Figma draft remains unchanged. The code covers are static Home artwork only; no gameplay, routes, setup, or mechanics are changed. Their visual rendering and responsive layout still require review and owner UAT.

## 7. Review limitations and next approval gate

The Figma file and its frames were created successfully. A final visual screenshot review could not be completed because the Figma Starter plan's MCP call limit was reached. The code implementation therefore uses the owner's written, explicit art direction and must not be represented as a Figma-reviewed design or as having passed visual UAT.

The owner has superseded the earlier static shared-phone Hero illustration direction with a data-driven horizontal game-card carousel beneath the Hero copy. The headline remains fixed; the active card's eyebrow and description change with the active game. Autoplay is an owner-approved exception restricted to that carousel. The earlier narrow artwork-only authorization is expanded to include the Hero carousel, its responsive styling, interaction, focused tests, and Phase 4 documentation. Remaining review and UAT items:
1. Visual review of the code-rendered King's Cup playing-card cover with its internal crown.
2. Visual review of the code-rendered Spin Wheel with segments, a center hub, and a fixed pointer.
3. Exact supporting copy.
4. Desktop and mobile composition.
5. Contrast-safe card surface and text treatments.
6. Whether the full cards are sufficiently discoverable on the initial mobile viewport.
7. Footer content and necessity.

The Home UAT Checklist remains the validation source. Do not treat a passing code test or the implementation itself as owner UAT. No global Design System token, game screen, route, or game mechanic may be changed under this narrow authorization.
