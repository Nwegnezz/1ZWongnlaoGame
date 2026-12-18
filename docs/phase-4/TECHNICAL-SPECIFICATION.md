# Phase 4 — Home UX/UI Redesign

**Status:** Owner approved the Phase 4 planning scope and high-level Brand First + Play-First direction on 2026-12-18. On 2026-12-18, the owner approved a Hero-only data-driven horizontal game-card carousel with a narrow autoplay exception, plus the previously approved static game-cover illustrations. All remaining Home redesign work outside this Hero scope still requires separate review.  
**Implementation branch:** `feature/phase-4-home-card-artwork`  
**Planning branch:** `feature/phase-4-home-redesign-planning`  
**Base:** `feature/phase-3-spin-wheel-implementation` at `9f79ddcb0bbca71344952d951e8cbe0841b647e4`  
**Scope:** The first Home screen shown when opening 1Z WonglaoGame.  
**Out of scope:** Reworking King's Cup gameplay, Spin Wheel setup/gameplay, game mechanics, game rules, routing architecture, or adding new games.

## 1. Authoritative constraints

This proposal extends, and does not replace, the following repository documents:

- `docs/design/DESIGN-SYSTEM.md`
- `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`
- `docs/design/MASTER-DESIGN-RULES.md`
- `docs/phase-1/TECHNICAL-SPECIFICATION.md`
- `docs/phase-2/TECHNICAL-SPECIFICATION.md`
- `docs/phase-3/TECHNICAL-SPECIFICATION.md`
- `docs/quality/DIAGNOSTICS-AND-UAT.md`
- `docs/product/DECISION-REVIEW-RULES.md`

These remain mandatory. If this proposal appears to conflict with an authoritative document, the conflict must be resolved and approved before implementation.

### Existing Home requirements that must remain true

- Preserve the Home information architecture: **Hero + Play + Game Cards**.
- Preserve the required Home headline exactly: **“พร้อมยัง วงนี้ใครจะซวย?”**
- Keep both launch game entry points: **King's Cup** and **Spin Wheel**.
- Keep game definitions data-driven so future game entries can be added without rebuilding the page layout.
- Home remains vertically scrollable; do not impose the gameplay screen's no-scroll constraint on Home.
- Keep Thai as the default language, with short, natural, colloquial copy.
- Keep the single-device, pass-and-play group experience; do not add player names or player-count setup.
- Preserve existing route destinations, game launch behavior, and exit-confirmation behavior.
- Keep the established palette: Ink, Ink Soft, Paper, Paper Deep, Mustard, Brick, and restrained Olive.
- Keep Chonburi for display use and Anuphan for body text and controls.
- Use the 4px spacing rhythm, purposeful shapes, visible focus states, and touch targets of at least 44×44 CSS px.
- Respect safe areas, reduced motion, mobile-first behavior, and the desktop targets in the Phase 1 specification.
- Do not add mechanics, prompts, game categories, fake status indicators, or decorative controls that have not been approved.

## 2. Problem statement

The current Home implementation satisfies the basic Hero + Play + Game Cards structure, but the first-screen experience needs refinement:

- **H-01 — Brand representation:** The current Hero artwork is strongly card/crown-led and can make the entire product appear to be King's Cup rather than a two-game brand.
- **H-02 — Copy accuracy:** “NO SETUP. JUST PLAY.” can imply that every game starts without setup, while Spin Wheel requires players to configure their own options.
- **H-03 — Contrast:** Some small text on the Brick game card falls below the normal-text contrast target when its current opacity is applied.
- **H-04 — Mobile space use:** The mobile Hero artwork is visually scaled while its layout box retains more height than the rendered artwork needs.
- **H-05 — Typography and microcopy:** Some decorative English labels are small, low contrast, or add little practical information.
- **H-06 — Brand touch target:** The Brand Lockup's clickable area should meet the shared minimum target size without making the mark visually oversized.

These are review findings to validate against rendered screenshots and the target devices during the next stage. Do not treat source-derived dimensions as proof of physical-device rendering.

## 3. Product goal

Make the first screen communicate the 1Z brand and the shared-phone party experience, then help a group recognize and choose one of the two available games quickly.

The Home screen should feel like a distinctive 1Z-designed party-game entry point—not a generic SaaS landing page, an app dashboard, or a single-game microsite.

## 4. Proposed design strategy

Owner-approved high-level direction: **Brand First with Play-First navigation**. The owner later authorized implementation in code of only the static game-cover illustrations described in section 7.1. This narrow authorization does not approve the remaining Home artwork, exact supporting copy, detailed card surfaces, or full responsive composition.

- The Hero should represent the 1Z experience through the actual available game choices rather than a single game's mechanic.
- Keep the exact approved headline static: “พร้อมยัง วงนี้ใครจะซวย?”.
- Place a separate horizontal strip of game cards below the Hero copy, with cover artwork and title on each card; it must not overlap text.
- The strip automatically advances through the data-driven game list in order and loops. The active game's eyebrow and description update from its existing definition while the headline remains unchanged.
- Tapping a Hero game card opens that existing game's route. The primary Hero CTA remains unchanged and scrolls to the separate game-selection section.
- Keep both game cards prominent, understandable, and visually distinct.
- Game cards should communicate each game's actual premise without adding unapproved gameplay details.
- The first-screen composition should reduce unnecessary empty layout space and avoid pushing game choices down for decorative reasons.
- Use the existing 1Z palette, typography, tactile/print-inspired surfaces, purposeful asymmetry, and restrained original graphic details.
- The design must not become an interchangeable stack of generic cards, repeated pills, gradients, glass panels, or stock illustrations.
- Remove decorative English labels where they do not contribute to comprehension or brand identity.

This is a recommendation, not an approved visual design. Final composition, exact secondary copy, artwork, and card treatment require owner approval.

## 5. Scope

### Included

- Home header and Brand Lockup.
- Hero hierarchy, supporting copy, CTA, and Hero artwork.
- Game section heading and game-selection hierarchy.
- King's Cup and Spin Wheel Home cards.
- Footer content and visual treatment.
- Home-specific responsive behavior, contrast, focus, hit targets, and reduced-motion behavior.
- Home-specific tests and documentation updates required by the approved design.

### Excluded

- King's Cup page, card layout, card rules, deck, session engine, and storage.
- Spin Wheel setup, bulk import, wheel geometry, random selection, results, and storage.
- Changes to game routes or exit-confirmation behavior unless a Home-specific regression proves a necessary correction; any such change must be separately reviewed.
- New games, new game modes, player identity, player count, backend, analytics, sound, or haptics.
- Changes to the global Design System tokens unless an explicit, separately reviewed design-system change is approved.

## 6. UX and content requirements

- A first-time visitor can identify the product as a shared-phone party game and understand the primary next action within 1–2 seconds.
- The exact Home headline remains “พร้อมยัง วงนี้ใครจะซวย?”
- The active Hero eyebrow and supporting description must come from the active game's existing data definition and change in sync with its centered card.
- Do not use “NO SETUP. JUST PLAY.” or equivalent wording that falsely implies no setup for every game.
- The Hero headline remains static while game-specific eyebrow/description and card emphasis move with the active Hero card.
- Both game cards remain visible in the Home page content and clearly open their existing games.
- Game descriptions must describe the actual games without promising features or rules not specified in their Technical Specifications.
- The Hero CTA must navigate to the game-selection section and work with keyboard and assistive technology.
- The page must not require a player name or player-count input.
- Prioritize useful content over decorative labels and remove redundant microcopy.
- The full game card remains an accessible, semantic button with a clear accessible name.
- Brand Lockup hit area must be at least 44×44 CSS px; preserve the mark's intended visual size.

## 7. Visual and accessibility requirements

### 7.1 Distinct game-cover identities

The Home game cards must have clearly different visual identities and must communicate each game's premise through its own recognizable game object, not only through different colors or generic small icons.

- **King's Cup:** Use a clearly recognizable physical playing-card silhouette as the main cover object. Place a bespoke crown emblem visibly inside the card face so the object reads as a playing card and the crown reinforces King's Cup. The card should use the repository's tactile printed-card language. Keep it distinct from the Spin Wheel artwork.
- **Spin Wheel:** Use a clearly recognizable circular wheel as the main cover object, with radial wedge/segment divisions, a center hub, and a fixed pointer/indicator. It must read as a wheel designed to spin, not as a circular refresh arrow or generic ring.
- These cover illustrations are static explanatory artwork only. They must not add game mechanics, imply fixed Spin Wheel options, change either game's setup flow, or replace the actual in-game presentation.
- The visual silhouettes and compositions must differ: a rectangular playing-card object for King's Cup and a circular segmented wheel for Spin Wheel. Do not reuse one generic card template with only a swapped icon.
- Use original inline SVG/vector shapes, approved 1Z color tokens, and the repository's tactile print-inspired style. Do not use Unicode playing-card suit characters or generic casino imagery.
- Keep titles, descriptions, contrast, accessible names, and full-card semantic-button behavior intact.

- Use only approved Design System color tokens unless a new value is proposed, documented, contrast-checked, and approved.
- Meet WCAG AA contrast: 4.5:1 for normal text and 3:1 for large text and applicable non-text UI boundaries.
- Do not rely on opacity that drops text below contrast requirements.
- Preserve clear visual hierarchy between Hero headline, supporting copy, CTA, game-section heading, game titles, descriptions, and actions.
- Check Thai vowels, tone marks, line-height, wrapping, and font rendering on physical iPhone hardware.
- Use original artwork or intentional CSS/SVG construction that belongs to the 1Z identity. Do not introduce generic stock photos or unrelated illustration packs as product artwork.
- Keep visual marks from carrying essential meaning by themselves.
- Provide visible keyboard focus, pressed feedback, and practical touch targets.
- Motion must communicate interaction, remain interruptible, and respect `prefers-reduced-motion`.
- Keep Home scrolling vertical and prevent horizontal overflow.

### 7.2 Hero game-card carousel

- The carousel is part of the Hero only and is a horizontal strip below the Hero copy, separated from and never layered over the headline, supporting text, or CTA.
- Render each available game from the existing `games` data collection. Do not hardcode King's Cup and Spin Wheel as the only carousel entries.
- Each card includes the existing `GameCoverArtwork` for that game's `cover` kind and its game title. Do not generate alternate cover art or change the Game Cards section artwork as part of this Hero task.
- Automatically advance one game at a time in the order of `games`, looping continuously. The current/centered card drives the Hero eyebrow and supporting description from the same game's `eyebrow` and `description` fields.
- Keep “พร้อมยัง วงนี้ใครจะซวย?” unchanged across every slide. Keep the existing Hero CTA and its destination unchanged.
- Activating a Hero card opens the matching existing game route; it must not alter the game setup, rules, mechanics, persistence, or route implementation.
- Allow manual horizontal touch/trackpad scrolling within the strip. The strip must not cause page-level horizontal overflow.
- Autoplay is an explicit owner-approved exception to the general no-decorative-autoplay rule, limited to this meaningful game-discovery strip. Provide a visible 44×44 CSS px minimum pause/resume control; also pause while hovered, keyboard-focused, or being touched. Do not auto-advance while the document is hidden.
- When `prefers-reduced-motion: reduce` is active, disable automatic movement and smooth scrolling; manual scrolling and card activation remain available.
- Provide accessible card names and visible focus/pressed states. Do not announce every automatic slide repeatedly through a live region.
- Preserve Home vertical scrolling, safe areas, and desktop target viewports.

## 8. Responsive requirements

Primary target: iPhone 17 Pro Max Safari portrait.

Required additional targets:

- iPhone 17 Pro Max Safari landscape: retain the repository's landscape instruction behavior.
- Desktop 1366×768: no clipped content or controls.
- Desktop 1920×1080: balanced composition and hierarchy.
- Installed PWA: maintain the existing icon, theme, standalone launch, and reload behavior.
- Offline: do not regress the existing cached shell and navigation behavior after a successful first load.

Do not claim that Safari can hide system UI or reliably lock orientation. Respect the safe-area insets.

## 9. Implementation constraints

- Implementation must happen on a dedicated feature branch, not `main`.
- Do not edit PR #1 or PR #3 branches as part of this Home redesign.
- Preserve existing route behavior and data-driven game definitions.
- Keep the change focused on Home components and Home styles unless a documented dependency requires otherwise.
- Do not refactor unrelated game code.
- Do not remove existing tests. Add or update focused tests for the approved Home behavior.
- Run the repository's applicable format, lint, typecheck, unit-test, build, and PWA checks. E2E remains subject to the workflow policy in the repository.
- Report exactly which checks were run and their results. Do not claim device UAT based only on source inspection or desktop emulation.

## 10. Acceptance criteria

- [ ] Home retains Hero + Play + Game Cards.
- [ ] The exact required headline remains present and never changes between carousel slides.
- [ ] The Hero represents the 1Z game brand through the available game choices rather than one game alone.
- [ ] The Hero strip renders all available game definitions in order, with the existing cover and title for each game.
- [ ] The active Hero card's eyebrow and description match the corresponding entry in the data-driven game definitions.
- [ ] Hero autoplay advances one card at a time, loops continuously in both directions, and stops while the document is hidden.
- [ ] The Hero pause/resume control stops and restarts autoplay and is keyboard operable.
- [ ] Hover, keyboard focus, and touch pause autoplay; reduced-motion disables autoplay and smooth scrolling.
- [ ] Manually scrolling the Hero strip does not introduce page-level horizontal overflow.
- [ ] Tapping a Hero card opens the matching existing game route.
- [ ] The Hero CTA remains unchanged and scrolls to the separate Game Cards section.
- [ ] No misleading “no setup” claim remains.
- [ ] Both King's Cup and Spin Wheel entries remain present in the data-driven Game Cards section and open their existing routes.
- [ ] King's Cup cover is unmistakably a playing card with a crown emblem inside its face.
- [ ] Spin Wheel cover is unmistakably a segmented circular wheel with a center hub and fixed pointer.
- [ ] The two cover illustrations have different silhouettes and compositions and are recognizable without reading their titles.
- [ ] Game definitions remain data-driven.
- [ ] The Hero CTA moves to the game choices correctly.
- [ ] The main action hierarchy is understandable within 1–2 seconds.
- [ ] The mobile layout does not reserve unnecessary blank space for scaled artwork.
- [ ] Normal text and large text meet their applicable WCAG AA contrast ratios.
- [ ] Thai text, vowels, tone marks, and line wrapping are readable on the target iPhone.
- [ ] Decorative microcopy is removed or justified by a real communication purpose.
- [ ] Brand Lockup provides a minimum 44×44 CSS px touch target.
- [ ] Keyboard focus and pressed states are visible.
- [ ] Home scrolls vertically and has no horizontal overflow.
- [ ] No regression occurs in routes, game launch, back navigation, or exit confirmation.
- [ ] Design System and Anti-AI Design Guidelines remain satisfied.
- [ ] Automated checks pass on the final implementation commit.
- [ ] Owner UAT passes on iPhone 17 Pro Max and Desktop.

## 11. Approval gate and recorded decisions

### Owner decisions — 2026-12-18

The owner approved:
- The Phase 4 Home redesign scope and the high-level **Brand First with Play-First navigation** strategy.
- The requirement that the two game covers have distinct, game-specific identities:
  - King's Cup: a physical playing-card object with a crown emblem inside the card.
  - Spin Wheel: a recognizable circular segmented wheel with a center hub and fixed pointer.

The two card illustrations in the current Figma draft are superseded. Because the Figma artwork could not be edited within the available Starter-plan tool quota, the owner explicitly instructed on 2026-12-18 to implement the approved static cover direction directly in code. The Figma draft remains unchanged and is not the implementation source for these covers.

On 2026-12-18, the owner rejected the earlier static group-touch Hero artwork and approved a replacement Hero-only direction:
- Keep “พร้อมยัง วงนี้ใครจะซวย?” static across all slides.
- Place a horizontal strip of game cards below the Hero copy, each using the existing cover art and game title.
- Automatically advance through the data-driven game list and loop; update the Hero eyebrow and description from the active game's existing data.
- Tapping a Hero card opens that game's existing route; the original Hero CTA remains unchanged and scrolls to the separate Game Cards section.
- Redesign Hero sizing for both Mobile and Desktop as required by the new composition.
- Autoplay is an explicit exception to the repository's general no-decorative-autoplay rule, limited to this meaningful game-choice strip. Provide a pause/resume control, pause on hover/focus/touch, pause while the document is hidden, and disable autoplay/smooth movement for reduced-motion users.
- Manual horizontal touch/trackpad scrolling remains available.

This authorization includes only the Hero carousel component, Hero copy binding, Hero-specific responsive presentation, pause/motion behavior, focused tests, and Phase 4 documentation. It does **not** authorize:
- Restyling the separate Game Cards section, Header, or Footer.
- Changes to global Design System tokens.
- Changes to King's Cup or Spin Wheel screens, mechanics, rules, setup, persistence, or route behavior.
- Merge, release, or changes to PR #1 / PR #3.

### Remaining design and implementation approval

Remaining Home work outside the approved Hero scope—such as Header, Footer, the separate Game Cards section, and other full-page redesign decisions—still requires separate owner review and approval. The Hero carousel implementation itself requires code checks and owner visual UAT on the target Mobile and Desktop viewports before sign-off.

The code-rendered game covers and the new Hero carousel still require normal code review and owner visual UAT; implementation and automated assertions do not count as UAT approval.

Do not merge, tag, release, or change PR #1 / PR #3 as part of this planning task.
