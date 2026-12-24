# Phase 4 — Home Redesign UAT Checklist

**Status:** Owner-reported Phase 4 Home UAT: **PASS** (2026-12-19). Owner-approved carry-forward to Phase 5. Desktop Hero horizontal-scroll remains **OPEN / DEFERRED** under the separately approved exception. Item-level evidence and full Phase 4 sign-off remain open.  
**Related specification:** `docs/phase-4/TECHNICAL-SPECIFICATION.md`  
**Related design direction:** `docs/phase-4/DESIGN-DIRECTION.md`

This checklist supplements, and does not replace, `docs/quality/DIAGNOSTICS-AND-UAT.md`.

## 1. Home content and hierarchy

- [ ] The exact approved headline “พร้อมยัง วงนี้ใครจะซวย?” is present.
- [ ] The active Hero eyebrow and supporting description match the selected game's data and change with the active card.
- [ ] No copy implies that Spin Wheel requires no setup.
- [ ] A first-time visitor can identify the product and primary next action within 1–2 seconds.
- [ ] Hero, primary action, and game-selection heading have a clear hierarchy.
- [ ] Decorative captions do not compete with the main action.
- [ ] Thai is the default language and the tone is natural and colloquial.

## 2. Brand and visual quality

The implementation branch adds code-level assertions for the card silhouette/crown and wheel segments/hub/pointer. These automated assertions supplement, but do not replace, the visual and physical-device checks below.


- [ ] The Hero headline remains exactly “พร้อมยัง วงนี้ใครจะซวย?” across every carousel slide.
- [ ] The moving Hero game cards fill the full Hero section height and full viewport width from the left screen edge to the right screen edge, outside the centered content container.
- [ ] Each slide spans exactly the full viewport width; there are no black side gutters, blank side rails, or gaps between slides.
- [ ] Hero headline, active-game copy, and CTA retain their existing centered-container alignment and position; only the background layer is full-bleed.
- [ ] Hero copy and CTA remain clearly above the cards in the foreground.
- [ ] Each Hero card uses the game's existing cover artwork and title.
- [ ] The carousel follows the data-driven game list and loops without omitting or reordering games.
- [ ] The active game's eyebrow and description update together with the centered/active card.
- [ ] Tapping each Hero card opens its matching existing game.
- [ ] Hero CTA remains unchanged and scrolls to the separate Game Cards section.
- [ ] King's Cup cover is immediately recognizable as a physical playing card.
- [ ] A bespoke crown emblem is visibly contained inside the King's Cup card face.
- [ ] Spin Wheel cover is immediately recognizable as a circular wheel designed to spin.
- [ ] Spin Wheel artwork includes readable radial segments, a center hub, and a fixed pointer/indicator.
- [ ] King's Cup and Spin Wheel have visibly different silhouettes and compositions, not the same generic card with different icons.
- [ ] The two artworks communicate their game identities before the user reads the game titles.
- [ ] The cover artwork uses original 1Z print-inspired vector shapes and approved palette tokens.
- [ ] The Spin Wheel artwork does not imply fixed/default outcomes or change its player-configured nature.
- [ ] The King's Cup artwork avoids Unicode suit glyphs and generic glossy casino/poker styling.
- [ ] Hero artwork is original to 1Z or constructed intentionally from approved CSS/SVG details.
- [ ] The design follows the approved Ink, Ink Soft, Paper, Paper Deep, Mustard, Brick, restrained Olive, Olive Deep, and Owner-approved Muted Petrol cover variant palette.
- [ ] The five current game covers use distinct primary surfaces: King's Cup — Mustard; Spin Wheel — Brick; Finger Picker — Olive Deep (#696C48); Drinking Dice — Muted Petrol (#456D68); Croc Dentist — Paper Deep.
- [ ] Each game's Game Card and Hero card use the same assigned primary surface from the shared game registry.
- [ ] Finger Picker uses Olive Deep with fully opaque Text Light directly on the cover (approximately 4.94:1 contrast); the game index, copy, and action label have no Paper panels, enclosing borders, or text backgrounds.
- [x] Drinking Dice uses Muted Petrol with fully opaque Text Light directly on the cover (approximately 5.21:1 contrast); it remains clearly distinct from the global Ink Home background in both Game Cards and Hero.
- [ ] Typography uses Chonburi and Anuphan consistently with the Design System.
- [ ] Spacing follows the 4px rhythm.
- [ ] Shapes and textures are purposeful, not repeated generic card/pill patterns.
- [ ] No generic stock art, neon gradients, gratuitous glassmorphism, or random 3D blobs.
- [ ] Hero autoplay is limited to the owner-approved meaningful game-choice carousel; it does not delay card activation or the Hero CTA.
- [ ] No manual pause/resume button is shown in the Hero.
- [ ] An Ink-based dark gradient covers the moving cards; its left side beneath the copy is visibly darker than its right side.
- [ ] Headline, active game's supporting copy, and CTA remain clearly readable over the rendered gradient.
- [ ] Autoplay pauses while the Hero is hovered, keyboard-focused, or being touched, and does not run while the document is hidden.
- [ ] With `prefers-reduced-motion: reduce`, Hero autoplay and smooth scrolling are disabled; manual horizontal scrolling and card activation still work.
- [ ] English copy and micro-labels are retained only when useful or clearly part of brand identity.

## 3. Contrast and accessibility

- [ ] Normal text combinations meet at least 4.5:1 contrast.
- [ ] Large text and applicable UI/non-text boundaries meet their applicable 3:1 contrast requirement.
- [ ] Contrast checks include rendered opacity, not only base token values.
- [ ] Thai vowels, tone marks, line height, and wrapping are legible on physical iPhone.
- [ ] Brand Lockup clickable area is at least 44×44 CSS px.
- [ ] Hero CTA and both game cards have comfortable target sizes.
- [ ] All interactive elements show visible keyboard focus and pressed states.
- [ ] Game cards have correct accessible names and are keyboard operable.
- [ ] Decorative artwork is hidden from assistive technology when it conveys no essential meaning.
- [ ] Reduced-motion preference is respected.

## 4. Mobile — iPhone 17 Pro Max Safari portrait

- [ ] Safe-area insets are respected.
- [ ] No horizontal overflow appears.
- [ ] Home can scroll vertically normally.
- [ ] The full-height Hero background fills its section edge-to-edge across the viewport without clipping the foreground copy or CTA.
- [ ] No black side gutters or gaps appear while the background cards advance or during manual horizontal scrolling.
- [ ] Hero headline and CTA remain aligned to the centered content container rather than stretching to the screen edges.
- [ ] The left-to-right gradient keeps Thai headline and supporting text legible at the viewport width.
- [ ] Horizontal background-card swiping works without introducing page-level horizontal overflow.
- [ ] In the installed iOS PWA, repeatedly swipe the Hero carousel in both directions across the loop boundary; after each release, it settles on one full-width game card rather than stopping between two games.
- [ ] The loop does not jump or recenter while momentum scrolling is still active; the equivalent slide is restored only after scrolling settles.
- [ ] Where Element scrollend is supported, no inactivity timer races the native event; on older WebKit, the fallback waits for 800 ms without further scroll updates and never runs while a finger is still touching the screen.
- [ ] The active game's Thai supporting text changes with the card and wraps without clipping.
- [ ] Headline and supporting copy wrap naturally in Thai.
- [ ] Hero CTA scrolls the game-selection section into view.
- [ ] Both game choices are discoverable without confusing visual hierarchy.
- [ ] Game cards remain comfortably tappable.
- [ ] The first screen does not force excessive scrolling merely to reach the game choices.
- [ ] Actual thumb reach and interaction comfort are checked on device.

## 5. Mobile landscape

- [ ] The existing landscape instruction appears on narrow mobile devices.
- [ ] The redesign does not prevent the orientation instruction from appearing.
- [ ] No new control is hidden behind browser/system UI.

## 6. Desktop

### 1366×768

- [ ] No clipped heading, artwork, CTA, game card, or footer content.
- [ ] The game choices remain visually prominent.
- [ ] Navigation and card interactions work with mouse and keyboard.

### 1920×1080

- [ ] The composition uses the available width intentionally.
- [ ] Content does not become excessively stretched.
- [ ] Brand and game-choice hierarchy remains clear.
- [ ] Artwork and typography remain proportionate.
- [ ] The full-height Hero background spans the full viewport width with no empty side margins, while the foreground copy and CTA remain in the centered content container.
- [ ] The moving card track transitions from viewport edge to viewport edge without exposing blank strips between slides.

## 7. Known issue — deferred by owner (2026-12-19)

**Status: OPEN / DEFERRED — not fixed and not accepted as passing UAT.**

- Desktop Chrome Hero horizontal scrolling can still stall/freeze when the pointer is over either the Hero copy or a carousel game card.
- Home vertical scrolling remains normal; the reported failure is specific to horizontal Hero interaction.
- Approved passive Wheel Diagnostics are present in `src/components/HeroGameCarousel.tsx` and emit sampled `wheel.event` records. They observe input only and do not alter browser scrolling.
- Defer further investigation and bug fixing so other Phase 4 work can proceed. Retain the issue for a later dedicated investigation/fix, using the collected wheel and scroll diagnostics.
- Before closing this issue, verify horizontal scrolling with both trackpad gestures and Shift+mouse-wheel as applicable, over Hero copy and game cards, on Desktop Chrome.
- This deferral does not waive the Phase 4 manual-horizontal-scroll acceptance criterion. Revisit before final Phase 4 sign-off; do not report this behavior as fixed or passed.
- **Owner carry-forward decision — 2026-12-19:** The owner explicitly instructed the team to proceed with Phase 5 without waiting for this known issue to be fixed, because it is already documented. This is an accepted carry-forward exception for Phase 5 baseline selection only. It does not mark Desktop horizontal scrolling as fixed or passing, does not close the issue, and does not remove the outstanding Phase 4 manual-horizontal-scroll criterion. Keep the diagnostics and return to the issue in a later dedicated investigation/fix.

## 8. Functional regression

- [ ] King's Cup card opens the existing King's Cup route.
- [ ] Spin Wheel card opens the existing Spin Wheel route.
- [ ] The Hero CTA only navigates to the game-choice section.
- [ ] Browser back behavior remains correct.
- [ ] Game back control still shows the exit confirmation.
- [ ] Canceling exit leaves the player in the game.
- [ ] Confirming exit returns to Home.
- [ ] Game definitions remain data-driven.
- [ ] No gameplay rules, setup flows, or random-selection behavior have changed.

## 8. Installed PWA and offline

- [ ] Installed PWA keeps the existing icon, theme, and standalone launch.
- [ ] Reloading the installed app returns to the Home screen correctly.
- [ ] After a successful first load, the app shell and Home navigation remain available offline as specified by the repository UAT document.
- [ ] No new runtime error or failed resource load is introduced by the redesign.

## 9. Automated checks and evidence

- [ ] Applicable Biome formatting check passes.
- [ ] Biome lint passes.
- [ ] TypeScript typecheck passes.
- [ ] Unit tests pass.
- [ ] Production build passes.
- [ ] PWA output checks pass.
- [ ] Existing tests are preserved; focused Home tests are added or updated.
- [ ] E2E is run only according to the repository's current workflow policy.
- [ ] No console errors, unhandled rejections, or failed critical resources remain.
- [ ] Record browser/OS version, viewport, exact steps, expected and actual results, and screenshots/video where useful.
- [ ] Physical iPhone 17 Pro Max UAT is completed by the owner.
- [ ] Desktop UAT is completed by the owner.

## 10. Sign-off

- [ ] Owner approves the final Home visual design.
- [ ] Owner confirms all acceptance criteria relevant to the approved scope.
- [ ] Owner explicitly authorizes merge in a separate instruction.

A screenshot review, automated test, or prior Phase 3 UAT does not substitute for this Home-specific UAT.


## 11. Owner UAT verdict — PASS (2026-12-19)

The owner explicitly reported the overall Phase 4 Home UAT result as **PASS** on 2026-12-19. This records the owner's acceptance of the Home UAT outcome and the approved Phase 5 carry-forward.

Boundaries of this verdict:

- This is the owner's overall UAT verdict. The confirmation did not provide a criterion-by-criterion result or attach individual screenshots, videos, or diagnostic exports. Keep the itemized checklist boxes unchecked until those results are recorded against the corresponding criteria; do not infer evidence that was not supplied.
- Desktop Chrome Hero horizontal scrolling remains **OPEN / DEFERRED**, not fixed and not passing. Its carry-forward exception permits Phase 5 progression only; revisit it before final Phase 4 sign-off.
- Automated validation is separate from the owner UAT verdict. In the owner's local verification attempt on 2026-12-19, `npm install --no-package-lock` completed successfully, with an npm warning that the `esbuild@0.25.12` install script was not yet approved by `allowScripts`. The Biome format check then **failed**, reporting 33 formatting diagnostics across 35 checked files; it reported that no fixes were applied. The fail-fast script stopped there, so lint, typecheck, unit tests, production build, and PWA artifact checks were **not run in that attempt**.
- This overall UAT PASS does not mark the outstanding automated checks as passed and does not, by itself, close the itemized checklist or the full Phase 4 sign-off. The Desktop Hero issue, applicable Design Audit evidence, outstanding checks, and separate final owner sign-off remain tracked as stated above.



## 12. Owner UAT verdict — Drinking Dice cover separation: PASS (2026-12-21)

The Owner explicitly reported the Muted Petrol Drinking Dice Home cover follow-up as **PASS** on 2026-12-21. The accepted item is the specific cover treatment in both the Game Cards section and Hero: Muted Petrol (#456D68) separated from the global Ink Home background, with Text Light copy.

This is a focused UAT result for the Drinking Dice cover-color change only. It does not close the complete Phase 4 Home UAT, does not resolve the separately tracked Desktop Hero horizontal-scroll issue, and does not constitute final Owner Approval to close or merge the follow-up.


## 13. Owner-approved follow-up — Home Settings access (2026-12-21)

- [ ] The Home Header shows a Settings icon button with a minimum 44 × 44 CSS px target.
- [ ] The button has an accessible name and a visible focus/pressed state.
- [ ] Activating it opens a labelled Settings panel without navigating away from Home.
- [ ] The panel contains exactly Sound and Haptics; no additional settings are shown.
- [ ] Sound can be independently enabled/disabled and the visible switch state updates immediately.
- [ ] Haptics can be independently enabled/disabled when supported.
- [ ] When Vibration API is unavailable, Haptics displays an explicit unsupported state and cannot appear enabled.
- [ ] Changes are saved automatically using the existing shared preferences and are reflected by the Spin Wheel controls.
- [ ] Escape and backdrop dismissal close the panel; focus returns to the Settings button.
- [ ] Keyboard focus stays inside the modal while it is open.
- [ ] The panel does not play sounds or trigger vibration from Home.
- [ ] Header, Hero, cards, footer, and vertical scrolling remain usable on iPhone 17 Pro Max and Desktop.
- [ ] The panel does not overflow or sit behind the iOS safe areas on supported mobile viewports.
- [ ] No new console errors, unhandled promise rejections, or failed critical resources are introduced.

This is a focused UAT checklist for the Settings entry point only. It does not resolve the separately deferred Desktop Hero horizontal-scroll issue or close the full Phase 4 Home UAT.
