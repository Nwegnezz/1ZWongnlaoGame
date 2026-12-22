# Phase 8 — Game Feel & Sensory Feedback

**Status:** Owner-approved revised scope. Build the complete shared synthesized Sound Engine and integrate synthesized gameplay cues into Spin Wheel only. King's Cup has one separately approved, owner-supplied local recording for Card Draw only; it is not part of the shared engine. Countdown and Punishment APIs remain unconnected to other games until separately approved.

## 1. Product direction

Pause adding new games and improve the five existing games with game-specific sound, visual feedback, and best-effort haptics.

**Owner-approved principle:** Shared Engine, Unique Game Identity. The audio engine and preference storage are shared, but each game receives individually designed sounds, timing, haptic patterns, and visual treatment. Do not apply one generic sound profile to every game.

## 2. Pilot scope

- Replace all CC0 / third-party Spin Wheel audio files with original runtime synthesis.
- Build a shared Web Audio engine using one lazily-created AudioContext and synthesized OscillatorNode, BiquadFilterNode, and GainNode voices.
- Provide five approved sound functions: playClick(), playWheelTick(speedRatio), playCountdown(isUrgent), playWin(), and playPunishment().
- Provide init() / unlockAudio() for explicit user-gesture activation on mobile Safari/Chrome, plus an internal isMuted flag synchronized with the existing sound preference.
- Integrate synthesized gameplay cues only into Spin Wheel in this pilot: a click acknowledgement when a normal spin starts, segment ticks derived from observed wheel rotation, and a win fanfare after the selected winner is committed.
- King’s Cup exception: use the single Owner-supplied `1z-card-draw-prototype.wav` source, encoded as the local same-origin `public/audio/kings-cup/card-slide.mp3`. Play it only when a face-down card is activated to draw; do not add a shared-engine cue, a new control, or sound when collecting a revealed card.
- Keep sound and haptics controls in the Spin Wheel top bar in both setup and play views.
- Do not connect Countdown or Punishment to Finger Picker, Croc Dentist, Drinking Dice, or King's Cup until a later separately scoped integration.

## 3. Synthesized sound behavior

### 3.1 Audio engine and browser activation

- The shared synthesized engine and Spin Wheel must not use audio files, media elements, remote audio services, CDNs, external audio URLs, or third-party audio libraries. The sole, separately approved exception is the one same-origin King’s Cup Card Draw recording described in the pilot scope; it is not part of the shared engine.
- Create AudioContext lazily; do not instantiate it on Home or during initial page load.
- Call unlockAudio() directly from an explicit user action before scheduling the first cue. Resume the context when its state is not running, including an iOS Safari interrupted state where the browser permits recovery.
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

These five functions form the shared engine API. This pilot only wires Click, Wheel Tick, and Win to Spin Wheel.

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
- Muting affects synthesized cues and the approved King’s Cup recording; it does not disable haptics. Turning sound back on does not resume or replay a previous cue.
- If local storage is unavailable or malformed, use safe defaults and preserve the current game session.

## 7. PWA and external dependencies

- Delete the previous `public/audio/spin-wheel` OGG files and remove their asset provenance document.
- Remove OGG from the Workbox precache glob and remove the previous Spin Wheel file-presence assertions from CI.
- Spin Wheel audio remains runtime-synthesized and contributes no audio asset bytes to `dist`.
- The one Owner-supplied King's Cup Card Draw MP3 is included in `dist` and explicitly precached by Workbox for same-origin/offline playback. No remote audio request is permitted.
- CI must assert that no old Spin Wheel audio directory or OGG precache path is emitted and that the approved King's Cup asset is present and precached.

## 8. Non-regression constraints

- Do not change Spin Wheel random selection, selected winner, stored entries, entry validation, or the target-alignment formula; only the default full-turn count increases to 12.
- Preserve the setup flow, wheel artwork, result presentation, and reduced-motion accessibility. The approved motion is 12 full turns over a 15,000 ms ease-out spin, followed by a 1,000 ms result-reveal hold; the defensive spin-end fallback is 15,250 ms.
- Do not change gameplay logic, layout geometry, or artwork of the other games. The only King's Cup change in this phase is its separately approved Card Draw sound exception.
- Do not connect Countdown or Punishment to other games in this pilot.
- Do not play sound on Home or before an explicit user action.
- Sound is never a source of truth for game state.
- Preserve existing haptics behavior, focus visibility, keyboard operation, and PWA offline operation.

## 9. Quality and acceptance

- The normal wheel animation completes 12 full turns within 15,000 ms and progressively decelerates to a full stop using the approved ease-out curve.
- Segment ticks follow measured rotor movement and become more widely spaced and lower in pitch as the wheel slows; the speed ratio is normalized against a 500 degrees/second reference.
- The selected result remains hidden for 1,000 ms after the wheel stops; the center communicates the reveal hold and cannot be activated during it.
- Reduced-motion skips wheel rotation and ticks but retains the same 1,000 ms reveal hold.

Run required checks in project order:
1. TypeScript.
2. Biome Lint.
3. Biome Format.
4. Unit Tests.
5. Production Build and PWA output verification.
6. Design Audit.
7. Owner UAT on iPhone 17 Pro Max Safari / installed PWA and Desktop.

King’s Cup exception acceptance: the approved local cue plays on face-down card activation only; face-up collection remains silent; mute stops playback immediately and unmute does not replay; the MP3 is available offline after PWA precache; unsupported or failed playback produces at most one diagnostic warning per failure type and never blocks the draw.

E2E remains optional and non-gating. Physical-device sound quality, touch activation, interruption recovery, and animation-synchronized ticks must be verified by Owner UAT. Do not merge, tag, deploy, or close this work without separate Owner approval.
