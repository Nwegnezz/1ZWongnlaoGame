# Phase 8 — Game Feel & Sensory Feedback

**Status:** Owner-approved implementation scope for the Shared Feedback Engine and Spin Wheel Pilot. This is a pilot delivery, not approval to roll the engine out to all games.

## 1. Product direction

Pause adding new games and improve the five existing games with game-specific sound, visual feedback, and best-effort haptics.

**Owner-approved principle:** Shared Engine, Unique Game Identity. The technical engine and preference storage may be shared, but every game must have individually designed sound cues, timing, haptic patterns, and visual treatment. Reusing one generic sound/effect profile across all games is not acceptable.

## 2. Pilot scope

- Add a shared feedback provider, sound engine, haptics capability check, and locally persisted preferences.
- Add sound and haptics controls with 44 × 44 CSS px hit targets to the Spin Wheel top bar in both setup and play views.
- Implement the Spin Wheel sound identity for start, decelerating segment ticks, and stop/result.
- Implement best-effort haptics for spin start, selected deceleration ticks, and stop.
- Keep the pilot's controls accessible and show haptics as unsupported when the current browser does not expose the Vibration API.
- Keep the engine extensible for future game-specific profiles; do not add sound cues for the other games in this pilot.

## 3. Sound behavior

- Use the Web Audio API to synthesize original local cues for this initial pilot; no remote audio service, third-party audio library, or external asset request is introduced.
- The first Spin Wheel start cue is initiated from the user's explicit spin activation. Call `AudioContext.resume()` synchronously during that gesture, await its completion, and confirm the context is `running` before scheduling any tones.
- Emit short ticks during the spin with progressively longer intervals to convey deceleration. Ticks stop immediately when the rotor completes or the spin is cancelled/unmounted.
- Emit the stop cue only when the selected result is committed. Reduced-motion mode skips the spin sequence and emits only the result cue.
- If Web Audio is unavailable, resume is denied, or tone scheduling fails, game selection and animation continue unchanged. A suspended or interrupted context is retried on the next explicit player action.

## 4. Haptics compatibility

- Haptics are best-effort through navigator.vibrate only when supported by the current browser.
- iPhone Safari and installed PWA must not be promised Web-App-triggered vibration; use sound and visual feedback as the primary response.
- Desktop primarily uses sound and visual feedback. Haptics remain optional on supporting hardware/browser combinations.
- Native iOS application work is explicitly out of scope.
- Haptics failure must never block selection, animation, or result rendering.

## 5. Preferences

- Store soundEnabled and hapticsEnabled under 1z.feedback.preferences.v1 in local storage.
- The same shared preferences are also accessible from the Owner-approved Home Settings panel; both entry points use the same provider and storage key.
- Default both preferences to enabled. A player can independently disable sound and haptics.
- If local storage is unavailable or malformed, use safe defaults and preserve the current game session.
- Haptics controls are disabled and labelled as unsupported when navigator.vibrate is absent.

## 6. Non-regression constraints

- Do not change Spin Wheel random selection, the selected winner, stored entries, entry validation, target rotation, or existing 4,600 ms rotor transition.
- Do not modify the gameplay logic, layout geometry, or artwork of the other four games.
- Do not make sound or visual feedback a source of truth for game state.
- Do not add background music or audio autoplay on Home.
- Preserve reduced-motion behavior, focus visibility, keyboard operation, and PWA offline operation.
- Keep all current game's existing behavior unchanged outside the approved Spin Wheel pilot.

## 7. Quality and acceptance

Run required checks in the project order:
1. TypeScript.
2. Biome lint and format.
3. Unit tests.
4. Production build and PWA output verification.
5. Design Audit.
6. Owner UAT on iPhone 17 Pro Max Safari / installed PWA and Desktop.

E2E remains optional and non-gating. Physical-device behavior must be verified by Owner UAT. Do not merge, tag, deploy, or close this work without separate Owner approval.


## 8. Pilot implementation notes

- Sound is generated locally with the Web Audio API; no external audio files, audio library, remote service, or network fetch is required.
- Spin Wheel start uses a layered mid/low mechanical sweep; segment ticks use a short, bright triangle tone; stop uses a descending mechanical tone with a softer upper accent. Cue gain is tuned to remain clearly audible on built-in phone and desktop speakers without making the wheel unnecessarily loud. These cues form the Spin Wheel identity and must not become the generic profile for the other games.
- AudioContext is created lazily from the explicit spin action. If suspended or interrupted, `resume()` is invoked synchronously during that action and tones are scheduled only after the resume promise resolves and the context reports `running`.
- Tick intervals progressively widen and the final tick is scheduled shortly before the existing 4,600 ms rotor transition completes. The result cue and final haptic are emitted when the rotor transition commits the selected winner; the existing 4,950 ms timer remains a defensive fallback.
- The settings use the local storage key `1z.feedback.preferences.v1`. Audio and Haptics can be disabled independently.
- The top-bar controls use semantic buttons inside a fieldset, visible keyboard focus, screen-reader names, and 44 × 44 CSS px hit targets. When Vibration API is unavailable, the haptics control is disabled, labelled as unsupported, and does not expose an enabled pressed state.
- Audio-engine exceptions are caught and return a failure result. They must not interrupt wheel selection, timers, animation, or result rendering.
- The source-level implementation and automated checks do not replace Owner UAT on the actual target devices.
