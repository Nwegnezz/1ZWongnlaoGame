# Phase 2 — Research & Design Rationale

## Research used

### Interaction and accessibility
- Apple Human Interface Guidelines — Game Controls: direct interaction with game objects can be more immersive than adding virtual controls over the content. https://developer.apple.com/design/human-interface-guidelines/game-controls
- Apple Human Interface Guidelines — Designing for Games: support platform-familiar inputs; touch is the default interaction on iPhone, while Mac users expect mouse, keyboard, or trackpad. https://developer.apple.com/design/human-interface-guidelines/designing-for-games
- Apple Human Interface Guidelines — Motion: motion should communicate state and feedback, remain brief, purposeful, and optional. https://developer.apple.com/design/human-interface-guidelines/motion
- W3C WCAG 2.2, Pointer Gestures (2.5.1): path-based gestures need a single-pointer alternative. Tap/click is retained alongside upward swipe. https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html
- W3C WCAG 2.1, Target Size (2.5.5): 44 × 44 CSS px is used as a practical target-size reference; the playing card itself is substantially larger. https://www.w3.org/WAI/WCAG21/Understanding/target-size
- NN/g, Fitts's Law: the whole card is the large primary target, reducing precision demands. https://www.nngroup.com/videos/fittss-law-links-buttons/

### Motion and implementation
- MDN, backface-visibility: hides the reverse face while the card rotates in 3D space. https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backface-visibility
- MDN, transform-style: preserve-3d keeps card faces in a 3D context. https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style
- MDN, prefers-reduced-motion: replaces the 3D flip with a short dissolve when the device requests reduced motion. https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion
- Lucide design principles: consistent viewBox, safe area, stroke weight, and optical balance informed the custom SVG suit marks. https://lucide.dev/contribute/icons/design-principles

### Visual discovery
- Dribbble — Playing Cards Design for Mobile Game: custom illustrated suits adapted for a digital card experience. It informs the idea of a consistent bespoke suit family, not its style or artwork. https://dribbble.com/shots/26764963-Playing-Cards-Design-for-Mobile-Game
- Behance — 104 Playing Cards: custom reverse design, print-inspired pattern, and coordinated suit treatment. https://www.behance.net/gallery/101752913/104-Playing-Cards
- Behance — Modern Deck Playing Cards: retains classic suit recognition while simplifying face design. https://www.behance.net/gallery/99578369/Modern-Deck-Playing-Cards
- Behance — Playing Cards by Barbara Dziadosz: physical card proportions and material details. https://www.behance.net/gallery/78992697/Playing-Cards
- Mobbin — Taobao iOS Playing Interface: a real card-game interface reference. Its player/avatar-heavy layout is not copied because 1Z does not collect player identity. https://mobbin.com/explore/screens/6190c03e-4d7e-4ad9-9741-ac567841b2d1

Dribbble, Behance, and Mobbin are discovery sources, not templates. Patterns were adapted to the approved 1Z art direction. No matching Godly example was necessary for the focused card interaction, so no unrelated showcase was added.

## UX decisions

### No separate draw button
Apple's game-control guidance recommends letting players touch game objects directly when that is more immersive than adding virtual controls. The card itself is the only reveal/collect target. It is a semantic button for keyboard and assistive-technology operation, but visually it is a physical playing card, not a separate button.

### Tap plus upward swipe
Tap/click is the direct, simple action. Upward swipe is an optional physical-feeling gesture. Because swipe is path-based, tap remains fully functional as the W3C single-pointer alternative.

### Card reveal and collect
- Face-down card → tap/swipe → 3D flip reveals rank, suit, and rule.
- Face-up card → tap/swipe → card is collected and the next face-down card is prepared.
- King 4 → game ends; only the restart action remains.

### Motion
The flip uses CSS perspective, transform-style: preserve-3d, and hidden back faces. The movement communicates the physical action of turning a card. It is not looped or decorative. Reduced-motion users receive a short dissolve rather than a rotating card.

### Visual identity and Anti-AI decisions
- The card back is a bespoke 1Z geometric print motif with restrained ink/paper texture and a mustard medallion.
- Warm ink, paper, mustard, and brick continue the established 1Z palette.
- Suit symbols are original inline SVG paths; no Unicode playing-card symbols or system emoji.
- The screen focuses on one physical card and a typographic rule panel, rather than a generic casino dashboard.
- No purple/blue AI gradient, glass panels, floating random 3D objects, stock art, or repeated badge/pill components.
- The slight print texture and offset stack are controlled details; readability and alignment remain primary.

## Trade-offs

- The card itself is a semantic button, but there is no separate visible Draw Card button. This preserves keyboard and assistive-technology access without contradicting the tactile interaction requirement.
- Player identity is deliberately not stored. Buddy and house rules remain social agreements among players, matching the zero-setup requirement.
- Local storage is best-effort. If browser storage is unavailable or full, the current session remains playable in memory but cannot be guaranteed to survive reload.
