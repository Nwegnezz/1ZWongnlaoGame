# Phase 8 — Owner UAT Checklist: Synthesized Sound Engine, Spin Wheel & King’s Cup Card Draw Exception

**Status:** Baseline sound-engine Quality Gate: **PASS — run #34**. Spin Wheel 12-turn timing adjustment: Automated Checks **PASS — run #50954269772**; focused Owner UAT and Owner Approval **RECEIVED — 2026-12-22**. King’s Cup Card Draw prototype: Automated Quality Gate **PASS — GitHub Actions run #47 (`50981494899`) on commit `76d1410f618beb215d75565d68acfff612aff592` (20 test files / 158 tests, production build, 18 PWA precache entries / 559.23 KiB)**. King’s Cup Owner UAT: **PENDING**. Phase 8 as a whole remains open.

## 1. Test build

- Branch: feature/phase-8-cc0-sound-effects
- Test the latest commit proposed for Owner UAT.
- Primary device: iPhone 17 Pro Max.
- Required surfaces: iPhone Safari, installed PWA, and Desktop browser.
- Record exact OS/browser version and test commit before reporting a verdict.
- Owner-reported focused UAT verdict for the 12-turn spin adjustment: **PASS (2026-12-22)**. Per-device OS/browser versions and individual matrix notes were not separately recorded in this status update.
- Optional Android Chromium test may be used for comparison.

## 2. Audio source and activation

- [ ] Confirm Spin Wheel and the shared synthesized engine use no bundled audio files, HTMLAudioElement, remote audio URL, CDN, or audio network service.
- [ ] Confirm the sole media exception is the Owner-approved King's Cup Card Draw file at `public/audio/kings-cup/card-slide.mp3`, with no additional game audio assets.
- [ ] Confirm the King’s Cup MP3 is included in the production output and Workbox precache, and that playback makes no remote request.
- [ ] Confirm the asset is derived from the Owner-supplied `1z-card-draw-prototype.wav` rather than the previous Freesound recording.
- [ ] First sound is unlocked only after an explicit player tap/action.
- [ ] If the browser blocks or interrupts AudioContext, gameplay remains usable and a later user action can recover where the browser permits it.
- [ ] No audio plays on Home or before the player initiates an action.
- [ ] Sound preference persists after navigation and reload.
- [ ] Muting stops active synthesized voices immediately.
- [ ] Turning sound back on does not replay the previous cue.
- [ ] King’s Cup: the cue plays on face-down card tap / upward swipe / keyboard activation only.
- [ ] King’s Cup: collecting a revealed face-up card does not play the cue.
- [ ] King’s Cup: muting stops active playback immediately; unmuting does not replay the previous draw cue.
- [ ] King’s Cup: asset loading/playback failure does not block the draw and produces at most one warning per failure type.
- [ ] King’s Cup: after the app shell and audio asset are precached, card draw remains available offline.
- [ ] Haptics remain independently controllable.

## 3. Spin Wheel behavior

- [ ] Existing setup flow and options continue to work.
- [ ] Sound/Haptics controls remain visible in setup and play top bars.
- [ ] Starting a normal spin gives one short Click acknowledgement.
- [ ] Wheel Tick is audible when the pointer passes real segment boundaries, not at fixed timeout positions.
- [ ] Tick pitch is brighter/higher at high angular speed and lower/darker as the wheel decelerates.
- [ ] Fast rotation produces rapid ticks without a stuck or continuous tone.
- [ ] Slowdown produces progressively more separated ticks and the final crossed segment is audible before the wheel settles.
- [ ] Wheel completes 12 full turns over 15,000 ms and visibly decelerates continuously from fast to a full stop.
- [ ] Tick tracking follows the computed rotor transform for the full 15,000 ms transition; tick cadence spreads out and pitch lowers as the wheel slows.
- [ ] The selected winner exactly matches the existing random-selection result.
- [ ] The wheel stops, keeps the result hidden for 1,000 ms, and communicates “กำลังเฉลย” during this hold.
- [ ] Spin and edit controls remain disabled throughout the 1,000 ms reveal hold.
- [ ] The result fanfare starts only after the selected result is committed and revealed.
- [ ] Reduced-motion skips wheel rotation/ticks but keeps the 1,000 ms reveal hold and then plays the result cue for the same selected winner.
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

| Environment | Synthesized audio / controls | King’s Cup Card Draw cue | Haptics | Result |
| --- | --- | --- | --- | --- |
| iPhone 17 Pro Max Safari | **PENDING** | **PENDING** | Unsupported state expected if API absent | **PENDING** |
| iPhone 17 Pro Max Installed PWA | **PENDING** | **PENDING** | Unsupported state expected if API absent | **PENDING** |
| Desktop browser | **PENDING** | **PENDING** | Best effort only if exposed | **PENDING** |
| Supported Android Chromium (optional) | **PENDING** | **PENDING** | Best effort | **PENDING** |

## 7. Owner verdict

**Spin Wheel 12-turn timing adjustment: PASS — owner-reported on 2026-12-22.** Detailed per-device evidence remains unrecorded here; do not infer OS/browser versions from this overall verdict.

**King’s Cup Card Draw prototype: PENDING — automated checks passed, but the new recording still requires Owner UAT on iPhone 17 Pro Max Safari, installed PWA, and Desktop. Do not infer a King’s Cup UAT pass from the previous Spin Wheel verdict.**

- [ ] Owner UAT passed on iPhone 17 Pro Max Safari.
- [ ] Owner UAT passed on iPhone 17 Pro Max installed PWA.
- [ ] Owner UAT passed on Desktop.
- [ ] The 12 full turns, 15-second deceleration, increasingly spaced/lower-pitched ticks, one-second reveal hold, and delayed result fanfare are satisfactory.
- [ ] Any defects found have been fixed and retested.
- [x] Owner approves closure of this Spin Wheel timing adjustment — received 2026-12-22. This does not close Phase 8 as a whole.

**Do not merge, tag, deploy, or close this work based only on automated tests.** A separate explicit owner authorization is required.
