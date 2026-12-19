# Phase 5 — Finger Picker Design Direction

**Status:** Owner-approved planning direction and detailed UX/UI proposal (approved 2026-12-19); Baseline Quality Gate PASSED by owner local verification on 2026-12-19 at `24ffc31f32aa32444a98cf5bef3551c19abe029f`. Phase 5 implementation has inherited the verified remediation branch. Desktop Hero horizontal-scroll remains OPEN / DEFERRED.  
**Planning branch:** feature/phase-5-finger-picker-planning  
**Related documents:** PRODUCT-REQUIREMENTS.md and TECHNICAL-SPECIFICATION.md

## 1. Design problem

Finger Picker must make simultaneous participation understandable without names, player counts, instructions that require explanation, or an additional start button. Several people need to see where their fingers are registered, understand when selection is about to happen, and recognize which contact has been selected.

The interface must remain a distinct 1Z party-game experience, not a generic touch-test utility, a casino screen, or an off-the-shelf mobile game template.

## 2. Design principles

Apply the existing repository design principles:

- **Fitts's Law:** the play surface occupies the dominant area; any secondary control has a generous target.
- **Hick's Law:** the collecting state has one obvious action—place and hold a finger. Do not show multiple competing controls.
- **Recognition over recall:** explain the hold behavior in one short line and show active markers where the contacts actually are.
- **Feedback and system status:** each accepted/released touch is reflected immediately; show the quiet/countdown transition clearly.
- **Cognitive load:** no names, participant setup, options editor, or explanatory paragraphs.
- **Consistency:** retain the shared 1Z back navigation, exit confirmation, Thai-first language, and visual tokens.

## 3. Visual direction: 1Z touch-table

Use a tactile, print-inspired "touch-table" visual language:

- A strong Ink or Ink Soft base for the gameplay surface, with Paper text and restrained Mustard/Brick/Olive markers.
- Original marker forms inspired by printed registration marks, ink stamps, and finger-contact points—not photorealistic hands or generic fingerprint stock illustrations.
- A few distinctive shapes and clear states; do not turn every contact into a repeated card or pill.
- Use shape, outline, and restrained print marks in addition to color so the selected marker is not identified by color alone.
- Use Chonburi sparingly for the primary display moment and Anuphan for instructions, status, task text, and controls.
- Follow the existing 4px spacing rhythm and keep text/controls legible over the actual surface.

Do not introduce new palette tokens without a contrast and hierarchy review.

## 4. Proposed screen composition

### Shared game shell

- Retain the established top-left back control and 1Z brand treatment.
- Respect safe areas and the shared narrow-mobile landscape notice.
- Keep the game screen fixed to the viewport and prevent both-axis page scrolling.
- Do not place essential controls under the system status area or home indicator.

### Play surface

- The play surface is the dominant interactive object and should use most of the remaining viewport.
- It must be spacious enough for several contacts and should not contain a grid of predefined player slots.
- A touch marker appears at the real contact location; do not automatically arrange touch contacts into numbered player positions.
- Keep marker visuals distinguishable at a glance while allowing markers to overlap slightly without making the active count ambiguous.
- Show the active-contact count as status only; never present it as a player-count setup field.
- Do not render a fixed maximum count.

### Idle state

Suggested short Thai instruction:
- Primary: **“จิ้มพร้อมกัน แล้วกดค้างไว้”**
- Supporting line: **“คนละหนึ่งนิ้ว — ใครถูกเลือก เตรียมรับภารกิจ”**

The exact copy is proposed and should be proofread in the final screen review. Keep the surface visually quiet until contacts arrive.

### Collecting state

- Show each active marker immediately.
- Give each accepted contact a brief, purposeful pressed response; do not add ambient pulsing or constant decorative animation.
- Show a concise state such as **“รับนิ้วแล้ว 3 จุด”** (count is illustrative, not a player identity).
- Once the 1.5-second quiet period finishes, transition visibly into the countdown.

### Countdown state

- Show the 3, 2, 1 progression prominently without covering the locations of active markers.
- Keep all still-active markers visible during the countdown.
- A newly placed marker joins immediately; a released marker disappears immediately.
- Do not restart the countdown when a new marker joins during the countdown.
- Use a restrained transition or printed-number change, not a full-screen effect that hides the play surface.

### Result state

- Keep the selected marker's location visible and distinguish it with both a strong outline/shape treatment and a clear selected-state label.
- Present the selected app-supplied task in a readable, high-contrast area associated with the selected marker.
- Do not depend on sound, vibration, color, or animation alone to communicate the result.
- Show one prominent, accessible **“เล่นอีกรอบ”** control. Activating it clears the previous selection, every active marker, and the task, then returns to the initial waiting state.
- The previous winner is allowed to participate in the next round.

## 5. Interaction direction

### Mobile touch

- A contact registers on touch-down and remains eligible only while held.
- A released/cancelled contact disappears immediately and is no longer eligible.
- A participant may touch again before the countdown expires.
- The app does not attempt to identify the person behind a contact.
- Avoid any separate "เริ่มสุ่ม" button.

### Desktop mouse

- A click on an empty part of the play surface adds one virtual marker.
- A click within **32 CSS px** of one or more marker centers removes the nearest marker; otherwise it adds a marker.
- The distance is measured in CSS pixels from marker center to click point.
- The virtual marker remains until removed or the result locks.
- Use the same 1.5-second quiet period and automatic 3-second countdown as Mobile.
- Keyboard and assistive-technology users can add a marker with the accessible **“เพิ่ม Marker”** action and remove each point using its own **“ลบ Marker [ลำดับ]”** action in the accessible marker list.
- Neither keyboard action starts the random selection. There is no manual start/randomize control.

## 6. Motion and feedback

- Motion should make contact registration, countdown, selection, and result states clear.
- Use short, purposeful, interruptible transitions.
- Do not animate markers continuously while participants are holding their fingers.
- Respect prefers-reduced-motion by simplifying or removing selection motion while preserving immediate status/result feedback.
- Avoid sound and haptics in this initial planned scope unless separately approved.

## 7. Accessibility and responsive behavior

- Thai is the default language; use short, natural copy.
- Maintain readable contrast for every marker and status state.
- Do not rely on hue alone to indicate active, removed, or selected contacts.
- Controls, including the back and next-round controls, must have visible focus/pressed states and at least 44×44 CSS px targets.
- Screen readers should hear meaningful state changes (countdown begins, selected result, task), not a stream of pointer-movement events.
- Provide a keyboard/assistive-technology path for Desktop virtual markers before calling the experience accessible.
- Test Thai vowels, tone marks, task wrapping, and text sizing at iPhone 17 Pro Max and Desktop target viewports.

## 8. Finger Picker icon and cover artwork for the selected Home baseline

The selected implementation base `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec` contains both `HeroGameCarousel` and `GameCoverArtwork`. The Hero carousel and separate Game Cards section both render covers from the same `games` registry. The third game therefore needs one bespoke cover variant that works in both surfaces, as well as a small shared icon for the game shell.

### Cover and icon concept

- Use the already-approved Finger Picker visual idea: multiple distinct contact points converging around one selected point.
- Build an original 1Z print-inspired SVG with controlled geometry and the existing Ink, Paper, Paper Deep, Mustard, Brick, and restrained Olive tokens.
- Make the selected point unmistakable through a distinctive outline/shape treatment as well as color; the icon and cover must remain legible at both Home card and full-height Hero sizes.
- The artwork must communicate selection among several simultaneous contacts, not a fingerprint-scanning or biometric identity product.
- Avoid stock hand/finger photos, generic fingerprint stock icons, gradients, glow, glass panels, roulette/casino tropes, and decorative 3D.
- Extend `GameCoverKind` and `GameCoverArtwork` with a Finger Picker variant. Keep the existing King's Cup and Spin Wheel cover compositions unchanged.
- Add the separate small icon through `src/components/Icon.tsx` for the game shell; the Home cards and Hero use the bespoke cover component.

### Home integration constraints

- The third game is added through the existing `games` registry, so it will appear in both Home surfaces. Do not restructure the grid or alter Hero composition to accommodate it.
- Preserve the exact Hero headline, centered foreground copy, CTA, Ink gradient, slide width, autoplay/pause behavior, reduced-motion handling, manual interaction, and loop/recenter implementation.
- Add regression coverage for three data-driven games and the new cover. The recorded Desktop Hero horizontal-scroll issue remains OPEN / DEFERRED and is not part of the Phase 5 artwork change.

The detailed SVG composition is subject to the Phase 5 component proposal and Design Audit before production code is written.

## 9. Anti-AI Design Audit — required before delivery

Review every Finger Picker screen, state, marker, control, and cover against the repository Anti-AI checklist:

1. What player problem does the element solve?
2. Why is this visual treatment appropriate for Finger Picker?
3. Which 1Z design principle informs it?
4. What visual or interaction element was removed to keep the experience simple?
5. Has it been checked on the primary iPhone and Desktop target viewports?
6. Does it avoid generic AI-generated UI or an off-the-shelf game template?

Reject the design if it introduces generic gradients, gratuitous glassmorphism, stock art, decorative metrics, repeated card/pill patterns, random 3D objects, or motion that delays play.

## 10. Detailed design review — approved 2026-12-19

The Owner approved `DETAILED-UX-UI-PROPOSAL.md` on 2026-12-19. Approval covers:

- Active and selected Marker geometry and status treatment.
- Mobile Waiting / Collecting / Countdown / Result composition, including Task Panel placement.
- Desktop Play Surface + Side Rail and keyboard-accessible add/remove controls.
- Keyboard-created virtual Marker placement.
- Finger Picker Home cover and game-shell icon direction for both Hero and Game Cards.
- Proposed Thai microcopy and Task typography.

This resolves the detailed UX/UI owner-review items. It does not waive the post-implementation Anti-AI Design Audit or device UAT. The Phase 4 Hero carousel is not part of the planning branch; use only the separately selected and re-inspected Home implementation baseline and preserve its existing behavior.

## 11. Design approval gate

The detailed UX/UI direction is Owner Approved on 2026-12-19. The independent baseline automated checks were subsequently run by the owner on Windows and all passed at `fix/phase-4-baseline-quality-gate` HEAD `24ffc31f32aa32444a98cf5bef3551c19abe029f` (Biome format, lint, typecheck, unit tests, production build, `git diff --check`, and PWA artifacts). The Phase 5 implementation branch `feature/phase-5-finger-picker-implementation` has been created from that verified remediation HEAD and carries the approved Home source plus the baseline fixes. During development, every screen/component must still pass the rendered Design System and Anti-AI Design Audit, followed by physical iPhone and Desktop UAT.

The Phase 4 Home and Hero carousel are now inherited from the selected implementation baseline. Preserve all existing visual hierarchy, motion, scroll-snap/recenter, input, and diagnostic behavior except for the data-driven third-game entry and its approved bespoke cover. The Desktop Hero horizontal-scroll issue remains OPEN / DEFERRED and is not in Phase 5 scope.

No global Design System token, existing game screen, or existing route may be changed outside the approved Phase 5 scope. The Finger Picker screen/component implementation must pass the rendered Design System and Anti-AI Design Audit before delivery. This document does not authorize merge, release, or deployment.
