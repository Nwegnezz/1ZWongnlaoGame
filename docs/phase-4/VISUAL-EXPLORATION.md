# Phase 4 — Home Visual Exploration

**Status:** Initial editable visual proposal — owner review required.  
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
- Two-column Hero: Thai headline and supporting copy on the left; shared-phone illustration on the right.
- One primary action that points to game selection.
- A two-card game selection row.
- A restrained footer.

### Mobile

- Compact Brand Lockup.
- Thai Hero headline and supporting copy.
- Reduced but purposefully sized shared-phone illustration.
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

## 7. Review limitations and next approval gate

The Figma file and its frames were created successfully. A final visual screenshot review could not be completed in this session because the Figma Starter plan's MCP call limit was reached. Therefore, do not treat this document as a claim that all visual defects have been checked or that the design has passed UAT.

Before implementation, the owner must inspect the editable Figma frames and approve:
1. Hero artwork concept and composition.
2. Exact supporting copy.
3. Desktop and mobile hierarchy and spacing.
4. Both game-card treatments, especially Spin Wheel's Paper Deep + Brick accent.
5. Whether both cards are discoverable at the initial mobile viewport without making the Hero feel cramped.
6. Footer content and whether it is necessary.

After approval, update the Design Direction and Home UAT Checklist as necessary. No production code, global Design System token, game screen, route, or game mechanic may be changed under this visual exploration alone.
