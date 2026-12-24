# Phase 8 — Owner UAT Checklist: Synthesized Sound Engine, Spin Wheel & Finger Picker

**Status:** Phase 8 closure: **OWNER APPROVED — 2026-12-22**. Spin Wheel 12-turn adjustment: automated checks **PASS**, focused Owner UAT **PASS**, and Owner Approval **RECEIVED — 2026-12-22**. Finger Picker Selection Tension and silent Home-launch activation: automated Quality Gate **PASS — GitHub Actions run #63 on final pre-close commit `fea20b6daff75bff5c5385a8e7e499c4ab1c9bdb` (19 test files / 155 tests; TypeScript, Biome Lint, Biome Format, Production Build and PWA verification passed)**; audible Owner UAT **PASS — owner-reported 2026-12-22 on iPhone 17 Pro Max Safari, installed PWA, and Desktop**. King’s Cup Card Draw sound remains **FAILED / DEFERRED / OPEN** as an explicit carry-forward item; it is not passed or closed. Shared Sound Engine / Spin Wheel / haptics checklist rows without a separately reported verdict remain pending. Phase 8 closure is Owner-approved with these documented carry-forwards.

## 1. Test build

- Branch: feature/phase-8-finger-picker-sound
- Automated Quality Gate: **PASS — GitHub Actions run #63 on final pre-close commit `fea20b6daff75bff5c5385a8e7e499c4ab1c9bdb` (19 test files / 155 tests; TypeScript, Lint, Format, Build and PWA verification passed)**.
- Test the latest commit proposed for Owner UAT.
- Primary device: iPhone 17 Pro Max.
- Required surfaces: iPhone Safari, installed PWA, and Desktop browser.
- Record exact OS/browser version and test commit before reporting a verdict.
- Owner-reported focused UAT verdict for the 12-turn spin adjustment: **PASS (2026-12-22)**. Per-device OS/browser versions and individual matrix notes were not separately recorded in this status update.
- Optional Android Chromium test may be used for comparison.
- Finger Picker audible Owner UAT summary: **PASS — owner-reported 2026-12-22** on iPhone 17 Pro Max Safari, iPhone 17 Pro Max installed PWA, and Desktop. This is the Finger Picker audible-cue result; it does not convert the other shared Sound Engine / Spin Wheel / haptics checklist rows to PASS.

## 2. Audio source and activation

- [ ] Confirm there are no OGG/MP3/WAV audio files in the application build.
- [ ] Confirm no audio CDN, remote audio URL, HTMLAudioElement, or audio network request is used.
- [ ] The explicit Home click that launches Finger Picker silently creates/unlocks AudioContext before navigation; no audible cue plays on Home.
- [ ] Initial Home render and launch clicks for other games do not create AudioContext.
- [ ] The first accepted Finger Picker participant input retains a silent fallback unlock request.
- [ ] If the browser blocks or interrupts AudioContext, gameplay remains usable and a later user action can recover where the browser permits it.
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

## 5. Finger Picker — Selection Tension

- [ ] Finger Picker Home Hero and Game Grid launch clicks silently request AudioContext unlock before route navigation, without playing any sound on Home.
- [ ] First accepted touch / mouse / keyboard marker input retains the silent fallback unlock request without emitting a sound.
- [ ] No sound plays during the 1.5-second quiet period.
- [ ] Countdown start cue is audible once when the 3-second countdown begins.
- [ ] The 3, 2, and 1 cues each play once, in order, and rise in pitch / brightness toward 1.
- [ ] The initial countdown-start cue is distinct and perceptibly separate from the 3 cue.
- [ ] One Selection Lock cue plays only after the state machine commits a valid winner and displays the result.
- [ ] No Selection Lock cue plays when fewer than two contacts remain eligible at the deadline.
- [ ] Touch add / move / lift / cancel, mouse marker add / remove, and keyboard marker add / remove do not emit per-input sounds.
- [ ] A new contact during countdown does not restart the countdown or duplicate a digit cue.
- [ ] Muting during countdown/result immediately stops active sound; unmuting does not replay a past cue.
- [ ] Sound failures or interrupted AudioContext do not affect timing, eligibility, winner selection, task selection, or rendering.
- [ ] Replay begins a silent new round; no old cue is replayed.

## 6. Haptics, accessibility, and resilience

- [ ] On iPhone Safari and installed PWA, haptics reports unsupported when the Vibration API is unavailable.
- [ ] On supported desktop/mobile browsers, haptics toggles independently of Sound.
- [ ] Unsupported Web Audio, resume errors, or node-creation failures never block the game.
- [ ] Keyboard can operate the wheel; focus indicators and accessible labels remain visible.
- [ ] Screen reader announces Sound/Haptics controls and their current supported state.
- [ ] With prefers-reduced-motion: reduce, the selected winner is unchanged and only the result cue plays.
- [ ] Returning from an iOS app/tab interruption is tested; note browser-specific context recovery limitations.

## 7. Device-specific matrix

| Environment | Finger Picker audible UAT | Remaining shared Sound Engine / Spin Wheel / haptics matrix |
| --- | --- | --- |
| iPhone 17 Pro Max Safari | **PASS — Owner-reported 2026-12-22** | **Not individually confirmed; remains pending** |
| iPhone 17 Pro Max Installed PWA | **PASS — Owner-reported 2026-12-22** | **Not individually confirmed; remains pending** |
| Desktop browser | **PASS — Owner-reported 2026-12-22** | **Not individually confirmed; remains pending** |
| Supported Android Chromium (optional) | **Not tested / optional** | **Not tested / optional** |

## 8. Owner verdict

**Spin Wheel focused UAT verdict: PASS — owner-reported on 2026-12-22 for the 12-turn / 15-second deceleration / 1-second reveal adjustment.** Finger Picker audible Owner UAT: **PASS — owner-reported on 2026-12-22 across iPhone 17 Pro Max Safari, installed PWA, and Desktop**. The reported Finger Picker result covers its audible Selection Tension sequence after the silent Home activation; it does not certify unreported shared-engine / Spin Wheel / haptics checks. King’s Cup Card Draw sound remains **FAILED / DEFERRED / OPEN** and is accepted as a carry-forward item for separate remediation and retest.

- [ ] Owner UAT passed on iPhone 17 Pro Max Safari.
- [ ] Owner UAT passed on iPhone 17 Pro Max installed PWA.
- [ ] Owner UAT passed on Desktop.
- [ ] The 12 full turns, 15-second deceleration, increasingly spaced/lower-pitched ticks, one-second reveal hold, and delayed result fanfare are satisfactory.
- [ ] Any defects found have been fixed and retested.
- [x] Owner approves closure of this Spin Wheel timing adjustment — received 2026-12-22. This does not close Phase 8 as a whole.
- [x] Owner UAT passed for Finger Picker Selection Tension on iPhone 17 Pro Max Safari.
- [x] Owner UAT passed for Finger Picker Selection Tension on iPhone 17 Pro Max installed PWA.
- [x] Owner UAT passed for Finger Picker Selection Tension on Desktop.
- [x] Owner approves Phase 8 closure with the documented carry-forward items — received 2026-12-22.
- [ ] Owner separately approves proceeding to the next game's sound integration. Phase 8 closure approval does not grant this authorization.

King’s Cup Card Draw sound is not part of this test build; its failed UAT remains open for later remediation.

**Closure decision:** Owner explicitly approved Phase 8 closure on 2026-12-22 with the carry-forward items documented above. Pending checklist rows remain pending, and King’s Cup Card Draw sound remains FAILED / DEFERRED / OPEN. This approval does not authorize merge, tag, deployment, or a new game's sound integration.
