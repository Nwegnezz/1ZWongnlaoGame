# Phase 10 — Croc Dentist Jaw Snap: Design Audit

**Status:** Implementation and source review pending. Physical audible acceptance pending Owner UAT. Scope: Croc Dentist plus only the shared audio-engine additions it needs.

## 1. Design problem

Give the existing crocodile-tooth interaction two distinct responses without changing its visuals, controls, rules, layout or motion.

- Safe Tooth: restrained, short contact.
- Jaw Snap: heavier, memorable two-stage bite signature.
- Existing tooth buttons remain the only actions; no added UI.

## 2. Design Hard Gate

| Area | Requirement | Result |
|---|---|---|
| 1Z identity / Anti-AI | Original synthesized sound; no stock pack, generic cue or unnecessary UI | PENDING |
| Safe Tooth | Quiet, short, rounded contact; clearly lighter than Jaw Snap | PENDING |
| Jaw Snap | Rounded jaw impact + tooth clack + descending body; playful, not harsh | PENDING |
| Event correctness | Safe press maps only to Safe; trap press maps only to Snap | PENDING |
| One-shot behavior | No duplicate on repeated/disabled press, replay or tooth-count change | PENDING |
| Audio activation | Unlock from explicit tooth gesture; failure never blocks gameplay | PENDING |
| Mute / resilience | Preference gates both cues; mute stops active voices; unsupported Web Audio is harmless | PENDING |
| Reduced Motion | Existing near-instant snap remains unchanged | PENDING |
| Accessibility / visuals | Buttons, labels, layout, contrast and 380 ms animation unchanged | PENDING |
| RNG integrity | Deterministic noise; no Math.random() consumption | PENDING |
| Non-regression | Other games and all task sources remain unchanged | PENDING |

## 3. Principles applied

- **1Z Design System:** existing warm dark-first palette and bespoke jaw object; no new colors or controls.
- **Anti-AI Design:** game-specific synthesized identity rather than stock effects.
- **Master Design Rules:** Feedback and system status, cognitive load, one-hand interaction, consistency and accessibility.
- **Phase 8:** Shared Engine, Unique Game Identity.
- **Audio hierarchy:** safe contact remains subtle; snap supplies one memorable payoff.

## 4. Evidence

| Evidence | Result |
|---|---|
| Shared engine source review | PENDING |
| Feedback preference/mute wiring | PENDING |
| Croc event integration | PENDING |
| TypeScript / Lint / Format | PENDING |
| Unit Tests | PENDING |
| Production Build / PWA | PENDING |
| iPhone Safari audible acceptance | PENDING — Owner UAT |
| iPhone installed PWA audible acceptance | PENDING — Owner UAT |
| Desktop audible acceptance | PENDING — Owner UAT |
| Mute / repeat press / recovery | PENDING — Owner UAT |

**Conclusion:** Phase 10 remains open. Source review and automated checks cannot replace physical audible acceptance.
