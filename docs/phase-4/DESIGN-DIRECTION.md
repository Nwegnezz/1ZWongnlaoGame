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
- Replace the previous static group-touch illustration with a horizontal strip of game cards beneath the Hero copy. The strip must not cross, obscure, or sit behind readable headline/description/CTA text.
- Each Hero card shows the existing game's cover artwork and game title. Game entries and order come from the data-driven `games` collection; do not hardcode the current two games.
- The active/centered game determines the Hero eyebrow and supporting description. Read both from that game's existing data fields; the headline and main CTA remain unchanged.
- The Hero game strip automatically advances one card at a time and loops through the available game definitions. Its motion is an intentional game-discovery interaction, not decorative background animation.
- Tapping any visible game card opens that game's existing route. The Hero CTA continues to scroll to the separate Game Cards section.
- Use the accurate, game-specific Thai descriptions. Do not restore “NO SETUP. JUST PLAY.” because Spin Wheel has a setup step.
- Support native horizontal touch/trackpad scrolling so players can inspect the strip manually; keep the page itself free of horizontal overflow.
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
- **Approved Hero carousel exception (2026-12-18):** automatic horizontal movement is permitted only for the data-driven game-choice strip beneath the Hero copy. The carousel must communicate actual available games, update the active game's existing eyebrow/description, and never delay or block the CTA or card activation.
- Provide a visible, keyboard-operable pause/resume control for the autoplay strip. Also pause while the user hovers, focuses, or touches the strip; allow manual horizontal scrolling.
- Disable autoplay and smooth scrolling when `prefers-reduced-motion: reduce` is active.
- Do not add unrelated ambient motion or autoplay to other Home elements.
- Keep game-card pressed/focus states visible.

## 5. H-01 to H-06 resolution map

| Finding | Design response | Verification |
| --- | --- | --- |
| H-01 Hero is card-led | Use a data-driven horizontal strip of real game choices below the stable brand headline; the active game's copy changes with the card | At a glance the Hero represents the shared 1Z game experience and the selected card matches its copy |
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

The owner approved the Hero headline and the card-cover concepts on 2026-12-18. The older static Hero illustration and previously approved fixed mobile Hero proportions are superseded by the later Hero-only carousel decision; the replacement must be responsive on both Mobile and Desktop. On 2026-12-18, the owner additionally approved the following Hero-only redesign: keep the headline “พร้อมยัง วงนี้ใครจะซวย?” static; show a horizontal strip of game cards beneath the Hero copy; put each game's existing cover and title on its card; automatically advance through the data-driven game list and loop; update the Hero eyebrow and supporting description from the active game's data; and open the existing game when its card is tapped. The owner explicitly accepts this Hero-only autoplay exception to the general prohibition on decorative autoplay. Autoplay must pause during hover/focus/touch and must be disabled for reduced-motion users; manual horizontal scrolling remains available. The Hero CTA still scrolls to the separate Game Cards section. This does not authorize changes to game-card section styling, header, footer, game mechanics, routes, or any other Home region. The previous Figma artwork was not edited; the code implementation must be judged against these written repository decisions and owner UAT.
