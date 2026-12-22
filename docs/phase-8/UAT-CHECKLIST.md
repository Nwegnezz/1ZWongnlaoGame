# Phase 8 — Owner UAT Checklist: Synthesized Sound Engine & Spin Wheel Pilot

**Status:** Automated Quality Gate: **PASS — GitHub Actions run #29 on implementation commit `5f8088de1aed9a56656249ee578404bd251aa86c`** (TypeScript, Biome Lint, Biome Format, Unit Tests 18 files / 147 tests, Production Build, and PWA output verification with 17 precache entries and no audio files). Physical Owner UAT and final Owner Approval: **PENDING**.

## 1. Test build

- Branch: feature/phase-8-cc0-sound-effects
- Test the latest commit proposed for Owner UAT.
- Primary device: iPhone 17 Pro Max.
- Required surfaces: iPhone Safari, installed PWA, and Desktop browser.
- Record exact OS/browser version and test commit before reporting a verdict.
- Optional Android Chromium test may be used for comparison.

## 2. Audio source and activation

- [ ] Confirm there are no OGG/MP3/WAV audio files in the application build.
- [ ] Confirm no audio CDN, remote audio URL, HTMLAudioElement, or audio network request is used.
- [ ] First sound is unlocked only after an explicit player tap/action.
- [ ] If the browser blocks or interrupts AudioContext, gameplay remains usable and a later user action can recover where the browser permits it.
- [ ] No audio plays on Home or before the player initiates an action.
- [ ] Sound preference persists after navigation and reload.
- [ ] Muting stops active synthesized voices immediately.
- [ ] Turning sound back on does not replay the previous cue.
- [ ] Haptics remain independently controllable.

## 3. Spin Wheel behavior

- [ ] Existing setup flow and options continue to work.
- [ ] Sound/Haptics controls remain visible in setup and play top bars.
- [ ] Starting a normal spin gives one short Click acknowledgement.
- [ ] Wheel Tick is audible when the pointer passes real segment boundaries, not at fixed timeout positions.
- [ ] Tick pitch is brighter/higher at high angular speed and lower/darker as the wheel decelerates.
- [ ] Fast rotation produces rapid ticks without a stuck or continuous tone.
- [ ] Slowdown produces progressively more separated ticks and the final crossed segment is audible before the wheel settles.
- [ ] Tick tracking follows computed rotor transform while preserving the 4,600 ms CSS transition.
- [ ] The selected winner exactly matches the existing random-selection result.
- [ ] The result fanfare starts after the selected result is committed.
- [ ] Reduced-motion skips the spin/ticks and plays only the result cue for the same selected winner.
- [ ] Repeated spins, edited options, result text, and local option persistence continue to work.
- [ ] Turning Sound off during a spin immediately silences active ticks while animation and selection continue.

## 4. Shared sound API

These functions are implemented in the shared engine. Only the three Spin Wheel cues are integrated in this pilot.

- [ ] playClick() is short, clear, and unobtrusive.
- [ ] playWheelTick(speedRatio) responds to speed at both ends of the 0–1 range and remains approximately 0.04 s.
- [ ] playCountdown(false) is a calm paired tick-tock.
- [ ] playCountdown(true) is higher/brighter and more urgent.
- [ ] playWin() is an original short rising game-show fanfare.
- [ ] playPunishment() is an original comic descending trombone-like glissando.
- [ ] Countdown and Punishment remain unconnected to other games until a separate approved integration phase.

## 5. Haptics, accessibility, and resilience

- [ ] On iPhone Safari and installed PWA, haptics reports unsupported when the Vibration API is unavailable.
- [ ] On supported desktop/mobile browsers, haptics toggles independently of Sound.
- [ ] Unsupported Web Audio, resume errors, or node-creation failures never block the game.
- [ ] Keyboard can operate the wheel; focus indicators and accessible labels remain visible.
- [ ] Screen reader announces Sound/Haptics controls and their current supported state.
- [ ] With prefers-reduced-motion: reduce, the selected winner is unchanged and only the result cue plays.
- [ ] Returning from an iOS app/tab interruption is tested; note browser-specific context recovery limitations.

## 6. Device-specific matrix

| Environment | Synthesized audio / controls | Haptics | Result |
| --- | --- | --- | --- |
| iPhone 17 Pro Max Safari | **PENDING** | Unsupported state expected if API absent | **PENDING** |
| iPhone 17 Pro Max Installed PWA | **PENDING** | Unsupported state expected if API absent | **PENDING** |
| Desktop browser | **PENDING** | Best effort only if exposed | **PENDING** |
| Supported Android Chromium (optional) | **PENDING** | Best effort | **PENDING** |

## 7. Owner verdict

- [ ] Owner UAT passed on iPhone 17 Pro Max Safari.
- [ ] Owner UAT passed on iPhone 17 Pro Max installed PWA.
- [ ] Owner UAT passed on Desktop.
- [ ] Actual-motion segment ticks and pitch progression are satisfactory.
- [ ] Any defects found have been fixed and retested.
- [ ] Owner approves this pilot for closure.

**Do not merge, tag, deploy, or close this work based only on automated tests.** A separate explicit owner authorization is required.
