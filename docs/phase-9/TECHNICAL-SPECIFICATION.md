# Phase 9 — Drinking Dice Sound: Dice Rattle

**Status:** **CLOSED — 2026-12-22.** Normal Drinking Dice roll and matching animation are **5,000 ms**; Reduced Motion remains **180 ms**. Automated Quality Gate: **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585) on source revision `3c6d08eb41e1d8629aea0d1fd09af974e3aa837d` (19 test files / 161 tests)**; latest documentation revision passed all checks in Run [#120](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51016352725). Source-level Design Hard Gate: **PASS**. Physical Owner UAT: **PASS — owner-reported across iPhone 17 Pro Max Safari, installed PWA, and Desktop Chrome**. The Owner separately approved Phase 9 closure on 2026-12-22. Croc Dentist sound work remains unauthorized without separate approval.

**Base:** Phase 8 approved closure commit `7ba8a29918fb9cc31eda04c413309ce854997237`.
**Scope:** Add original synthesized audio feedback to the existing `/games/drinking-dice` roll lifecycle: Dice Rattle, Dice Settle, and a special Triple Accent.

## 1. Approved sound direction

- **Dice Rattle:** dry, rounded, slightly varied clacks that read as three physical dice contacting one another and the tray. Use low-passed contact transients with a short falling body resonance; do not use sharp high-pass grit, sizzling noise, or a continuous electronic buzz. Impacts spread out and lose energy as the dice slow.
- **Dice Settle:** one compact, lower, dull tray impact with a light top-end click. It plays when the existing state machine finishes the roll and commits the displayed result.
- **Triple Accent:** an original three-note rising percussive/tonal signature. It plays only after the result is committed and classified as `triple`. It is not the generic shared `playWin()` fanfare.

The same Rattle / Settle / Triple sequence applies whether a roll starts from the dice-tray tap or an accepted phone shake. No new control, visible UI, settings screen, or separate roll button is introduced.

## 2. Event timing and interaction

- The existing dice tray remains the single direct tap/click/keyboard roll action.
- Both tray activation and `DeviceMotionEvent` continue to call the existing `triggerRoll` state transition.
- On a tray action, request `unlockAudio()` synchronously from the same gesture before scheduling the first Rattle.
- On the explicit **เปิดโหมดเขย่า** gesture, request a silent AudioContext unlock before asking for motion permission. This is required because the later `devicemotion` event is not itself a trusted user gesture. Enabling shake mode must not emit an audible cue.
- Normal Rattle timing spans the full **5,000 ms** roll. The 26 irregular impacts progressively space out and taper; the last impact completes before the final settle.
- The normal roll lock, CSS cube rotation, and shrinking bounce sequence share one **5,000 ms** duration. Each die may begin with a small stagger, but all dice finish together when the result commits.
- With `prefers-reduced-motion: reduce`, retain the compact **180 ms** roll/settle path and use a four-impact Rattle burst that finishes within that duration.
- Play Settle only inside the existing result-commit timer callback, at the same time the rolling state ends and the result is shown.
- Play Triple Accent after Settle only when the committed result's category is `triple`.
- Dice results are still calculated at roll start and only revealed at the 5,000 ms commit point; sound remains enhancement-only and never affects random dice values or classification.

## 3. Audio implementation

- Use the existing shared Web Audio AudioContext and the existing preference-aware `FeedbackProvider`.
- Generate one short white-noise AudioBuffer in memory per AudioContext and reuse it for the impacts. Use a private deterministic noise sequence, never Math.random(), so generating audio cannot consume or change the dice game's random values. Shape each burst through BiquadFilterNode and GainNode envelopes. Use short oscillator notes for the original Triple Accent.
- Track AudioBufferSourceNode voices and OscillatorNode voices through the same active-voice lifecycle so mute stops both kinds of scheduled sound immediately and disconnects completed voices.
- Keep the existing shared cues and preference storage/API behavior unchanged. Drinking Dice receives three dedicated functions:
  - `playDrinkingDiceRattle(reducedMotion)`
  - `playDrinkingDiceSettle()`
  - `playDrinkingDiceTriple()`
- No OGG/MP3/WAV assets, HTMLAudioElement, external URL, CDN, or third-party audio library.
- Unsupported Web Audio, AudioContext resume failure/interruption, or node creation failure must fail silently. Gameplay and shake/tap controls remain usable.
- When sound is disabled, do not generate or schedule cues. Muting during playback uses the existing immediate active-voice stop behavior. Unmuting never replays an old cue.

## 4. Non-regression boundaries

- The newly approved change is limited to normal roll duration (5,000 ms), matching dice rotation/bounce animation, and Drinking Dice sound synthesis. Do not change dice count, random generation, roll classification, rules, result copy, layout, Home artwork, or tap/shake behavior.
- Do not add a separate roll button or audio setting. Respect the shared `soundEnabled` preference.
- Do not alter Spin Wheel or Finger Picker sound behavior or their existing cue timings.
- Do not modify Croc Dentist, King's Cup, any other game, or owner-controlled `tasks.ts` files.
- Phase 9 closure was separately approved by the Owner on 2026-12-22. Do not merge, tag, deploy, or start another game's sound integration without separate explicit approval.

## 5. Design references and principles

- `docs/design/DESIGN-SYSTEM.md`: tactile, dark-first 1Z language; existing Ink / Ink Soft / Paper / Mustard / Brick / Olive palette. No additional visual palette is needed because this is audio-only.
- `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`: bespoke, purposeful feedback; avoid generic stock sounds, excessive decoration, and unnecessary UI.
- `docs/design/MASTER-DESIGN-RULES.md`: Feedback and system status, Fitts's Law, cognitive load, one-hand mobile use, interruptible motion, and respect for reduced motion.
- Preserve the existing bespoke CSS 3D dice and the one-tray interaction. A five-second decelerating tumble plus matching tactile audio should communicate one physical roll without adding a step or distracting from the shared-phone group interaction.

## 6. Required delivery gates

Run in the repository's required order:
1. TypeScript.
2. Biome Lint.
3. Biome Format.
4. Unit Tests.
5. Production Build and PWA output verification.
6. Design Audit of every changed screen/component and the shared audio-engine change.
7. Owner UAT on iPhone 17 Pro Max Safari, installed PWA, and Desktop — **PASS, Owner-reported 2026-12-22**. Physical-device shake activation was included in the Owner's passing UAT.

E2E is informational / non-gating. All required gates and Owner UAT passed, and the Owner separately approved closure. **Phase 9 is CLOSED as of 2026-12-22.** Merge, tag, deployment, and another game's sound integration remain outside this closure.
