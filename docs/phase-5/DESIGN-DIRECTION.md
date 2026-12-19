# Phase 5 — Finger Picker Design Direction

**Status:** Owner-approved planning direction; detailed screen design and task content require owner review before implementation.  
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
- Present the app-supplied task in a readable, high-contrast area associated with the selected marker.
- Do not depend on a sound, vibration, color, or animation alone to communicate the result.
- Proposed continuation: one prominent, accessible **“เล่นอีกรอบ”** action returns to collection. This is a design proposal, not an owner-approved final control.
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
- A second click near a marker removes it.
- The virtual marker remains until removed or the result locks.
- Use the same 1.5-second quiet period and automatic 3-second countdown as Mobile.
- The exact marker-removal tolerance and keyboard alternative remain open design decisions; validate both before implementation.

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

## 8. Finger Picker game cover

Create bespoke original artwork for the Home card and Hero presentation:

- Use a distinctive composition based on several touch points converging around a single selected point.
- The illustration should communicate "many fingers, one selected" at small sizes without requiring detailed hand anatomy.
- Build from controlled inline SVG/CSS geometry and existing 1Z tokens.
- Avoid stock hand photos, generic fingerprint stock icons, gradients, glow, glass panels, or generic roulette/casino tropes.
- Keep the silhouette and composition distinct from both the rectangular King's Cup card and circular Spin Wheel cover.

The artwork must remain decorative; the game name and accessible label carry the game's identity.

## 9. Anti-AI Design Audit — required before delivery

Review every Finger Picker screen, state, marker, control, and cover against the repository Anti-AI checklist:

1. What player problem does the element solve?
2. Why is this visual treatment appropriate for Finger Picker?
3. Which 1Z design principle informs it?
4. What visual or interaction element was removed to keep the experience simple?
5. Has it been checked on the primary iPhone and Desktop target viewports?
6. Does it avoid generic AI-generated UI or an off-the-shelf game template?

Reject the design if it introduces generic gradients, gratuitous glassmorphism, stock art, decorative metrics, repeated card/pill patterns, random 3D objects, or motion that delays play.

## 10. Open design decisions

These remain proposals and must be settled before implementation:

- Exact task presentation layout and selected-marker-to-task relationship.
- Exact result-to-next-round interaction and copy.
- Desktop marker-removal proximity threshold.
- Keyboard/assistive-technology method for adding and removing virtual markers.
- Final Thai microcopy and the full set of visual states.

The task bank and task selection/repeat policy are product-content decisions tracked in PRODUCT-REQUIREMENTS.md, not visual decisions to invent during styling.

## 11. Design approval gate

This document defines the design direction, not final UI approval. The owner must review the detailed screen proposal and task content before implementation begins. A screenshot/design review alone does not replace physical iPhone and Desktop UAT.

No production code, global Design System token, existing game screen, existing route, or Phase 4 carousel behavior may be changed under this planning document alone.
