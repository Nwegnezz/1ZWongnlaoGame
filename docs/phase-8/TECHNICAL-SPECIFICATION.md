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

- Use pre-recorded CC0 sound-effect files bundled locally in the repository under `public/audio/spin-wheel/`; do not synthesize tones or use a remote audio service, CDN, external runtime URL, third-party audio library, or network request during gameplay.
- Keep the Spin Wheel sound identity to three cues: a looped mechanical rolling sound while the wheel spins, short segment ticks, and a one-shot result jingle.
- Preload the local audio files when the Spin Wheel screen mounts. Preloading must not play sound; Home must not preload or play game audio.
- Call `HTMLAudioElement.play()` synchronously from the explicit spin action for the start cue so the browser can associate playback with the player's gesture. Do not await unrelated work before calling `play()`.
- Continue using the existing progressive tick schedule. Each tick is a short one-shot sound; ticks stop immediately when the rotor completes, the spin is cancelled, Sound is disabled, or the screen unmounts.
- Stop the rolling loop and any active ticks before playing the result jingle. Play the result cue only when the selected result is committed. Reduced-motion mode skips the rolling/tick sequence and plays only the result cue.
- If HTML Audio is unavailable, an asset fails to load, or playback is rejected, return a failure result silently. Game selection, animation, and result rendering must continue unchanged.
- The Sound control must stop currently playing Spin Wheel audio immediately when turned off. Turning Sound back on affects subsequent player-initiated spins only; it must not resume an earlier cue.
- Keep all cue files local and add `.ogg` to the Workbox precache glob so an installed PWA can play the same sounds offline after the assets have been cached.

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

- The Spin Wheel pilot uses three local CC0 OGG assets: `rolling.ogg` for the mechanical spin loop, `tick.ogg` for segment ticks, and `result.ogg` for the result cue. Exact source URLs, license evidence, upstream file hashes, and the known provenance limitation are recorded in [SOUND-ASSET-PROVENANCE.md](./SOUND-ASSET-PROVENANCE.md).
- The original OGG files are copied byte-for-byte into `public/audio/spin-wheel/`; there is no audio re-encoding, synth tone generation, remote audio service, runtime CDN request, or third-party audio dependency.
- `HTMLAudioElement` instances are preloaded when the Spin Wheel page mounts. The Home screen never creates, preloads, or plays these assets.
- The rolling asset loops only during an active spin. A four-element tick pool avoids resetting the same media element for every closely spaced segment tick. The result jingle is a one-shot cue and starts after the selected winner is committed.
- The existing tick interval sequence, 4,600 ms rotor transition, and 4,950 ms defensive fallback remain unchanged. Audio is never a source of truth for the winner or animation state.
- Sound disable stops the active rolling loop and tick pool immediately. Screen unmount also stops all active sounds and resets playback positions.
- The `1z.feedback.preferences.v1` key and independent Sound/Haptics preferences remain unchanged. Sound and Haptics stay independently controllable from Home Settings and the Spin Wheel top bar.
- Audio element creation, loading, and playback failures are caught and return a failure result. They must never interrupt selection, timers, animation, or result rendering.
- Vite Workbox precaches `.ogg` assets. Verify all three sound files appear in the generated service-worker precache manifest and are playable after the PWA is offline.
- These source-level checks do not replace Owner UAT of audible quality, volume, timing, and playback on the target devices.

