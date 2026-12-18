# Phase 4 — Home UX/UI Design Direction

**Status:** Brand First + Play-First direction, game-cover concepts, and a data-driven Hero game carousel approved on 2026-12-18. The owner explicitly approved automatic horizontal card movement in the Hero as a narrow exception to the general no-decorative-autoplay rule. All non-Hero Home redesign items remain outside this authorization.  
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

- Preserve the required headline exactly: **“พร้อมยัง วงนี้ใครจะซวย?”** It remains visually stable while the carousel advances.
- Use the horizontal game-card carousel as a full-height, full-bleed background layer that fills the Hero section and extends from the viewport's left edge to its right edge, outside the centered content container. Each slide spans the full viewport with no side gutters or gaps.
- Keep the headline, active-game copy, and CTA in the existing centered content container at their current alignment; only the background layer extends to the screen edges.
- Each Hero card shows the existing game's cover artwork and game title. Game entries and order come from the data-driven `games` collection; do not hardcode the current two games.
- The active/centered game determines the Hero eyebrow and supporting description. Read both from that game's existing data fields; the headline and main CTA remain unchanged.
- The full-height Hero background carousel automatically advances one card at a time and loops through the available game definitions. Its motion is an intentional game-discovery interaction, not unrelated decoration.
- Tapping any visible game card opens that game's existing route. The Hero CTA continues to scroll to the separate Game Cards section.
- Use the accurate, game-specific Thai descriptions. Do not restore “NO SETUP. JUST PLAY.” because Spin Wheel has a setup step.
- Support native horizontal touch/trackpad scrolling so players can inspect the strip manually; keep the page itself free of horizontal overflow.
- Place an Ink-based dark gradient overlay above the moving cards, darkest beneath the Hero copy on the left and progressively lighter to the right. Verify headline, supporting-copy, and CTA readability against the rendered gradient.
- Do not show a manual pause/resume button. Pause automatic movement while the Hero is hovered, keyboard-focused, or being touched; do not advance while the document is hidden.
- Respect reduced motion by disabling autoplay and smooth scrolling while leaving manual scrolling and card activation available.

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
- **Approved Hero carousel exception (2026-12-18):** automatic horizontal movement is permitted only for the data-driven game-choice cards filling the Hero as a full-height background layer. The active card updates the existing eyebrow/description, while the fixed headline and CTA remain in the foreground.
- Use an Ink-based left-to-right dark gradient overlay, darkest beneath the copy on the left and lighter on the right, without compromising foreground text contrast.
- Do not show a manual pause/resume button. Pause while the Hero is hovered, keyboard-focused, or being touched; do not advance while the document is hidden; allow manual horizontal scrolling.
- Disable autoplay and smooth scrolling when `prefers-reduced-motion: reduce` is active.
- Do not add unrelated ambient motion or autoplay to other Home elements.
- Keep game-card pressed/focus states visible.

## 5. H-01 to H-06 resolution map

| Finding | Design response | Verification |
| --- | --- | --- |
| H-01 Hero is card-led | Use full-height data-driven game cards as the Hero background, with fixed copy/CTA in the foreground and an Ink gradient darkest on the left | At a glance the Hero represents the shared 1Z game experience; active card, copy, gradient, and foreground hierarchy remain clear |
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

- Whether the topbar English slogan and decorative micro-labels are removed.
- Color treatment for the separate Game Cards section, especially Brick text contrast.
- Remaining Header, Footer, and non-Hero Home composition decisions.

The owner approved the Hero headline and the card-cover concepts on 2026-12-18. The earlier Hero strip-below-copy arrangement was superseded by the owner's later approval for a full-height background carousel: keep “พร้อมยัง วงนี้ใครจะซวย?” static; fill the complete Hero section with the horizontally moving game cards behind all Hero copy and the CTA; layer an Ink-based dark gradient over the cards with stronger darkness on the left and lighter treatment on the right; keep the headline, active game's existing eyebrow/description, and CTA in the foreground; and source each card's cover/title from the existing data-driven game list. The carousel automatically advances and loops, supports manual horizontal scrolling, and opens the matching existing route when a card is activated. The latest width refinement makes the background full-bleed to both viewport edges, with one viewport-wide slide at a time and no blank side gutters or inter-slide gaps; the headline, supporting copy, and CTA remain aligned to the centered content container in their existing position. No manual pause/resume button is shown; autoplay pauses on hover/focus/touch and while the document is hidden, and is disabled for reduced-motion users. The Hero CTA still scrolls to the separate Game Cards section. This authorization does not change game-card section styling, Header, Footer, global tokens, game mechanics, or routes. The previous Figma artwork was not edited; implementation must be judged against these written repository decisions and owner UAT.
