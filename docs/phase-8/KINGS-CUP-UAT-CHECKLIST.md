# King's Cup Sound Integration — Owner UAT Checklist

**Status:** Previous audible UAT: **FAIL — sound was audible but squeaky and unlike card handling**. Revised Card Draw implementation awaiting automated Quality Checks and new Owner UAT.
**Target branch:** feature/phase-8-kings-cup-sounds
**Primary device:** iPhone 17 Pro Max.
**Previous baseline commit:** 4e2da722a0234979cefd46a43d958983e3cfbec1

The prior test verified that audio output was possible, but the card sound did not meet the intended sound identity. Do not record the former audible result as a pass. Test the revised commit after its Quality Checks complete.

## Audio activation and Card Draw

- [ ] Entering King's Cup or restoring a saved session is silent.
- [ ] First user-initiated reveal unlocks audio on iPhone Safari.
- [ ] Each ordinary card reveal plays exactly one Card Draw cue.
- [ ] King 1, 2, and 3 reveal uses Card Draw.
- [ ] Card Draw sounds like a short, dry card slide / paper friction with a soft contact; it must not sound like a squeak, beep, or pitched note.
- [ ] Card Draw has a quick tactile attack and short decay, approximately 100–160 ms.
- [ ] King 4 plays the existing distinct Final King cue only; no overlapping Card Draw or generic Win/Punishment cue.
- [ ] The 52nd card, if it is not King 4, uses Card Draw.
- [ ] Tap, upward swipe, mouse click, and keyboard activation have consistent cue mapping.
- [ ] Collecting a revealed card is silent.
- [ ] Rapid input does not create duplicate cues or block card state changes.

## Sound preference and resilience

- [ ] Sound toggle is visible and labelled accessibly on King's Cup.
- [ ] Sound preference persists when navigating Home ↔ game and after reload.
- [ ] Muting during a cue stops active sound immediately, including Card Draw noise sources.
- [ ] Muted card reveals remain silent.
- [ ] Unmuting does not replay the previous cue; the next reveal plays normally.
- [ ] Haptics remain independently controlled and unchanged.
- [ ] AudioContext suspended/interrupted state recovers on a later user gesture where browser policy permits.
- [ ] Missing/blocked Web Audio does not block reveal, collect, or restart.

## Visual / accessibility / regression

- [ ] Existing card flip and reduced-motion dissolve are unchanged.
- [ ] Top-bar controls do not overlap brand or Back button at narrow widths.
- [ ] Sound and Haptics controls retain 44×44 CSS px targets and visible focus states.
- [ ] No horizontal/vertical scrolling or clipped UI in game shell.
- [ ] Desktop keyboard, mouse, focus, and sound behavior work.
- [ ] Existing 52-card flow, King counter, final state, and restart confirmation remain correct.
- [ ] Spin Wheel sound, timing, and controls remain unchanged.

## UAT evidence

| Surface | Browser / OS version | Result | Notes |
| --- | --- | --- | --- |
| iPhone 17 Pro Max Safari | Pending | Pending | Re-evaluate Card Draw sound identity |
| iPhone 17 Pro Max Installed PWA | Pending | Pending | Re-evaluate Card Draw sound identity |
| Desktop 1366×768 | Pending | Pending | |
| Desktop 1920×1080 | Pending | Pending | |

Owner UAT PASS does not itself close this scope. Explicit Owner Approval is required before merge or closure.
