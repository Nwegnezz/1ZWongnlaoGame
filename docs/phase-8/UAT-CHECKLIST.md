# Phase 8 — Owner UAT Checklist: Spin Wheel Pilot

**Status:** Automated Quality Gate: **PASS — GitHub Actions run #22 on commit `c9d9ee6`** (TypeScript, Biome Lint/Format, Unit Tests 18 files / 145 tests, Production Build, and three OGG precache assertions). Physical Owner UAT and final Owner Approval: **PENDING**.

## 1. Test build

- Branch: `feature/phase-8-cc0-sound-effects`
- Test on the latest commit proposed for Owner UAT.
- Primary device: iPhone 17 Pro Max.
- Required surfaces: iPhone Safari, installed PWA, and Desktop browser.
- Android Vibration API check is optional and only applies if a supported device/browser is available.

Record exact OS/browser version and test commit before reporting a verdict.

## 2. Spin Wheel behavior

- [ ] Existing setup flow still works; no new game settings step or extra setup is introduced.
- [ ] Sound and haptics controls are visible in both setup and play top bars.
- [ ] Both controls have comfortable 44 × 44 CSS px hit areas and visible keyboard focus.
- [ ] Before testing each environment, confirm Sound is enabled, device media volume is audible, and the desktop tab/site is not muted.
- [ ] Starting a spin plays the looped mechanical rolling cue only after the explicit player action.
- [ ] Short segment ticks are clearly audible and become progressively more separated as the wheel slows; they do not overlap into a continuous buzz.
- [ ] The final tick occurs shortly before the wheel stops; the rolling loop stops cleanly and the one-shot result jingle follows the actual selected result.
- [ ] If media playback is interrupted or rejected, the next explicit spin action can play the cue again without blocking the spin.
- [ ] The displayed winner is exactly the result selected by the existing random-selection logic.
- [ ] Repeated spins, editing options, result text, and local option persistence continue to work.
- [ ] No feedback sound plays on Home or without a player action.

## 3. Audio preferences and resilience

- [ ] Sound can be switched off independently from haptics and is visibly/semantically enabled when expected.
- [ ] Sound is audible from the built-in speaker on iPhone Safari, installed PWA, and Desktop at a normal listening volume.
- [ ] Sound preference persists after changing between setup/play and after reload on the same device.
- [ ] With sound disabled, the wheel still animates, selects, and announces the winner.
- [ ] If HTML Audio is unavailable, an asset cannot load, or media playback is rejected, the game remains fully playable and displays no blocking error.
- [ ] The rolling, tick, and result OGG files are bundled locally and appear in the generated Workbox precache list.
- [ ] With the installed PWA offline after a successful cache install, all three cues still play without an external network request.
- [ ] Turning Sound off during a spin stops the rolling loop and any active ticks immediately; turning it back on does not resume the old spin audio.

## 4. Haptics compatibility

- [ ] On iPhone Safari and installed PWA, the haptics control clearly reports unsupported where Vibration API is unavailable; do not expect web-triggered vibration.
- [ ] When Vibration API is unavailable, the disabled control does not appear pressed/on.
- [ ] On a supported Android Chromium device, enable/disable haptics and confirm start, selected deceleration pulses, and stop feedback.
- [ ] Haptics being unavailable or denied never blocks the spin or result.

## 5. Accessibility and motion

- [ ] Keyboard can focus and activate the wheel; focus indicators remain visible.
- [ ] Screen reader announces the sound/haptics controls and their current supported state.
- [ ] With `prefers-reduced-motion: reduce`, the wheel does not perform the spin animation; the same selected winner appears and only the result cue is played.
- [ ] Reduced-motion and sound/haptics settings do not create layout overflow or cover the wheel.

## 6. Device-specific matrix

| Environment | Audio / Controls | Haptics | Result |
| --- | --- | --- | --- |
| iPhone 17 Pro Max Safari | **PENDING** | Unsupported state expected if API absent | **PENDING** |
| iPhone 17 Pro Max Installed PWA | **PENDING** | Unsupported state expected if API absent | **PENDING** |
| Desktop browser | **PENDING** | Best effort only if exposed | **PENDING** |
| Supported Android Chromium (optional) | **PENDING** | Best effort | **PENDING** |

## 7. Owner verdict

- [ ] Owner UAT passed on iPhone 17 Pro Max Safari.
- [ ] Owner UAT passed on iPhone 17 Pro Max installed PWA.
- [ ] Owner UAT passed on Desktop.
- [ ] Any defects found have been fixed and retested.
- [ ] Owner approves this pilot for closure.

**Do not merge, tag, deploy, or close this work based only on automated tests.** A separate explicit Owner authorization is required for integration or release.
