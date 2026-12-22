# King's Cup Sound Integration — Design Audit

**Status:** Source-level Design Hard Gate PASS; Owner audible/device UAT pending.
**Implementation branch:** feature/phase-8-kings-cup-sounds
**Implementation commit:** 3b3a001e2fa26dbe8e4cf693d3992b866a9b7869
**Automated Quality Checks:** PASS — GitHub Actions run #50959227005 (TypeScript, Biome Lint, Biome Format, 19 test files / 156 tests, Production Build, PWA verification).

## 1. Scope reviewed

- Two new original synthesized cues: Card Flip and Final King.
- Shared FeedbackProvider API exposure and existing persisted Sound preference.
- King's Cup reveal-event mapping based on the existing session's next card.
- Sound/Haptics controls in the King's Cup top bar.
- Unit coverage for cue synthesis, mapping, unsupported Web Audio, and silent non-reveal states.

## 2. Design Hard Gate

| Principle | Result | Evidence |
| --- | --- | --- |
| 1Z game identity | **SOURCE REVIEW PASS; audible UAT pending** | Original layered paper-flick and low card-stamp / warm shimmer cue designs; no stock recordings or remote assets. |
| Distinct game identity | **SOURCE REVIEW PASS** | Ordinary reveal uses Card Flip; the fourth King uses Final King only, not shared Win or Punishment. |
| Feedback and system status | **SOURCE REVIEW PASS** | Existing Sound and Haptics controls are available in the King's Cup top bar and use the shared preferences independently. |
| Touch target / thumb reach | **SOURCE REVIEW PASS; device UAT pending** | Feedback controls retain 44×44 CSS px targets. The existing playing card remains the sole reveal / collect target. |
| Accessibility | **SOURCE REVIEW PASS; device UAT pending** | Semantic card button, click/keyboard activation, swipe alternative, visible focus, and labelled feedback controls remain. |
| Motion and reduced motion | **SOURCE REVIEW PASS; device UAT pending** | Card flip and reduced-motion dissolve rules were not behaviorally changed; sound is enhancement-only. |
| Failure tolerance | **SOURCE REVIEW PASS; device UAT pending** | Shared engine catches synthesis/resume failures; audio does not mutate or gate card state. |
| Responsive layout | **SOURCE REVIEW PASS; physical viewport UAT pending** | Top bar uses a three-column grid and compact-width spacing; controls retain target size. |

## 3. Event mapping review

- Card reveal from stage ready selects the next deck card before state activation.
- Ordinary cards and King 1–3 use Card Flip.
- King 4 uses Final King only.
- Stage revealed / collect, finished, restore, restart, and no-next-card states return no sound cue.
- Tap, mouse/keyboard click, and upward swipe all pass through the same page-level activation handler.
- Audio unlock is requested directly from the reveal gesture.

## 4. Non-regression review

- Existing Spin Wheel cue functions and integration are unchanged.
- Existing shared mute behavior still stops active voices; the new cue functions use that same synthesis path and preference guard.
- No changes to King's Cup deck, shuffle/RNG, session state machine, rules, persistence, restart confirmation, or PlayingCard gesture implementation.
- No new haptics behavior.
- No other game implementation was modified.
- Owner-controlled Finger Picker task content was not changed.

## 5. Design references and principles

- 1Z Design System: Ink/Paper/Mustard identity, 44×44 CSS px controls, purposeful and interruptible motion.
- 1Z Anti-AI Design Guidelines: bespoke physical-card treatment; avoid generic casino tropes and decorative noise.
- 1Z Master Design Rules: feedback after meaningful actions, low cognitive load, recognition over recall, and mobile-first use.
- Phase 2 King's Cup specification: the card remains the only reveal/collect target and the interaction supports tap, keyboard, and upward swipe.
- Phase 8 shared Sound Engine specification: lazy Web Audio activation, mute cleanup, and enhancement-only failure handling.

## 6. Automated Quality Evidence

| Check | Result |
| --- | --- |
| TypeScript | **PASS** |
| Biome Lint | **PASS** |
| Biome Format | **PASS** |
| Unit Tests | **PASS — 19 files / 156 tests** |
| Production Build | **PASS** |
| PWA artifact verification | **PASS** |
| Design Audit | **SOURCE REVIEW PASS** |

Evidence: GitHub Actions run #50959227005 on commit 3b3a001e2fa26dbe8e4cf693d3992b866a9b7869.

## 7. Owner UAT still required

| Validation | Status |
| --- | --- |
| iPhone 17 Pro Max Safari audible behavior | **PENDING** |
| iPhone 17 Pro Max installed PWA audible behavior | **PENDING** |
| Sound mute / unmute and preference persistence on device | **PENDING** |
| AudioContext interruption recovery on iOS | **PENDING** |
| Desktop audio, keyboard, focus, and visual layout | **PENDING** |
| Narrow viewport / no clipping / no scroll | **PENDING** |

**Audit conclusion:** Source-level Design Hard Gate and automated Quality Checks pass. Audible quality, real-device interaction, and physical viewport behavior have not been verified. Owner UAT and explicit Owner Approval remain required; this scope is not closed and must not be merged or deployed yet.
