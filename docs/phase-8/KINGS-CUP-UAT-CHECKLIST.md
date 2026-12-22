# King's Cup Sound Integration — Owner UAT Checklist

**Status:** Automated Quality Checks PASS; Owner UAT pending.
**Target branch:** feature/phase-8-kings-cup-sounds
**Primary device:** iPhone 17 Pro Max.
**Implementation commit:** 3b3a001e2fa26dbe8e4cf693d3992b866a9b7869
**Automated Quality Checks:** PASS — GitHub Actions run #50959227005 on commit 3b3a001e2fa26dbe8e4cf693d3992b866a9b7869 (TypeScript, Biome Lint, Biome Format, 19 test files / 156 tests, Production Build, PWA verification).

Automated test evidence: GitHub Actions run #50959227005 on commit 3b3a001e2fa26dbe8e4cf693d3992b866a9b7869: PASS (TypeScript, Biome Lint, Biome Format, 19 test files / 156 tests, Production Build, PWA verification).

Record the Owner UAT build commit, OS version, browser version, and exact build URL before physical-device testing.

## Audio activation and cues

- [ ] Entering King's Cup or restoring a saved session is silent.
- [ ] First user-initiated reveal unlocks audio on iPhone Safari.
- [ ] Ordinary card reveal plays one short Card Flip cue.
- [ ] King 1, 2, and 3 use Card Flip.
- [ ] King 4 plays the distinct Final King cue only; no overlapping Card Flip or generic Win/Punishment cue.
- [ ] The 52nd card, if it is not King 4, uses Card Flip.
- [ ] Tap, upward swipe, mouse click, and keyboard activation have consistent cue mapping.
- [ ] Collecting a revealed card is silent.
- [ ] Rapid input does not create duplicate cues or block card state changes.

## Sound preference and resilience

- [ ] Sound toggle is visible and labelled accessibly on King's Cup.
- [ ] Sound preference persists when navigating Home ↔ game and after reload.
- [ ] Muting during a cue stops active sound immediately.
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
| iPhone 17 Pro Max Safari | Pending | Pending | |
| iPhone 17 Pro Max Installed PWA | Pending | Pending | |
| Desktop 1366×768 | Pending | Pending | |
| Desktop 1920×1080 | Pending | Pending | |

Owner UAT PASS does not itself close this scope. Explicit Owner Approval is required before merge or closure.
