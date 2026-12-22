# Phase 9 — Drinking Dice Sound: Dice Rattle

**Status:** Owner-approved scope — 2026-12-22. Implementation is committed on `feature/phase-9-drinking-dice-sound`. Automated Quality Gate: **PASS — GitHub Actions run #89 on tested branch HEAD `8ac4c05719e9538be957f74a278d03fdb515a30f` (19 test files / 161 tests; TypeScript, Biome Lint, Biome Format, Unit Tests, Production Build and PWA verification passed)**. Source-level Design Hard Gate: **PASS**. Physical Owner UAT: **PENDING** on iPhone 17 Pro Max Safari, installed PWA, and Desktop. This phase covers Drinking Dice only. Do not begin Croc Dentist sound work until Drinking Dice has completed Owner UAT and the Owner separately approves proceeding.

**Base:** Phase 8 approved closure commit `7ba8a29918fb9cc31eda04c413309ce854997237`.
**Scope:** Add original synthesized audio feedback to the existing `/games/drinking-dice` roll lifecycle: Dice Rattle, Dice Settle, and a special Triple Accent.

## 1. Approved sound direction

- **Dice Rattle:** a sequence of short, irregular, slightly varied impacts that evoke three dice colliding and tumbling inside the existing tray. Impact density and energy taper toward the existing roll completion.
- **Dice Settle:** one compact, lower, dull tray impact with a light top-end click. It plays when the existing state machine finishes the roll and commits the displayed result.
- **Triple Accent:** an original three-note rising percussive/tonal signature. It plays only after the result is committed and classified as `triple`. It is not the generic shared `playWin()` fanfare.

The same Rattle / Settle / Triple sequence applies whether a roll starts from the dice-tray tap or an accepted phone shake. No new control, visible UI, settings screen, or separate roll button is introduced.

## 2. Event timing and interaction

- The existing dice tray remains the single direct tap/click/keyboard roll action.
- Both tray activation and `DeviceMotionEvent` continue to call the existing `triggerRoll` state transition.
- On a tray action, request `unlockAudio()` synchronously from the same gesture before scheduling the first Rattle.
- On the explicit **เปิดโหมดเขย่า** gesture, request a silent AudioContext unlock before asking for motion permission. This is required because the later `devicemotion` event is not itself a trusted user gesture. Enabling shake mode must not emit an audible cue.
- Normal Rattle timing is aligned to the existing 1,650 ms roll lock/animation. The last scheduled impact finishes before the result settles.
- With `prefers-reduced-motion: reduce`, use a compact Rattle burst that finishes within the existing 180 ms reduced-motion settle duration.
- Play Settle only inside the existing result-commit timer callback, at the same time the rolling state ends and the result is shown.
- Play Triple Accent after Settle only when the committed result's category is `triple`.
- Sound is never a source of truth and must not affect random dice values, classification, result timing, roll locking, or rendering.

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

- Do not change dice count, random generation, roll classification, rules, result copy, roll timing, animation, layout, Home artwork, or tap/shake behavior.
- Do not add a separate roll button or audio setting. Respect the shared `soundEnabled` preference.
- Do not alter Spin Wheel or Finger Picker sound behavior or their existing cue timings.
- Do not modify Croc Dentist, King's Cup, any other game, or owner-controlled `tasks.ts` files.
- Do not merge, tag, deploy, close Phase 9, or start another game's sound integration without separate Owner approval.

## 5. Design references and principles

- `docs/design/DESIGN-SYSTEM.md`: tactile, dark-first 1Z language; existing Ink / Ink Soft / Paper / Mustard / Brick / Olive palette. No additional visual palette is needed because this is audio-only.
- `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`: bespoke, purposeful feedback; avoid generic stock sounds, excessive decoration, and unnecessary UI.
- `docs/design/MASTER-DESIGN-RULES.md`: Feedback and system status, Fitts's Law, cognitive load, one-hand mobile use, interruptible motion, and respect for reduced motion.
- Preserve the existing bespoke CSS 3D dice and the one-tray interaction. Sound adds tactile confirmation but does not create another step or distract from the shared-phone group interaction.

## 6. Required delivery gates

Run in the repository's required order:
1. TypeScript.
2. Biome Lint.
3. Biome Format.
4. Unit Tests.
5. Production Build and PWA output verification.
6. Design Audit of every changed screen/component and the shared audio-engine change.
7. Owner UAT on iPhone 17 Pro Max Safari, installed PWA, and Desktop. Physical-device shake activation must be tested on the iPhone; Desktop cannot substitute for motion UAT.

E2E is informational / non-gating. Phase 9 is not complete until all required gates and Owner UAT pass and the Owner separately approves closure.
