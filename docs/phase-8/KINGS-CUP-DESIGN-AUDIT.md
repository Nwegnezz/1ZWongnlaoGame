# King's Cup Sound Integration — Design Audit

**Status:** Previous audible UAT: **FAIL — sound was audible but described by the Owner as squeaky and unlike card handling**. Revised Card Draw source review complete; automated Quality Checks and new audible/device UAT pending.
**Implementation branch:** feature/phase-8-kings-cup-sounds
**Previous baseline commit:** 4e2da722a0234979cefd46a43d958983e3cfbec1

## 1. Scope reviewed

- Revised Card Draw texture using a deterministic generated noise buffer, filter, and gain envelope.
- Existing dedicated Final King cue retained without change.
- Shared FeedbackProvider API and persisted Sound preference remain unchanged.
- King's Cup reveal-event mapping and Sound/Haptics controls remain unchanged.
- Unit coverage for noise synthesis, no shared RNG consumption, mute cleanup, and event mapping.

## 2. Design Hard Gate

| Principle | Result | Evidence |
| --- | --- | --- |
| 1Z game identity | **SOURCE REVIEW PASS; audible UAT pending** | Card Draw now uses filtered, locally generated noise to suggest dry paper/card friction and contact, not a pitched oscillator squeal. Owner must confirm the sound reads as card handling on device. |
| Distinct game identity | **SOURCE REVIEW PASS; audible UAT pending** | Ordinary cards and King 1–3 use Card Draw; King 4 retains the separate Final King cue only. |
| Feedback and system status | **PASS — source review** | Existing Sound and Haptics controls remain in the King's Cup top bar and use shared preferences independently. |
| Touch target / thumb reach | **SOURCE REVIEW PASS; device UAT pending** | Feedback controls retain 44×44 CSS px targets. The existing playing card remains the sole reveal / collect target. |
| Accessibility | **SOURCE REVIEW PASS; device UAT pending** | Semantic card button, click/keyboard activation, swipe alternative, visible focus, and labelled feedback controls remain. |
| Motion and reduced motion | **SOURCE REVIEW PASS; device UAT pending** | Card animation and reduced-motion behavior are not changed; sound remains enhancement-only. |
| Failure tolerance | **SOURCE REVIEW PASS; CI pending** | Missing/failed Web Audio is enhancement-only; audio does not affect card state. Noise-buffer allocation and source creation are guarded by the same failure handling. |
| Responsive layout | **SOURCE REVIEW PASS; physical viewport UAT pending** | No layout or control geometry changes in this sound-only revision. |

## 3. Event mapping review

- Card reveal from stage ready selects the next deck card before state activation.
- Ordinary cards and King 1–3 use one Card Draw cue.
- King 4 uses Final King only.
- Stage revealed / collect, finished, restore, restart, and no-next-card states return no sound cue.
- Tap, mouse/keyboard click, and upward swipe still pass through the same page-level activation handler.
- Audio unlock is requested directly from the reveal gesture.

## 4. Non-regression review

- Existing King's Cup deck, shuffle, session state machine, rules, persistence, restart confirmation, and PlayingCard gesture implementation are unchanged.
- Card Draw uses a private fixed-seed generator and does not consume Math.random(), preserving the game shuffle's random stream.
- Existing Final King cue is unchanged.
- Existing shared mute behavior still stops active voices; ActiveVoice now handles both oscillator and AudioBufferSourceNode voices.
- Existing Spin Wheel cue functions and integration are unchanged.
- No changes to Finger Picker, Drinking Dice, Croc Dentist, or Owner-controlled Finger Picker task content.
- No new haptics behavior and no UI/layout changes.

## 5. Design references and principles

- 1Z Design System: Ink/Paper/Mustard identity, 44×44 CSS px controls, purposeful interruptible feedback.
- 1Z Anti-AI Design Guidelines: bespoke tactile physical-card treatment; avoid generic casino tropes, decorative noise, and generic sound profiles.
- 1Z Master Design Rules: feedback after meaningful actions, low cognitive load, recognition over recall, and mobile-first use.
- Phase 2 King's Cup specification: the card remains the only reveal/collect target and supports tap, keyboard, and upward swipe.
- Phase 8 shared Sound Engine specification: lazy Web Audio activation, mute cleanup, and enhancement-only failure handling.

## 6. Automated Quality Evidence

| Check | Result |
| --- | --- |
| TypeScript | **PENDING — revised code** |
| Biome Lint | **PENDING — revised code** |
| Biome Format | **PENDING — revised code** |
| Unit Tests | **PENDING — revised code** |
| Production Build | **PENDING — revised code** |
| PWA artifact verification | **PENDING — revised code** |
| Design Audit | **SOURCE REVIEW PASS; audible UAT pending** |

The prior implementation's successful automated run does not certify this revised sound implementation. A new run on the revised commit is required.

## 7. Owner UAT still required

| Validation | Status |
| --- | --- |
| Previous iPhone audible-quality attempt | **FAIL — audible but squeaky / not recognizable as card handling** |
| Revised Card Draw on iPhone 17 Pro Max Safari | **PENDING** |
| Revised Card Draw on iPhone 17 Pro Max installed PWA | **PENDING** |
| Final King cue on device | **PENDING — retained unchanged** |
| Sound mute / unmute and preference persistence | **PENDING** |
| AudioContext interruption recovery on iOS | **PENDING** |
| Desktop audio, keyboard, focus, and visual layout | **PENDING** |
| Narrow viewport / no clipping / no scroll | **PENDING — no layout change expected, still validate** |

**Audit conclusion:** The former cue failed the Owner's audible-quality requirement. The source has been revised to remove the pitched Card Draw oscillator and replace it with filtered noise and a soft contact layer. This is a source-level improvement, not proof that the result sounds physical. New CI and Owner listening tests are required. This scope is not closed and must not be merged or deployed.
