# Phase 11.3 — Production Local Music Player Technical Specification

**Status:** Technical Specification, Design Proposal and UAT Checklist approved by Owner on 2026-12-23. Source implementation is present on the feature branch. Automated Quality Gate PASS — Run #88 on HEAD 775bb5c54978e7429d6e76d66bc143bd20ff1699. Physical Owner UAT has not been performed.  
**Branch:** `feature/background-music-player`  
**Player route:** `/music/player`  
**Library route:** `/music/library`  
**Scope:** Local Audio playback from the existing 1Z Music Library only.

## 1. Objective

Deliver the first production 1Z Music Player on the existing local Music Library. Playback must survive normal client-side route changes and support best-effort background/lock-screen playback on browsers and devices that permit it. Provide Full Player and Hidden Player modes, queue/playlist controls, Visualizer effects and configurable coexistence with Game SFX.

This phase does not turn 1Z into a native application, streaming service, cloud library or public multi-user product.

## 2. Owner-approved scope

The Owner confirmed all six product decisions on 2026-12-23 and approved the detailed implementation approach:

1. Local Audio imported into the existing Music Library is the only playable source in this phase.
2. The complete playback control set is required: Play/Pause, Previous/Next, Seek, Shuffle, Repeat, Queue, Favorite, Playlist and Volume.
3. Full Player and Hidden Player are required. Hidden Player removes all Player UI and Visualizer while playback continues.
4. Circular Spectrum, Waveform, Particle Effects and Ambient Lighting are included, with individual settings and Reduced Motion behavior.
5. Mix, Ducking and Pause modes are included for Music and Game SFX coexistence.
6. Current track, position, Queue, Volume, playback options and related Player settings are persisted.

## 3. Explicit exclusions

- MP4/video playback UI or video audio playback.
- YouTube, Spotify, external media URLs, web streams or provider account integrations.
- Cloud upload, cloud backup, multi-device sync, accounts or server-side media storage.
- Native iOS/Android application work or guarantees beyond browser/PWA behavior.
- Social sharing, subscriptions, advertisements or AI recommendations.
- Changes to game mechanics, random selection, cue sound design, cue timing, haptics or Owner-controlled task content.
- King's Cup Card Draw sound integration. Its existing FAILED / DEFERRED / OPEN status remains unchanged and requires a separately authorized remediation.
- Merge, release tag, deployment or production rollout.

## 4. Existing repository constraints and integration boundaries

### 4.1 Current Music Library

The existing Library stores media Blobs, read-only metadata, artwork, Favorites and Playlists in IndexedDB database `1z.music.library.v1`. The Phase 11.2 acceptance and Owner UAT have passed, and Phase 11.2 is closed.

Music playback must read the stored Blob from IndexedDB. It must not re-import, re-encode, rewrite metadata, mutate the device source file, or put personal media into the Workbox precache.

### 4.2 Existing Game SFX Engine

`src/feedback/feedbackEngine.ts` currently owns a lazily-created Game SFX AudioContext, synthesized cue voices, the Game SFX master GainNode, mute behavior and active-voice cleanup.

Keep that engine as the source of truth for existing game cues. Add only the smallest event/activity notification surface needed for Music Mix/Duck/Pause. Do not replace its AudioContext, route existing voices through Music Gain, alter cue parameters, change SFX mute semantics, or make any game depend on Music Engine availability.

The Music Engine owns a separate AudioContext and Music Gain path. Both contexts may output to the device destination independently. Game SFX Volume remains an independent master setting.

### 4.3 App lifetime

The production Music provider must be mounted above route-switched content so its media elements and playback state are not destroyed when users navigate between Home, games, Library and Player routes.

The provider must not create/resume its Music AudioContext or emit audio during Home initialization. Web Audio activation must be initiated by the user's explicit Play action. The Player page may unmount while the provider and audio elements remain mounted.

The temporary `MusicAudioSpikeProvider` and Spike UI are experimental scaffolding, not the production architecture. Replace or remove Spike-only controls and test UI as part of the approved implementation, but preserve the Phase 11.1 documents and test evidence. Do not expose the Spike as a permanent product feature.

## 5. Routes and entry points

- Add dedicated `/music/player` route.
- Keep `/music/library` and its existing behavior.
- Add a clear “เปิด Music Player” entry from the Music Library.
- Add a Music Player entry within the existing Home Settings dialog. Do not add a permanent Home game card or a floating Mini Player.
- Full Player is visible only on the dedicated Player route.
- The Player has a path back to the Library and a Hide action.
- Hide switches to Hidden Player mode, navigates to Home, and leaves audio playback active. Hidden mode has no floating controls, Mini Player, artwork, waveform, spectrum, particles or ambient light.
- To reopen a Hidden Player, the user enters Music Player from Home Settings or Music Library. Opening the Player route restores Full Player presentation without restarting the track.
- If the library is empty, the Player shows a focused empty state and an action to open Music Library.

## 6. Playback engine architecture

### 6.1 Primary and fallback paths

Primary candidate path, following the successful Phase 11.1 Owner test:

`HTMLAudioElement → MediaElementAudioSourceNode → Music Gain → Analyser → Output`

Use separate Music controls and nodes:
- Music Gain: user-controlled Music Volume.
- Analyser: input for the Visualizer.
- Duck Gain: temporary attenuation applied only while an eligible Game SFX activity is active.

Recommended node order:

`Media Source → Music Gain → Analyser → Duck Gain → AudioContext.destination`

This lets the Visualizer read the music signal before temporary Duck attenuation. The Music Gain and Duck Gain must not modify the Game SFX AudioContext.

Use a dedicated Music AudioContext, created lazily from a user-initiated Play action. Reuse the same MediaElementAudioSourceNode for the lifetime of its associated media element; never call `createMediaElementSource()` repeatedly for that same element.

Keep a distinct Direct Media fallback element/path, as proven in the Spike, so the fallback remains available if Web Audio is not supported or its graph cannot be initialized. Only one path may play at a time. Switching paths must preserve the selected track and best-effort current time, and must pause the other element to prevent doubled audio.

If the primary graph is unavailable:
- Attempt Direct Media playback.
- Clearly indicate the active playback path and unavailable capabilities.
- Do not claim the Visualizer or independent software Music Volume/Ducking is available where the active path cannot provide it.
- Pause mode may still use media pause/play when supported.
- Do not silently report success if playback fails.

If Web Audio becomes interrupted while the page is backgrounded, attempt recovery on a supported visibility return or an explicit user gesture. If recovery fails, use the Direct Media fallback when possible and report the degraded capability. Never promise continued playback on every iOS version or after force quit, app closure, browser termination, device shutdown or OS resource reclamation.

### 6.2 Blob URL lifecycle

- Load the selected `MusicTrackRecord.blob` from IndexedDB.
- Create an object URL only for the active media element.
- Revoke old object URLs after the old element has been paused and detached from the source.
- Revoke all remaining URLs when the provider is permanently unmounted.
- Track changes must not recreate the Web Audio graph or attach a second MediaElementAudioSourceNode to an already-connected element.
- Handle a deleted/missing Library record without leaving a broken or stale object URL.

### 6.3 Playback lifecycle and error handling

- All playback start/resume operations originate from an explicit user gesture or a permitted Media Session action.
- Autoplay on app launch is forbidden. State restoration always returns to Paused.
- A browser interruption must not corrupt Queue or saved position.
- Handle media `error`, `stalled`, `waiting`, `ended`, rejected `play()`, failed AudioContext resume and unsupported codecs.
- Audio failures must not block route navigation, Library access or game play.
- Only one current track is audible at a time.
- Stop playback and revoke resources cleanly when the active Library track is deleted.

## 7. Queue and transport behavior

### 7.1 Queue model

The Queue is an ordered list of unique Library track IDs plus a current track ID/index. Do not duplicate media Blobs in Queue storage.

Queue can be initialized from:
- All Tracks / the currently selected Library collection.
- Favorites.
- A selected Playlist, preserving that Playlist's order.

Provide:
- Play selected track / Play All from the active collection.
- Add to Queue (append).
- Play Next (insert immediately after the current track).
- Remove a queued track.
- Reorder queued tracks.
- Clear Queue.
- Display current track and upcoming tracks.
- Handle empty Queue and unavailable/deleted track IDs defensively.

When a Library track is deleted, remove it from the persisted Queue and all relevant Playlist references. If it is currently playing, stop it safely, clear its current-track state, and select the next valid queued track only according to an explicit user action or the defined safe continuation behavior; never attempt to keep playing a deleted Blob.

### 7.2 Transport

- Play/Pause: start or pause the current track.
- Seek: update current time within valid media duration.
- Next: move to the next Queue item according to Shuffle/Repeat settings.
- Previous: if the current track has played for more than 3 seconds, restart it at 0; otherwise go to the previous Queue item. If no previous item exists, restart current track.
- Track end: advance automatically when another eligible Queue item exists.

### 7.3 Shuffle

- Shuffle changes the play order without deleting or duplicating Queue entries.
- Keep the current track fixed when toggling Shuffle; generate a shuffled upcoming order.
- Avoid immediate repeat when there are at least two eligible tracks.
- Persist the shuffled order or enough deterministic order state to restore it after app restart.
- Turning Shuffle off returns to the Queue's user-visible/manual order for future navigation; do not lose the user's manual Queue ordering.

### 7.4 Repeat

Repeat modes:
- Off: stop at the end of the Queue.
- All: wrap to the start of the current Queue order.
- One: replay the current track.
- Clearly display the active mode and expose accessible labels for the cycle control.

## 8. Playlist and Favorites integration

- Use the existing Library Playlist records and Favorites field; do not create a duplicate Playlist/Favorite database.
- Starting playback from a Playlist initializes Queue in that Playlist's saved order and stores the originating Playlist ID where relevant.
- Starting from Favorites initializes Queue from current Favorite tracks.
- Player Favorite control updates the existing `isFavorite` value and Library view.
- Queue order and Playlist order are independent after Queue initialization. Reordering Queue does not silently rewrite the source Playlist.
- Playlist edits or track deletion must be reflected safely when the related Queue is restored.
- Do not add metadata editing.

## 9. Music and Game SFX controls

### 9.1 Independent volume

- Music Volume controls only Music Gain on the Web Audio path.
- Game SFX Volume controls only the existing Game SFX master GainNode through the existing SFX engine API.
- Both values are independent, clamped to 0–100%, visibly represented and persisted.
- Existing Game SFX enabled/muted preference remains independent. Setting SFX Volume to zero must not silently overwrite the user's mute preference.
- Do not change the sonic character or timing of any existing cue at the default 100% level.

### 9.2 Mix / Duck / Pause modes

Provide three mutually exclusive modes:

**Mix**
- Music and Game SFX play together at their respective master volumes.
- No automatic Music Gain attenuation or transport pause occurs.

**Duck**
- During explicitly classified, important Gameplay SFX activity groups, temporarily reduce Music Gain to a configurable fraction of the user's current Music Volume.
- Proposed default duck multiplier: 0.35 (35% of the user's current Music Gain).
- Proposed attack: 120 ms; proposed release: 350 ms.
- The music returns to the user's unchanged Music Volume after the activity group ends.
- UI clicks and short Spin Wheel ticks do not trigger Duck; avoid repetitive volume pumping.
- If Direct Media fallback cannot reliably control per-track volume on a target browser, indicate Duck is unavailable and use the documented fallback behavior instead of claiming it works.

**Pause**
- Pause Music only during explicitly classified, important Gameplay SFX activity groups. Do not pause for routine UI clicks or short Spin Wheel ticks.
- Resume only when the SFX activity group ends and only if Music was playing before the automatic pause.
- A manual user Pause always cancels pending auto-resume. Auto-resume must never override a later user pause or a changed track/Queue.
- If the user explicitly presses Play while Pause-mode SFX is active, treat the latest explicit user command as authoritative; do not silently fight the user with repeated pause/resume toggles.

### 9.3 Gameplay activity classification

Use a small additive activity-notification API from the existing Game SFX Engine. Activity begin/end must be tied to the actual lifetime of all scheduled voices in one cue group, not guessed with unrelated fixed timers. Overlapping important cue groups must be reference-counted or independently identified so Music resumes/unducks only after all relevant groups end.

Initial event mapping:

| Game / cue | Duck/Pause activity | Excluded activity |
|---|---|---|
| Spin Wheel | Committed result / `playWin()` | UI click and measured wheel segment ticks |
| Finger Picker | Countdown-start / 3–2–1 countdown group; committed selection-lock cue | Contact movement and routine UI input |
| Drinking Dice | Dice roll/rattle group; settle/result cue; triple-result cue | Routine UI navigation |
| Croc Dentist | Jaw Snap cue | Safe-tooth contact and routine UI navigation |
| King's Cup | No new activity integration in this phase | Existing Card Draw sound remains FAILED / DEFERRED / OPEN |

Keep activity notification separate from cue synthesis. Preserve exact existing cue frequencies, waveforms, filter parameters, gain envelopes, start delays, durations, random selection and game state behavior. Do not route Game SFX through the Music Analyser.

### 9.4 Fallback behavior

- Mix is the safe default and works with both paths as far as browser playback permits.
- Duck requires controllable Music Gain; mark unavailable on a Direct Media platform where per-element volume is not honored.
- Pause can use media pause/play where supported.
- If the activity-notification system or a cue's lifecycle is unavailable, do not break the game cue; fall back to Mix behavior and record the degraded capability for diagnostics.

## 10. Visualizer and Player settings

Included effects:
- Circular Spectrum.
- Waveform.
- Particle Effects.
- Ambient Lighting.
- Continuous Vinyl rotation while audio is playing.

Each Visualizer effect has an independent on/off setting. Particle and Ambient effects also expose restrained intensity settings. Do not introduce unrelated neon colors or generic visualizer templates.

Performance/lifecycle:
- Drive visual effects from the Music Analyser where possible.
- Render only while the Full Player is visible and the document is foregrounded.
- Stop animation-frame work when the Player route unmounts, Hidden mode is selected, or the document is hidden.
- Stopping Visualizer rendering must never pause Music playback.
- Do not render hidden/offscreen canvas work.
- Use a bounded animation workload and avoid allocating large arrays or objects on every frame.
- On Reduced Motion, stop Vinyl rotation, particles, ambient animation and animated spectrum/waveform movement; retain controls and a static/low-motion presentation.
- The Vinyl rotates continuously only while Music is playing. On Pause it stops with a short controlled transition; it must not continue as decoration.
- Ambient lighting uses restrained existing 1Z tokens and must not introduce a new global accent token.

Settings are persisted locally:
- Circular Spectrum enabled.
- Waveform enabled.
- Particles enabled/intensity.
- Ambient Lighting enabled/intensity.
- Reduced Motion follows system preference by default; any in-app override must remain accessible and must not ignore a system Reduce Motion request without an explicit Owner decision.

## 11. Full Player and Hidden Player UX

### Full Player

Dedicated page at `/music/player`, designed mobile-first for one-hand use:
- Vinyl and Album Art as the central hero object.
- Readable title, artist and album from read-only Library metadata.
- Seek and current/total duration.
- Play/Pause, Previous/Next.
- Shuffle and Repeat.
- Queue access and current source Playlist context.
- Favorite.
- Music and Game SFX Volume plus Mix/Duck/Pause selection.
- Visualizer Settings for the four effects and intensity.
- Clear error/degraded-path messaging.
- A route to open Music Library.

### Hidden Player

- Hide all Player visual elements and controls, including Visualizer and Mini Player.
- Keep active audio element, Queue, timing and AudioContext alive above route-switched content.
- Navigate to Home after Hide.
- Reopen Full Player only through Home Settings or Music Library.
- Do not overlay game screens or add floating controls.
- Hidden is a presentation mode, not a stop/pause command.

## 12. Persistence and IndexedDB migration

### 12.1 Database

Upgrade `1z.music.library.v1` from IndexedDB version 1 to version 2 by adding a `playerState` object store. Do not delete, rename or rewrite the existing `tracks` or `playlists` stores.

Use one stable key for the single Owner/device Player state record. Suggested persisted fields:
- currentTrackId
- positionSeconds
- queueTrackIds
- currentQueueIndex
- shuffleEnabled and shuffledOrder
- repeatMode (`off | all | one`)
- currentPlaylistId / queue source context when applicable
- musicVolume
- gameSfxVolume
- mixMode (`mix | duck | pause`)
- duckMultiplier
- visualizer enabled flags and intensity values
- any explicit Player preferences approved in this specification

Do not store duplicate media Blobs or object URLs in Player State. Object URLs are runtime-only.

### 12.2 Save and restore

- Restore Player state at startup without creating/resuming AudioContext and without autoplay.
- Restored playback state is always Paused.
- Restore current track metadata and artwork from Library records.
- Restore Queue order, Shuffle/Repeat, volumes, Mix mode and Visualizer settings.
- If a persisted track/Queue/Playlist reference no longer exists, sanitize state and continue with valid Library records; never crash the Player.
- Persist position approximately every 5 seconds while playing, and immediately on Pause, Seek, track change, Queue changes and normal page lifecycle callbacks where available.
- Save setting changes with a debounce to avoid excessive IndexedDB writes.
- On browser termination or force quit, the most recent checkpoint is best-effort; do not promise the exact final playback position.
- Clearing site/PWA data or browser storage eviction can remove local tracks and Player state. No cloud backup exists.
- If IndexedDB upgrade is blocked by another open tab, explain that the user must close older 1Z tabs and retry. Do not delete the previous database.

## 13. Media Session and platform capabilities

When available, integrate `navigator.mediaSession`:
- Track title, artist, album and embedded artwork.
- Playback state and position state where supported.
- Play, Pause, Previous Track, Next Track and Seek To handlers where supported.
- Clear or update metadata and handlers when no current track or on provider cleanup.

Treat each property/action handler as optional and feature-detect it. Unsupported actions must not break playback. Lock Screen / Control Center controls are best-effort and must be tested separately on Safari tab, Installed PWA and Desktop where applicable. Media Session support is not a guarantee of universal background playback.

Reference limitations:
- MDN marks Media Session / action handlers as Limited availability and documents that browser/OS controls depend on user-agent support.
- iOS background playback remains subject to Safari, installed web app, operating-system lifecycle, audio interruption and user gesture policies.
- No promise after force quit, explicit close, browser termination, or OS reclamation.

## 14. Quality and acceptance requirements

### Automated Quality Gate

Run in this exact project order:
1. TypeScript.
2. Biome Lint.
3. Biome Format.
4. Unit Tests.
5. Production Build.
6. PWA artifact verification.

E2E is informational / non-gating.

### Unit and integration test coverage

- IndexedDB v1 → v2 migration preserves all existing Track and Playlist data.
- State serialization/deserialization and invalid-reference sanitization.
- Queue append, Play Next, remove, reorder and clear.
- Playlist/Favorite queue initialization.
- Previous >3s restart rule.
- Shuffle stability, no immediate repeat and restoration.
- Repeat Off/All/One behavior.
- Track-ended advancement.
- Blob URL creation/revocation and Library deletion.
- Web Audio graph created only after explicit Play, attached once to its media element and reused across track changes.
- Direct Media fallback uses a separate element; only one active media source.
- Pause/Duck activity grouping handles overlapping events and does not include excluded click/tick events.
- Manual Pause cancels automatic resume.
- Mix/Duck/Pause do not change Game SFX gain or cue parameters except the independent SFX master volume setting.
- Visualizer work stops in Hidden mode and background visibility without stopping audio.
- Reduced Motion disables animated visual effects.
- Media Session registration is guarded for unsupported methods/actions.
- No autoplay on app startup.

### Non-regression test requirements

- Existing Game SFX cue definitions/timings and sound preference behavior remain unchanged at default settings.
- Home has no new Music game card and no floating Mini Player.
- All five game routes and Home navigation remain unchanged.
- Music Library import, metadata, playlist and offline behavior remains intact.
- No modification to `src/games/finger-picker/tasks.ts` or Owner-controlled task content.
- King's Cup Card Draw sound remains FAILED / DEFERRED / OPEN; no status change.
- PWA offline shell and stored Library playback remain available after first successful app load, subject to browser storage policy.

### Design Audit and Owner UAT

- Apply Design System, Anti-AI Guidelines and Master Design Rules as hard gates to every changed screen/component.
- Source-level Design Audit is required before Owner UAT.
- Physical Owner UAT is required on iPhone 17 Pro Max Safari, iPhone 17 Pro Max Installed PWA and Desktop Chrome, with outcomes recorded separately.
- Physical test must verify audible playback rather than UI labels or AudioContext state alone.
- Phase closure requires a separate explicit Owner Approval after all required gates and UAT pass.

## 15. Design references and platform references

Repository authorities:
- `docs/design/DESIGN-SYSTEM.md`
- `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`
- `docs/design/MASTER-DESIGN-RULES.md`
- `docs/quality/DIAGNOSTICS-AND-UAT.md`
- `docs/phase-8/TECHNICAL-SPECIFICATION.md` — Shared Engine, Unique Game Identity and non-regression constraints
- `docs/phase-11/TECHNICAL-SPIKE.md` — tested Web Audio / Direct Media decision
- `docs/phase-11/MUSIC-LIBRARY-TECHNICAL-SPECIFICATION.md` — current Library contract

External API references:
- Web Audio Media Element source: https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/createMediaElementSource
- Media Session: https://developer.mozilla.org/en-US/docs/Web/API/MediaSession
- Media Session action handlers: https://developer.mozilla.org/en-US/docs/Web/API/MediaSession/setActionHandler
- IndexedDB upgrades and transactions: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- Reduced Motion: https://www.w3.org/WAI/WCAG22/Techniques/css/C39

## Automated Quality Result — 2026-12-23

**GitHub Actions Run #98: PASS — tested source HEAD 0a2e88375b22b47ed8217831fd130dff26c99e92.**  
Run: https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51246581228

| Check | Result |
|---|---|
| TypeScript | PASS |
| Biome Lint | PASS |
| Biome Format | PASS |
| Unit Tests | PASS — 26 test files / 193 tests |
| Production Build | PASS |
| PWA artifact verification | PASS — manifest, service worker and Apple touch icon present; 41 precache entries |

Run #98 includes integration coverage for Queue playback order, Play Next with Shuffle, current-track deletion, switching tracks and Blob URL cleanup on queue clear/provider unmount. The successful workflow created formatting-only commit 86471683f2e3d54b9b2bb233fc1c019644f43374. Latest branch HEAD is therefore 86471683f2e3d54b9b2bb233fc1c019644f43374; no functional changes were made by that formatting-only commit.

Physical Owner UAT remains pending and is not inferred from CI.

## 16. Approval and delivery boundary

**Owner-approved product direction:** 2026-12-23.  
**Technical Specification:** APPROVED by Owner — 2026-12-23.  
**Design Proposal:** APPROVED by Owner — 2026-12-23.  
**Implementation authorization:** GRANTED by Owner — 2026-12-23.  
**Source implementation:** Integrated on `feature/background-music-player`; Source-level Design Audit PASS; physical visual review and Owner UAT remain required.  
**Merge / Deployment / Release:** Not authorized.


## 10.1 Display-only embedded artwork crop

- Some audio files may store a square Artwork canvas whose visible image occupies only a horizontal 16:9 band, with transparent rows above and below.
- The Player derives a display-only crop from the alpha-visible pixel bounds before rendering the image into the circular Vinyl face. The visible crop then uses the existing `object-fit: cover` rule.
- Pixel analysis is bounded to a maximum 512 px analysis dimension to avoid allocating a full-resolution analysis buffer for large embedded artwork. Crop coordinates are mapped back to the original image dimensions before creating the display asset.
- The crop is held in a temporary object URL for the Player presentation only. The original embedded Artwork Blob, MusicTrackRecord, IndexedDB data, metadata and source audio file remain unchanged.
- When the artwork is already opaque/full-frame, fully transparent, or browser canvas processing is unavailable, retain the original artwork display as a safe fallback. Do not block playback if display cropping fails.
- Revoke temporary object URLs when the track artwork changes or the Player presentation unmounts.
