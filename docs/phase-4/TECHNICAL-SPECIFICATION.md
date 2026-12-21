# Phase 4 — Home UX/UI Redesign

**Status:** Owner approved the Phase 4 planning scope and high-level Brand First + Play-First direction on 2026-12-18. The Hero-only game carousel was subsequently approved as a full-height background layer behind the Hero copy, with a left-to-right dark gradient and no manual pause/resume control. All remaining Home redesign work outside this Hero scope still requires separate review.  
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

Owner-approved high-level direction: **Brand First with Play-First navigation**. The owner has approved the Hero background-carousel composition described in section 7.2. This authorization remains limited to the Hero, its existing game artwork/data, responsive presentation, motion behavior, focused tests, and related Phase 4 documentation.

- The Hero represents the 1Z experience through the actual available game choices rather than a single game's mechanic.
- Keep the exact approved headline static: “พร้อมยัง วงนี้ใครจะซวย?”.
- Fill the complete Hero section, from its top edge to its bottom edge, with the horizontal, data-driven game-card carousel as a background layer behind all Hero copy and the primary CTA.
- Place the Hero copy and CTA in a clear foreground layer. Add an Ink-based dark gradient over the moving cards; the left side beneath the text must be darker than the right so the headline, active game's copy, and CTA remain clearly legible.
- Each background card uses the existing `GameCoverArtwork` for that game's `cover` kind and its game title. Render entries and order from the `games` collection rather than hardcoding the current games.
- Automatically advance one game at a time in the data-driven game list and loop. The active/centered card drives the Hero eyebrow and supporting description from that game's existing data fields while the headline remains unchanged.
- Tapping an exposed Hero game card opens that existing game's route. The primary Hero CTA remains unchanged and scrolls to the separate game-selection section.
- Allow manual horizontal touch/trackpad scrolling within the background strip. The carousel must not cause page-level horizontal overflow.
- Autoplay remains a meaningful game-discovery interaction and is an explicit exception to the general no-decorative-autoplay rule. Do not add a visible pause/resume button. Pause while the carousel is hovered, keyboard-focused, or being touched; do not advance while the document is hidden.
- When `prefers-reduced-motion: reduce` is active, disable automatic movement and smooth scrolling; manual scrolling and card activation remain available.
- Keep accessible game-card names, visible focus/pressed states, and foreground text contrast. Do not announce every automatic slide repeatedly through a live region.
- Preserve Home vertical scrolling, safe areas, and desktop target viewports.

The full-page background treatment is specific to this Hero. It does not authorize changes to the separate Game Cards section, Header, Footer, global Design System tokens, or either game's mechanics and routes.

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

- The data-driven carousel is the full Hero background layer. Its cards and horizontal track must fill the Hero section from the top edge to the bottom edge and extend edge-to-edge across the full viewport width (`100vw`), outside the centered content container; the strip must not remain as a separate content row beneath the copy.
- Each slide spans the full viewport width with no horizontal gutter, blank side rail, or gap between consecutive slides. A slide moves fully from one viewport edge to the other before the next one occupies the same full-width background area.
- Keep the Hero headline, active-game copy, and CTA aligned to the existing centered page container and preserve their current position/maximum content width; only the background carousel breaks out to full-bleed width.
- Place the moving cards behind every Hero text element and the primary CTA. Keep the Hero copy and CTA in a foreground layer above the carousel.
- Render every available game from the existing `games` data collection in its current order. Do not hardcode King's Cup and Spin Wheel as the only carousel entries.
- Each background card includes the existing `GameCoverArtwork` for that game's `cover` kind and its game title. Do not generate alternate cover art or change the separate Game Cards section artwork as part of this Hero task.
- Add a dark gradient overlay over the moving cards using the existing Ink color family. The overlay must be strongest on the left, beneath the Hero copy, and progressively lighter toward the right. Verify the rendered contrast so the static headline, active game's eyebrow/description, and CTA remain clearly readable.
- Automatically advance one game at a time in the order of `games`, looping continuously. The current/centered card drives the Hero eyebrow and supporting description from the same game's `eyebrow` and `description` fields.
- Keep “พร้อมยัง วงนี้ใครจะซวย?” unchanged across every slide. Keep the existing Hero CTA and its destination unchanged.
- Activating an exposed Hero card opens the matching existing game route; it must not alter game setup, rules, mechanics, persistence, or route implementation.
- Allow manual horizontal touch/trackpad scrolling within the background strip. The strip must not cause page-level horizontal overflow.
- Do not recenter duplicate loop copies from the scroll event itself. Feature-detect Element scrollend with `"onscrollend" in viewport`; when available, use that event as the only completion signal and do not race it with a timeout. Safari added Element scrollend in 26.2 ([WebKit release notes](https://webkit.org/blog/17640/webkit-features-for-safari-26-2/)), so older WebKit versions still need a fallback.
- For browsers without native Element scrollend, use an 800 ms inactivity fallback. For touch input, do not schedule it while a finger is down; begin after touch-end. For trackpad, mouse, and programmatic scrolling, begin after a scroll event. Every subsequent scroll event restarts the full quiet period. Recenter only after that quiet period, preserving the currently visible game.
- Keep JavaScript programmatic scroll targets aligned to the same start edge as CSS `scroll-snap-align: start`; do not mix start snapping with center-offset calculations.
- Keep JavaScript programmatic scroll targets aligned to the same start edge as CSS scroll-snap-align: start; do not mix start snapping with center-offset calculations.
- Autoplay is an explicit owner-approved exception to the general no-decorative-autoplay rule, limited to this meaningful game-discovery layer. Do not render a manual pause/resume button. Pause while hovered, keyboard-focused, or being touched; do not auto-advance while the document is hidden.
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
- [ ] The data-driven Hero carousel fills the entire Hero section from top edge to bottom edge and the full viewport width, edge-to-edge outside the content container.
- [ ] Every carousel slide spans the viewport width with no black side gutters or blank gaps between slides.
- [ ] Hero headline, active-game copy, and CTA retain their original centered-container alignment and position; only the background layer is full-bleed.
- [ ] The moving game cards form a background layer behind all Hero copy and the primary CTA; the copy remains in the foreground.
- [ ] A dark Ink-based gradient covers the moving cards, with visibly stronger darkness on the left than on the right.
- [ ] The headline, active game's eyebrow/description, and CTA remain clearly readable over the rendered background and meet applicable contrast requirements.
- [ ] The Hero carousel renders every available game definition in order, using the existing cover artwork and title.
- [ ] The active Hero card's eyebrow and description match the corresponding entry in the data-driven game definitions.
- [ ] Hero autoplay advances one card at a time, loops continuously, and does not advance while the document is hidden.
- [ ] No manual pause/resume control is rendered in the Hero.
- [ ] Hover, keyboard focus, and touch pause autoplay; reduced-motion disables autoplay and smooth scrolling.
- [ ] Manually scrolling the Hero background strip does not introduce page-level horizontal overflow.
- [ ] Repeated manual swipes in either direction settle on one full-width slide; the carousel never remains stopped between two games after the finger is released.
- [ ] Loop-copy recentering occurs only after momentum scrolling settles and does not interrupt the visible game.
- [ ] JavaScript programmatic scroll and CSS scroll snap use the same start-edge alignment.
- [ ] Tapping an exposed Hero game card opens the matching existing game route.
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

On 2026-12-18, the owner rejected the earlier static group-touch Hero artwork and approved a data-driven Hero game-card carousel. The first approved arrangement placed the horizontal strip below the Hero copy. The owner later explicitly superseded that arrangement and confirmed these changes:

- Keep “พร้อมยัง วงนี้ใครจะซวย?” static across all slides.
- Expand the moving game-card strip to fill the Hero section from its top edge to its bottom edge and break the background layer out to full viewport width, edge-to-edge beyond the centered content container.
- Make each slide exactly one viewport wide and remove the blank side gutters and inter-slide gaps, so the moving background occupies the entire visible width at every point in the loop.
- Keep the Hero headline, active game's eyebrow/description, and CTA in the existing centered content container at the same alignment; only the background carousel may extend outside it.
- Add an Ink-based dark gradient overlay on top of the moving cards; keep the left side beneath the copy darker than the right to preserve readable foreground text and CTA.
- Keep each card's existing cover art and game title, sourced from the data-driven game list.
- Automatically advance through the data-driven game list and loop; update the Hero eyebrow and description from the active game's existing data.
- Tapping an exposed Hero game card opens its existing route; the original Hero CTA remains unchanged and scrolls to the separate Game Cards section.
- Do not show a manual pause/resume button. Retain automatic pausing on hover, keyboard focus, and touch; pause while the document is hidden; disable autoplay and smooth movement for reduced-motion users.
- Manual horizontal touch/trackpad scrolling remains available.
- Apply the full-height background/foreground treatment responsively on Mobile and Desktop.

This latest authorization includes only the Hero carousel component, Hero copy binding, full-height background presentation, gradient overlay, responsive behavior, motion behavior without a manual pause/resume control, focused tests, and Phase 4 documentation. It does **not** authorize:
- Restyling the separate Game Cards section, Header, or Footer.
- Changes to global Design System tokens.
- Changes to King's Cup or Spin Wheel screens, mechanics, rules, setup, persistence, or route behavior.
- Merge, release, or changes to PR #1 / PR #3.

### Remaining design and implementation approval

Remaining Home work outside the approved Hero scope—such as Header, Footer, the separate Game Cards section, and other full-page redesign decisions—still requires separate owner review and approval. The Hero carousel implementation itself requires code checks and owner visual UAT on the target Mobile and Desktop viewports before sign-off.

The code-rendered game covers and the new Hero carousel still require normal code review and owner visual UAT; implementation and automated assertions do not count as UAT approval.

Do not merge, tag, release, or change PR #1 / PR #3 as part of this planning task.


## 12. Owner-approved follow-up — unique Home game-cover surfaces (2026-12-21)

The Owner approved a cross-phase color allocation for the five current Home game covers after the original Phase 4 scope. Each game must have a distinct primary surface in both the Game Cards section and the Hero carousel. The binding decision and contrast rules are recorded in [`docs/design/HOME-GAME-COVER-COLOR-DECISION.md`](../../docs/design/HOME-GAME-COVER-COLOR-DECISION.md).

This follow-up changes only the data-driven Home cover-surface assignment and its focused presentation styles. It does not change the original game-specific silhouettes, Home layout, Hero behavior, routes, game mechanics, or any game-screen accent.


## 13. Owner-approved follow-up — Finger Picker unboxed cover text (2026-12-21)

The Owner approved Olive Deep (#696C48), a cover-only tonal variant of the existing Olive token, for Finger Picker's primary Home cover surface. Keep Olive (#777A53) unchanged for other accents and artwork. Apply the same `olive-deep` registry surface to both the Game Card and Hero carousel.

Remove the Paper backgrounds, enclosing borders, and padding treatments that previously framed Finger Picker's game index, copy, and action label. Use fully opaque Text Light (#F8F3E8) directly on Olive Deep (approximately 4.94:1 contrast). The shared action underline remains as used by the other game cards.

This is limited to Finger Picker's Home cover surface and typography treatment. Preserve the SVG artwork, card geometry, Home layout, Hero motion/overlay, routes, game mechanics, game-shell accents, and Owner-controlled Finger Picker task content. Physical-device visual UAT remains required.


## 14. Owner-approved follow-up — Drinking Dice cover separation (2026-12-21)

The Owner approved Muted Petrol (#456D68) as a cover-only Home surface for Drinking Dice because the previous Ink (#191814) surface blended into the global Home background. Assign `muted-petrol` in the shared game registry so the Game Card and Hero use the same background. Pair it with fully opaque Text Light (#F8F3E8), approximately 5.21:1 contrast.

Preserve the global Ink background, the Drinking Dice SVG artwork, dice-game screens and accent palette, Home layout, Hero overlay/motion, routes, and game mechanics. Verify the rendered cover separation and Thai text readability on iPhone 17 Pro Max and Desktop before Owner UAT sign-off.


### Focused Owner UAT result — Drinking Dice cover separation (2026-12-21)

The Owner explicitly reported this specific Muted Petrol Drinking Dice Home cover follow-up as **PASS** on 2026-12-21. This focused result is recorded in `docs/phase-4/HOME-UAT-CHECKLIST.md`; it does not satisfy or close the broader Phase 4 Home UAT criterion above, the outstanding Desktop Hero horizontal-scroll issue, or final Owner Approval.


### Owner Approval — Drinking Dice cover separation (2026-12-21)

**Focused follow-up: CLOSED.** The Owner authorized closure of this specific Muted Petrol cover-color change after its implementation checks and focused UAT passed. The decision is recorded in `docs/design/HOME-GAME-COVER-COLOR-DECISION.md`.

This is not final approval of the overall Phase 4 Home redesign, does not close the Desktop Hero horizontal-scroll issue, and is not a merge or deployment instruction.


## 15. Owner-approved follow-up — Home Settings access for shared feedback preferences (2026-12-21)

The Owner approved adding a Settings entry point to the existing Home Header. The button opens a focused Settings panel containing exactly two options:

- **Sound:** independently enable or disable sound for games that provide sound feedback.
- **Haptics:** independently enable or disable haptics where the current browser exposes the Vibration API; otherwise show an explicit unsupported status and do not present the option as active.

Implementation requirements:

- Place a visible Settings icon button at the right side of the existing Home Header, with a minimum 44 × 44 CSS px target and an accessible name.
- Preserve the existing 1Z Brand Lockup, English topbar note where space allows, Hero copy and carousel, Hero CTA, Game Cards, footer, routes, and all game behavior.
- Open a labelled modal/panel from the Home button. Support Escape and backdrop dismissal, visible keyboard focus, focus containment while open, and focus restoration to the opener.
- Reuse the existing FeedbackProvider and 1z.feedback.preferences.v1 local preference storage. Changes apply immediately to existing game controls and save automatically; do not add another preference store or a save step.
- Keep the panel limited to Sound and Haptics. Do not add volume sliders, music, theme, language, player, analytics, or other settings.
- Do not play a sound or vibration from Home. The settings entry point only changes preferences for supported game feedback.
- Reuse existing 1Z palette tokens, Anuphan controls, shared inline SVG icon language, purposeful paper-like surfaces, and the 4px spacing rhythm. No new global color token or generic glass/gradient treatment is authorized.
- Keep Home vertically scrollable and verify the Header and panel on iPhone 17 Pro Max and Desktop.

This is a separate Owner-approved Header follow-up, distinct from the previously approved Hero carousel and game-cover work. It does not close the broader Phase 4 UAT, the deferred Desktop Hero horizontal-scroll issue, or final Phase 4 sign-off.
