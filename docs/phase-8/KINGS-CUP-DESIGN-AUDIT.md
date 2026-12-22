# King's Cup Sound Integration — Design Audit

**Status:** Pending implementation and source audit.
**Scope:** King's Cup sound integration only.
**Approved scope date:** 2026-12-22

## Design Hard Gate

| Principle | Status | Evidence / review notes |
| --- | --- | --- |
| 1Z game identity | Pending | Card Flip and Final King must feel like physical printed-card handling, not casino/game-show stock audio. |
| Distinct game identity | Pending | Ordinary card reveal and fourth-King reveal use different original synthesized cues. |
| Feedback and system status | Pending | Sound/Haptics toggles are available in the King's Cup top bar and share global preferences. |
| Touch target / thumb reach | Pending | Preserve the existing card target; feedback controls retain 44×44 CSS px targets. |
| Accessibility | Pending | Semantic card button remains the sole reveal/collect target; keyboard and swipe paths must map correctly. |
| Motion and reduced motion | Pending | No card animation changes; reduced-motion dissolve remains intact. |
| Failure tolerance | Pending | Audio failure, mute, or unsupported Web Audio must not affect gameplay. |
| Responsive layout | Pending | Check iPhone, narrow viewport, and Desktop top bar; game viewport remains non-scrollable. |

## Non-regression review

- No changes to card deck, shuffle/RNG, rules, session persistence, restart confirmation, or card animation.
- No sound on card collection, session restoration, navigation, or restart confirmation.
- Final King must not trigger the ordinary Card Flip cue as well.
- Existing Spin Wheel sound and timing must remain unchanged.
- No changes to Finger Picker task content or any other game's implementation.

## Design references

- docs/design/DESIGN-SYSTEM.md
- docs/design/ANTI-AI-DESIGN-GUIDELINES.md
- docs/design/MASTER-DESIGN-RULES.md
- docs/phase-2/TECHNICAL-SPECIFICATION.md
- docs/phase-8/TECHNICAL-SPECIFICATION.md

The audit is not PASS until the implementation has been inspected and target viewport checks are documented.
