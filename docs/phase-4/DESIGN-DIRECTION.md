# Phase 4 — Home UX/UI Design Direction

**Status:** High-level Brand First + Play-First direction and the two game-cover concepts approved on 2026-12-18. The owner separately authorized direct code implementation of only the static cover artwork on 2026-12-18; the rest of the detailed Home proposal still requires review.  
**Related specification:** `docs/phase-4/TECHNICAL-SPECIFICATION.md`  
**Planning branch:** `feature/phase-4-home-redesign-planning`

## 1. Design problem

The Home screen is the first expression of 1Z. It must introduce the shared-phone party experience and make two different launch games equally understandable. The existing Hero artwork is card/crown-led, so the brand risks being perceived as a King's Cup-only product. Decorative English labels and unused mobile artwork space also compete with the primary action.

## 2. Approved high-level direction: Brand First, Play-First navigation

The owner approved this high-level direction. The detailed concepts below remain design proposals for visual review:

- **Brand First:** The Hero artwork and visual composition represent 1Z as a whole, rather than illustrating one game's mechanic.
- **Play-First navigation:** The next action and the two game choices remain obvious and quick to reach.
- **Printed 1Z visual language:** Use the existing warm Ink/Paper/Mustard/Brick/Olive palette, print-inspired texture, original shapes, restrained imperfect details, and intentional asymmetry.

This is not a request to add more ornament. Every visual element must help establish brand identity, explain the next action, or make game choice clearer.

## 3. Proposed composition

### Header

- Keep the 1Z mark and Thai brand name.
- Make the entire Brand Lockup a comfortable target of at least 44×44 CSS px.
- Remove or reconsider the English topbar slogan if it adds no useful meaning.
- Keep the header quiet enough that it does not compete with the Hero.

### Hero

- Preserve the required headline: **“พร้อมยัง วงนี้ใครจะซวย?”**
- Use a short, natural Thai supporting line that remains accurate for both games.
- Remove “NO SETUP. JUST PLAY.” because Spin Wheel has a setup step.
- Replace the card-and-crown-specific visual with a bespoke brand motif for shared group play.
- The motif must not imply a third game or introduce a new gameplay mechanic.
- Keep one obvious CTA that scrolls to the game choices.
- Mobile artwork dimensions must be reflected in actual layout dimensions; do not shrink it with transform while retaining the old large layout box.

### Game selection

- Preserve the current two game entries and their existing route behavior.
- Make King's Cup and Spin Wheel feel like two expressions of the same 1Z brand, while retaining unmistakably different visual identities.
- **King's Cup cover:** a recognizable physical playing card as the main object, with a crown emblem placed inside the card face. Use bespoke printed detail, not a generic casino/poker treatment.
- **Spin Wheel cover:** a recognizable circular spinning wheel with radial wedge divisions, a center hub, and a fixed pointer/indicator. Do not use a refresh-arrow icon as a substitute for a wheel.
- Give each cover a different silhouette and composition: rectangular card object for King's Cup, circular segmented wheel for Spin Wheel. Do not reuse one generic card template with a different icon.
- Keep both game names and short Thai descriptions prominent.
- Remove decorative number/index labels unless they provide useful orientation.
- Avoid low-contrast small text. Do not use text opacity as decoration if it breaks contrast.
- Keep each entire card a semantic button with an accessible name.

### Footer

- Keep only useful brand or group-play sign-off copy.
- Do not use the footer to repeat slogans already communicated in the Hero.

## 4. Visual principles

### Color

Use existing tokens only:

- Ink: `#191814`
- Ink Soft: `#24221D`
- Paper: `#F2EBDD`
- Paper Deep: `#E7DDC8`
- Mustard: `#E4B64F`
- Brick: `#B95740`
- Olive: `#777A53`

The Brick card needs a contrast-safe treatment. Possible approaches include changing the text treatment to a darker ink/paper surface, adjusting the card's text-bearing surface, or using an approved token pairing. Do not invent an unapproved replacement accent. Verify all text/background combinations, including opacity, rather than assuming the base color is sufficient.

### Typography

- Chonburi for short display moments.
- Anuphan for descriptions, labels, controls, and all functional copy.
- Thai first; English only where it is part of the 1Z identity or genuinely useful.
- Remove redundant tiny captions.
- Check actual Thai line height, wrapping, vowels, and tone marks at target sizes.

### Shape and texture

- Follow the 4px spacing rhythm.
- Keep rounded corners purposeful, not universal.
- Use original print-inspired detail and small imperfections only when they reinforce the brand motif.
- Avoid repetitive card/badge/pill patterns, generic stock art, neon or purple-blue gradients, glassmorphism, random 3D objects, and empty symmetrical SaaS layouts.

### Motion and interaction

- Hero CTA scrolls to game choice, with an accessible focus/keyboard path.
- Game-card pressed/focus states are visible.
- Avoid decorative autoplay or motion that delays game selection.
- Respect reduced motion.

## 5. H-01 to H-06 resolution map

| Finding | Design response | Verification |
| --- | --- | --- |
| H-01 Hero is card-led | Create one 1Z-level group-play motif, not a game-specific illustration | At a glance the Hero represents the whole app |
| H-02 “NO SETUP” is misleading | Replace with truthful Thai copy for both games | Copy accurately describes both flows |
| H-03 Brick contrast | Rework foreground/background pairing using approved tokens | Calculate rendered contrast for each text style |
| H-04 mobile dead space | Rebuild mobile layout sizing; no scale-only shrink | Compare actual element box to visible artwork |
| H-05 tiny decorative copy | Remove or justify labels; increase functional text legibility | Inspect every visible text style |
| H-06 logo target | Expand clickable Brand Lockup hit area | At least 44×44 CSS px, confirmed in browser |

## 6. Component review questions

Before approving any new component or visual treatment, answer:

1. What user problem does it solve?
2. Why is the chosen treatment suitable for 1Z?
3. Which UX/design principle from the repository informs it?
4. What was removed to keep the screen focused?
5. Has it been checked at the target viewports?
6. Does it avoid generic AI-generated or off-the-shelf UI patterns?

## 7. Owner review required

The owner must review the following before implementation:

- Hero artwork concept and composition.
- Supporting copy.
- Whether the topbar English slogan and decorative micro-labels are removed.
- Color treatment for both game cards, especially Brick text contrast.
- Mobile Hero height and how much of the game-selection section should be visible on initial load.
- Desktop composition.

The owner approved the Hero concept and mobile Hero size on 2026-12-18. The owner also approved the two game-cover concepts: King's Cup must read as a physical playing card with a crown inside; Spin Wheel must read as a segmented wheel with a hub and fixed pointer. After the Figma Starter-plan tool limit prevented the artwork edit, the owner explicitly instructed direct implementation of these two static covers in Home code on 2026-12-18. This authorization is limited to the two cover illustrations and their presentation styles/tests. The Figma draft remains unchanged and is not the implementation source for these covers. Exact copy, other card surfaces, remaining Home composition, responsive refinements, and UAT still require review.
