# Phase 8 — Game Feel & Sensory Feedback

**Status:** Phase 8 closure: **OWNER APPROVED — 2026-12-22**. Delivered scope: the Spin Wheel pilot and Finger Picker — Selection Tension with silent Home-launch AudioContext activation. Finger Picker automated Quality Gate: **PASS — GitHub Actions run #63 on final pre-close commit `fea20b6daff75bff5c5385a8e7e499c4ab1c9bdb` (19 test files / 155 tests; TypeScript, Biome Lint, Biome Format, Production Build and PWA verification passed)**. Finger Picker audible Owner UAT: **PASS — owner-reported 2026-12-22 on iPhone 17 Pro Max Safari, iPhone 17 Pro Max installed PWA, and Desktop**. Explicit carry-forward: King’s Cup Card Draw sound remains **FAILED / DEFERRED / OPEN** and requires separate remediation and retest; it is not marked passed. Other shared Sound Engine / Spin Wheel / haptics UAT checklist rows without a separately reported result remain pending and are not reclassified as passed. Drinking Dice and Croc Dentist remain unapproved and untouched.

## 1. Product direction

Pause adding new games and improve the five existing games with game-specific sound, visual feedback, and best-effort haptics.

**Owner-approved principle:** Shared Engine, Unique Game Identity. The audio engine and preference storage are shared, but each game receives individually designed sounds, timing, haptic patterns, and visual treatment. Do not apply one generic sound profile to every game.

## 2. Pilot scope

- Replace all CC0 / third-party Spin Wheel audio files with original runtime synthesis.
- Build a shared Web Audio engine using one lazily-created AudioContext and synthesized OscillatorNode, BiquadFilterNode, and GainNode voices.
- Provide five baseline shared sound functions: playClick(), playWheelTick(speedRatio), playCountdown(isUrgent), playWin(), and playPunishment().
- Add three dedicated Finger Picker sound functions for Selection Tension; these do not replace or alter the baseline APIs.
- Provide init() / unlockAudio() for explicit user-gesture activation on mobile Safari/Chrome, plus an internal isMuted flag synchronized with the existing sound preference.
- Integrate Spin Wheel with a click acknowledgement when a normal spin starts, segment ticks derived from observed wheel rotation, and a win fanfare after the selected winner is committed.
- Current game-specific integration: Finger Picker — Selection Tension. Play a separate countdown-start cue, the 3–2–1 cues, and one selection-lock cue only after the existing state machine commits a valid winner. Do not play sound for each contact, movement, or lift.
- Keep sound and haptics controls in the Spin Wheel top bar in both setup and play views.
- Do not connect the general playCountdown() or playPunishment() APIs to other games. Finger Picker uses its own dedicated Selection Tension functions. Drinking Dice and Croc Dentist remain unapproved and untouched.

## 3. Synthesized sound behavior

### 3.1 Audio engine and browser activation

- No audio files, media elements, remote audio services, CDNs, external audio URLs, or third-party audio libraries are permitted.
- Create AudioContext lazily; do not instantiate it during initial Home render or while Home is idle. The explicit Finger Picker launch click is the only permitted Home-time creation/unlock path.
- Call unlockAudio() directly inside an explicit user gesture before scheduling the first cue. Resume the context when its state is not running, including an iOS Safari interrupted state where the browser permits recovery.
- Finger Picker exception: the explicit Home click that launches Finger Picker must silently create and unlock the shared AudioContext before the route changes. This activation schedules no oscillator, creates no audible cue, and does not play sound on Home. Do not create AudioContext during initial Home render or when launching any other game. Retain the first accepted Finger Picker participant input as a fallback unlock request.
- Use OscillatorNode → BiquadFilterNode → GainNode → AudioContext.destination for each voice. Shape frequency, filter, gain envelope, waveform, duration, and note timing to create original effects.
- Use one context for the app session and disconnect completed voices. Synthesis failure, unsupported Web Audio, a closed/interrupted context, or a rejected resume must fail silently and never block gameplay.
- Keep a private isMuted flag synchronized with soundEnabled. Muting must stop active voices immediately; unmuting must not replay old sounds. The first subsequent user-initiated action may unlock/resume and play new cues.
- Browser and hardware output buffers impose minimum playback latency. Do not describe this implementation as literal zero-latency; minimize avoidable scheduling and asset-loading delays.

### 3.2 Approved cue API

| Function | Sound identity | Required behavior |
| --- | --- | --- |
| playClick() | Clear, light UI tap | Short bright chirp; no long tail. |
| playWheelTick(speedRatio) | Mechanical segment-pin tick | About 0.04 s. Clamp speedRatio to 0–1 and vary pitch/filter with actual wheel speed: faster is brighter/higher; slower is lower/darker. |
| playCountdown(isUrgent) | Tick-tock countdown | Paired short cue. Urgent mode is higher, brighter, and more insistent. |
| playWin() | Game-show fanfare | Original short rising multi-note phrase; do not copy a known tune. |
| playPunishment() | Comic trombone-like loss | Original descending brass-like glissando using a sawtooth source and low-pass shaping; do not imitate an identifiable recording. |
| playFingerPickerCountdownStart() | Rising tension marker | A separate low, rising two-pulse cue at the start of the 3-second countdown. |
| playFingerPickerCountdownTick(count) | Escalating 3–2–1 | One short cue per displayed integer; pitch and brightness rise as the count approaches 1. |
| playFingerPickerSelectionLock() | Winner lock | A short, distinct two-layer lock cue, emitted only after a valid winner is committed. |

The five baseline functions form the shared engine API. Spin Wheel uses Click, Wheel Tick, and Win. Finger Picker uses only its three dedicated Selection Tension functions above; it does not reuse the generic Spin Wheel Countdown or Win cues.

## 4. Spin Wheel event integration

- Preserve the existing selected winner, random-selection function, and result presentation. The rotor completes 12 full turns before final segment alignment, using a 15,000 ms ease-out transition (`cubic-bezier(.2, .7, .55, 1)`): it starts fast, then progressively decelerates throughout the full spin.
- Keep the selected result hidden for 1,000 ms after the rotor transition ends, then commit and reveal the winner. During this anticipation hold, show “กำลังเฉลย” in the center and keep both spin and edit actions disabled. Total normal interaction time is approximately 16 seconds.
- Use a defensive spin-end fallback at 15,250 ms; it starts the same 1,000 ms reveal hold rather than revealing the winner immediately.
- Remove the old fixed 14-entry timeout tick schedule. It is not a source of truth for physical animation and can drift from actual segment crossings.
- Observe the rotor's computed CSS transform on requestAnimationFrame while spinning. Convert matrix rotation to a wrapped angle, unwrap frame deltas into a clockwise cumulative angle, and compare it with segment boundaries at 360 / entryCount degrees.
- Call playWheelTick(speedRatio) when an observed boundary is crossed. Derive speedRatio from measured angular degrees per second, normalized to 0–1; do not derive it from the old timer list.
- If a sampled frame observes multiple crossed boundaries, account for every crossed segment. If the browser throttles animation frames while backgrounded, UAT must verify behavior on return; do not claim frame sampling can recover crossings that the browser never exposed.
- Keep haptics independent and best-effort. Retain the start pulse and provide restrained selected deceleration pulses from observed motion.
- Stop active tick voices before playWin(). The winner remains selected by the existing random-selection function, never by audio or animation.
- With prefers-reduced-motion, skip wheel rotation and tick tracking, preserve the same 1,000 ms anticipation hold, then present the same selected winner with the short win cue only.
- Stop scheduled audio and animation-frame work on mute, completion, cancellation, or unmount.

## 5. Haptics compatibility

- Haptics remain best-effort through navigator.vibrate only when supported.
- iPhone Safari and installed PWA must not be promised web-triggered vibration; sound and visual feedback remain primary.
- Desktop primarily uses sound and visual feedback. Haptics remain optional on supporting hardware/browser combinations.
- Haptics failure must never block selection, animation, or result rendering.

## 6. Preferences

- Keep soundEnabled and hapticsEnabled under the existing 1z.feedback.preferences.v1 localStorage key.
- Keep Sound and Haptics independently controllable through the existing settings surfaces.
- Default both preferences to enabled.
- Muting affects synthesized sound only; it must not disable haptics. Turning sound back on does not resume a previous voice.
- If local storage is unavailable or malformed, use safe defaults and preserve the current game session.

## 7. PWA and external dependencies

- Delete the previous public/audio/spin-wheel OGG files and remove the asset provenance document.
- Remove OGG from the Workbox precache glob and remove the previous file-presence/precache assertions from CI.
- No audio bytes are bundled in dist. Web Audio synthesis works offline once the app shell itself is available.
- CI must assert that no old Spin Wheel audio directory or OGG precache path is emitted.

## 8. Non-regression constraints

- Do not change Spin Wheel random selection, selected winner, stored entries, entry validation, or the target-alignment formula; only the default full-turn count increases to 12.
- Preserve the setup flow, wheel artwork, result presentation, and reduced-motion accessibility. The approved motion is 12 full turns over a 15,000 ms ease-out spin, followed by a 1,000 ms result-reveal hold; the defensive spin-end fallback is 15,250 ms.
- Do not change Finger Picker gameplay logic, selection eligibility, state timing, task content, layout geometry, or artwork as part of its sound integration. Do not change the gameplay, layout, or artwork of any other game.
- Do not connect the generic Countdown or Punishment cues to other games. Only the dedicated Finger Picker Selection Tension functions are in scope for Finger Picker.
- King’s Cup Card Draw sound remains FAILED / DEFERRED / OPEN after Owner UAT; do not treat the failed attempt as passed or closed. Return to it in a separately authorized follow-up and retest it on Owner devices.
- Do not emit audible cues on Home. The only permitted Home audio operation is the silent AudioContext create/unlock synchronously invoked by the explicit click that launches Finger Picker; do not create the context during Home initialization or when launching another game.
- Sound is never a source of truth for game state.
- Preserve existing haptics behavior, focus visibility, keyboard operation, and PWA offline operation.

## 9. Quality and acceptance

- The normal wheel animation completes 12 full turns within 15,000 ms and progressively decelerates to a full stop using the approved ease-out curve.
- Segment ticks follow measured rotor movement and become more widely spaced and lower in pitch as the wheel slows; the speed ratio is normalized against a 500 degrees/second reference.
- The selected result remains hidden for 1,000 ms after the wheel stops; the center communicates the reveal hold and cannot be activated during it.
- Reduced-motion skips wheel rotation and ticks but retains the same 1,000 ms reveal hold.

### 9.1 Finger Picker — Selection Tension

- The explicit Finger Picker Home launch click silently creates and unlocks AudioContext before route navigation; it does not schedule a tone or emit audible feedback on Home. Initial Home render and other game launches do not create AudioContext.
- The accepted first participant input retains a silent fallback AudioContext unlock request; no sound is emitted on contact registration.
- When the 1.5-second quiet period expires and the state enters countdown, play one distinct countdown-start cue followed by the 3, 2, and 1 cues, once each and in order.
- Play one Selection Lock cue only when the state machine commits a valid winner and enters result with a non-null winner ID.
- Do not play sound for contact add/remove/move, pointer release/cancel, mouse or keyboard marker edits, or a countdown that ends without a valid winner.
- Additional contacts during countdown do not restart or duplicate the current countdown cue.
- Muting stops the current cue; unmuting does not replay it. Missing or interrupted Web Audio remains enhancement-only.
- The existing quiet-period duration, countdown duration, contact eligibility, random selection, task selection, UI, and Owner-controlled task source remain unchanged.

Run required checks in project order:
1. TypeScript.
2. Biome Lint.
3. Biome Format.
4. Unit Tests.
5. Production Build and PWA output verification.
6. Design Audit.
7. Owner UAT on iPhone 17 Pro Max Safari / installed PWA and Desktop.

E2E remains optional and non-gating. Physical-device sound quality, touch activation, interruption recovery, and animation-synchronized ticks must be verified by Owner UAT. Owner Approval to close Phase 8 was received on 2026-12-22 with the explicit carry-forward items documented in this specification and the UAT / Design Audit records. This closure does not reclassify unresolved checks as passed and does not authorize merge, tag, deployment, or sound integration for another game.
