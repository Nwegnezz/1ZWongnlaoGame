# Phase 11.1 — Music Audio Technical Spike

**Status:** Owner authorized the Technical Spike on 2026-12-23. Full Music Player implementation is not authorized by this approval.

**Branch:** `feature/background-music-player`  
**Base:** Phase 10 closure commit `71a3dec7f952382da09024d5d87c0d74b64176cc`  
**Test route:** `/__spikes/music-audio`

## 1. Purpose

Prove the iOS PWA audio path before building the Music Library and Vinyl Player. Compare an HTML media element connected directly to browser output with a local audio file routed through Web Audio Gain and Analyser nodes.

This is a temporary, isolated harness. It is not a production Music Player and must not be exposed as a Home game card or treated as an approved product screen.

## 2. Approved test scope

- Direct HTML Media playback of a local audio file.
- Web Audio path: MediaElementAudioSourceNode → Music Gain → Analyser → AudioContext destination.
- Playback lifecycle while changing the 1Z client-side route, switching apps, and locking/unlocking the iPhone.
- Separate Music Gain and Game SFX master Gain.
- Circular Spectrum and Waveform rendering while the spike page is visible.
- Media Session metadata and Play/Pause/Seek action-handler availability.
- AudioContext state, MediaElement events, and document visibility diagnostics.

## 3. Explicit exclusions

- No Music Library, IndexedDB import, folder import, Playlist, Queue, Favorites, or persistent playback state.
- No MP4/video playback.
- No YouTube or Spotify integration.
- No changes to game-specific cue definitions, game mechanics, random logic, or Finger Picker task content.
- No permanent Home navigation entry or production Full/Hidden Player UI.
- No claim that state labels alone prove audible playback.

## 4. Architecture

- The spike provider is mounted above route-switched app content. Its media elements remain mounted while the user changes from the spike route to Home or a game route.
- Direct Media and Web Audio use separate HTMLAudioElement instances so the paths can be compared without reusing a MediaElementAudioSourceNode.
- The Web Audio graph is created only from the explicit Play action.
- Game SFX voices route through one master GainNode, default 100%. Existing cue synthesis, parameters, mute behavior, and game event mappings remain unchanged.
- SFX volume is a spike-only test control and is restored to 100% when the provider unmounts.
- Spectrum/Waveform rendering stops when the spike page unmounts or becomes hidden; it must not pause the audio element.

## 5. How to run

Open `/__spikes/music-audio` on the local PWA preview running over the LAN. Use the same local audio file for both playback modes.

For each mode:
1. Select the mode before loading the file.
2. Select a local MP3 or another browser-supported audio file.
3. Press Play and confirm audible playback.
4. Adjust Music Volume and Game SFX Volume independently; press “ทดสอบเสียง Game SFX” to verify the latter.
5. For Web Audio mode, confirm the analyser is connected and both Spectrum and Waveform respond.
6. Navigate to Home and Spin Wheel using the spike page buttons. Audio must continue and its current time must advance.
7. Reopen the spike page using the temporary “เปิดหน้า Audio Spike” control.
8. On iPhone, switch to another app and lock the screen. Listen for continued playback, then return and inspect MediaElement and AudioContext diagnostics.
9. Repeat on Safari tab and installed PWA; record results separately.

Do not infer audible continuation from `audio.paused`, `AudioContext.state`, or a “Playing” label alone. Record what was actually heard.

## 6. Required checks

Automated:
- TypeScript.
- Biome Lint.
- Biome Format.
- Unit Tests.
- Production Build and PWA output verification.

Physical:
- iPhone 17 Pro Max Safari tab.
- iPhone 17 Pro Max installed PWA.
- Desktop Chrome baseline.

For each physical test record OS/browser version, playback mode, action sequence, audible outcome, current time before/after, AudioContext state, and any recovery gesture required.

## 7. Decision rule

- If Direct Media survives background/lock but Web Audio does not, do not force the full Music Player through Web Audio. Return with the concrete trade-off: background-safe playback versus per-track Gain/Analyser.
- If Web Audio survives background/lock on the target iPhone, retain the routed path as a candidate, subject to repeatable UAT and separate Game SFX verification.
- If the SFX master Gain changes any existing cue character at 100%, or changes mute/recovery behavior, treat it as a regression and stop.
- No full Music Player implementation begins until Spike results and a revised architecture are presented to the Owner and separately approved.

## 8. Known limitations

- Direct Media volume is set through HTMLMediaElement.volume; iOS may not honor per-element programmatic volume.
- Web Audio background behavior is browser/OS dependent and must be tested on physical hardware.
- Spectrum/Waveform prove only that Analyser data can be rendered in the foreground; they do not prove analyser animation continues in the background.
- Media Session availability does not guarantee that every lock-screen action works on every browser/device.


## 9. Automated Quality Result — 2026-12-23

**Automated Quality Gate: PASS — GitHub Actions Run [#5](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51225698005).**

| Check | Result |
|---|---|
| TypeScript | PASS |
| Biome Lint | PASS |
| Biome Format | PASS |
| Unit Tests | PASS |
| Production Build | PASS |
| PWA output verification | PASS |

The workflow applied Biome formatting to the changed source files, re-ran the formatter check, then ran Unit Tests, Production Build, and PWA verification. It committed the exact formatted working tree as `b9856c3d5ae65a800900e02a3e6e7983fadc0431` with message `style(phase-11.1): apply verified Biome formatting`.

**Physical Owner UAT: PASS — owner-reported on 2026-12-23.** The Owner reported all eight instructed test steps passed, including Direct Media and Web Audio + Analyser playback, audible volume/seek checks, separate Game SFX volume, route persistence, Hidden Player continuity, app switching, screen lock, return/resume, and supported Lock Screen controls. The exact iOS/Safari versions and per-installation result split were not separately recorded in the Owner's report. This UAT pass does not by itself authorize Phase 11.2 or full Music Player implementation.


## 10. Physical Owner UAT Result — 2026-12-23

**Owner-reported verdict: PASS.**

The Owner explicitly reported that all eight instructed test steps passed. Both Direct Media and Web Audio + Analyser were tested with the same MP3 file. The reported pass covers:
- audible Play/Pause, Seek, and Music Volume checks;
- independent Music and Game SFX volume adjustment;
- continued playback and advancing position across Home and Spin Wheel routes;
- Hidden Player continuity and reopening;
- app switching and screen locking in both playback modes;
- audible playback and time progression after returning to 1Z, plus AudioContext inspection;
- Lock Screen controls where supported.

This is recorded as an Owner-reported UAT result, not as an independently captured telemetry session. Exact OS/browser versions and separate Safari-tab versus installed-PWA result rows were not supplied with the verdict.

### Technical decision after Spike

For Local Audio and eligible Direct Media sources, use **Web Audio + Gain + Analyser as the primary candidate path** for the product Music Engine in the tested target environment. It demonstrated the needed combination of audible background playback, separate Music/Game SFX gain control, and foreground Analyser signal in the Owner's tests.

Keep Direct Media as a compatibility/fallback path where Web Audio is unavailable or fails on a browser/device. The fallback may not provide the same per-track volume or Visualizer capabilities.

This decision is scoped to the tested device/browser environment and is not a universal guarantee for every iOS or browser version. Full implementation still requires its own Owner-approved specification, quality gates, Design Audit, and UAT.


## 11. Phase 11.2 Approval — 2026-12-23

The Owner explicitly approved proceeding to **Phase 11.2 — Music Library & Storage** on 2026-12-23. This approval covers the local Library/IndexedDB/import/metadata/playlist/favorites scope in `MUSIC-LIBRARY-TECHNICAL-SPECIFICATION.md` only. It does not approve Phase 11.3 playback engine, full Vinyl Player, external provider integrations, merge, deployment, or Phase 11 closure.
