# Phase 11.3 — Production Music Player Design Audit

**Status:** Source-level Design Audit PASS for the latest Player changes on `feature/background-music-player`. Physical visual review remains OPEN for Owner UAT.  
**Branch:** feature/background-music-player  
**Date:** 2026-12-23  
**Design authorities:** DESIGN-SYSTEM.md, ANTI-AI-DESIGN-GUIDELINES.md, MASTER-DESIGN-RULES.md

## 1. Audit scope

Reviewed the actual Phase 11.3 source on this branch:

- src/music/player/MusicPlayerPage.tsx
- src/music/player/MusicPlayerPage.css
- src/music/player/MusicPlayerProvider.tsx
- src/music/player/MusicPlayerProvider.test.tsx
- src/components/Icon.tsx
- src/music/player/musicPlayerModel.ts
- src/music/library/MusicLibraryPage.tsx
- src/music/library/MusicLibraryPage.css
- src/components/HomeSettingsDialog.tsx and .css
- src/App.tsx, src/route.ts
- src/feedback/feedbackEngine.ts
- src/games/finger-picker/FingerPickerPage.tsx

This is a source-level audit. It is not evidence that the screens have been physically inspected at every target viewport.

## 2. Source-level Design Hard Gate

| Requirement | Result | Source evidence / rationale |
|---|---|---|
| 1Z visual identity | PASS | Player uses existing Ink, Ink Soft, Paper, Mustard and Brick CSS tokens; no new global accent token is introduced. |
| Typography | PASS | Headings and text inherit the existing 1Z display/body font variables. |
| Physical Vinyl / Album Art | PASS — source review | The Library artwork now covers the complete circular Vinyl disc with `object-fit: cover`; grooves and spindle are layered above it, the 1Z fallback remains local, and the full disc rotates with playback. Physical crop and screenshot compositing remain pending device review. |
| No stock artwork | PASS | Artwork comes only from the local track's embedded Library cover; missing art uses a 1Z label fallback. |
| No generic AI treatment | PASS | No purple/blue gradient, glass panel, stock art, neon or generic music dashboard template is introduced. Ambient light is restrained and uses 1Z colors. |
| Player hierarchy | PASS | Vinyl/artwork is the hero; metadata and seek follow; primary transport is visually stronger than secondary Queue and settings actions. |
| Icon-only Player controls | PASS — source review | Player navigation, transport, Favorite, Queue, Settings, Queue actions and Mix/Duck/Pause use the shared inline SVG Icon family with accessible names/titles; song rows retain readable track names. |
| Touch targets | PASS — source review | Player primary controls, icon actions, Queue actions, settings choices and Home/Library entry buttons use at least 44 CSS px in their actionable dimension. |
| Focus and names | PASS | Player buttons and inputs have visible focus styles; icon-only navigation and track actions have accessible labels. |
| Queue presentation | PASS | Queue uses compact track rows rather than repetitive cards. The current/played boundary is reflected in reorder behavior and controls. |
| Mobile viewport behavior | PASS — source review | The Full Player uses a 100dvh shell, clipped page overflow and safe-area padding. Portrait, compact-height and landscape layouts allocate the screen between the Vinyl and controls; Queue/Settings overlays own their scrolling rather than scrolling the Player page. Physical viewport fit and tap reach remain pending. |
| Full / Hidden behavior | PASS | Player UI is mounted only on /music/player; the app-level provider remains mounted above route-switched content. Hide navigates Home without unmounting the provider and without a Mini Player. |
| Visualizer signal | PASS | Circular Spectrum and Waveform read the actual Web Audio Analyser. Animation work is canceled when the page is hidden or the document is not visible. |
| Reduced Motion | PASS | System prefers-reduced-motion disables Vinyl rotation, particles, ambient movement and animated Analyser rendering while retaining controls. |
| Settings clarity | PASS | Music/SFX volumes are separate. Mix/Duck/Pause is explicit; Duck is unavailable and disabled on Direct Media fallback and explained in the UI. |
| Home integration | PASS | Player entry is inside the existing Home Settings dialog; no permanent Home game card or floating Mini Player is added. |
| Library integration | PASS | The Library provides Play, Play All, Add to Queue, Play Next and Player navigation while preserving the existing Library surface. |
| Background audio recovery | PASS — source review, best effort only | While playback intent remains active, a hidden-page AudioContext interruption or OS pause of the primary media element attempts a handover to the Direct Media element at the current position. The active element is switched before the primary is paused to prevent fallback recursion/double output. If fallback playback is rejected, the UI asks for an explicit Play gesture. Direct Media limitations are reported; Duck is downgraded to Mix. This is not a guarantee for every iOS version or after force quit. |
| Game SFX isolation | PASS — source review | Music uses its own AudioContext/Gain/Analyser path. The existing Game SFX synthesis and master Gain remain separate; only important-cue activity notifications are additive. |
| Owner-controlled Finger Picker tasks | PASS — scope check | src/games/finger-picker/tasks.ts is not part of the Phase 11.3 change set. |

## 3. UX principles applied

- **Fitts's Law:** larger targets for Play/Pause, transport, Queue actions and entry points.
- **Hick's Law:** primary transport is prioritized; effects and detailed settings are grouped below.
- **Recognition over recall:** active Shuffle/Repeat/Mix states remain visible and expose pressed state.
- **Feedback and system status:** Playing, Paused, Direct Media fallback and playback errors are reported rather than inferred from decoration.
- **Cognitive load:** current track is the focus; Queue and advanced settings are separate secondary regions.
- **Reduced Motion:** state and artwork remain available without continuous decorative animation.
- **Object over ornament:** the local Album Art becomes the Vinyl face; the record grooves, spindle and rotation establish the physical listening object.
- **Consistent iconography:** action controls use one inline SVG icon family, with accessible labels and 44×44 CSS px hit areas.
- **Viewport discipline:** the Player remains a single-screen surface; secondary overlays may scroll independently without moving the main Player.

## 4. Physical / screenshot review still required

| Environment | Physical visual review | Owner functional UAT |
|---|---|---|
| iPhone 17 Pro Max Safari tab | OPEN | OPEN |
| iPhone 17 Pro Max Installed PWA | OPEN | OPEN |
| Desktop Chrome | OPEN | OPEN |

The following cannot be claimed from source review alone:
- actual Thai font rendering, line wrapping, safe-area and thumb reach on the Owner's iPhone;
- narrow-landscape control fit and real viewport scrolling;
- actual Vinyl/artwork visual balance at 390–430 CSS px and desktop 1366×768 / 1920×1080;
- audible playback, background/lock-screen behavior and Mix/Duck/Pause acoustics;
- Direct Media fallback capabilities on each physical browser.

These items are listed in MUSIC-PLAYER-UAT-CHECKLIST.md and must be recorded separately by environment.

## 5. Automated Quality Verification

**GitHub Actions Run #110: PASS** — https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51267567580

The run checked the Player source after the verified Biome formatting step and passed:
- TypeScript: PASS.
- Biome Lint: PASS.
- Biome Format: PASS.
- Unit Tests: PASS — 26 test files / 194 tests, including the added background AudioContext interruption / Direct Media handover integration test.
- Production Build: PASS.
- PWA artifact verification: PASS — manifest, service worker, Apple touch icon and bundled fonts; 41 precache entries (951.33 KiB).

The workflow committed the verified formatting-only output as `e213c904222daded64031e6006eceef669d251c4` after testing the working tree based on `b6c2d3923dc475adcb79ecbe5fe70d2cc7024c7c`. The formatting commit changes only `MusicPlayerPage.tsx` and `MusicPlayerProvider.tsx`; the checked source tree matches the latest branch source. The subsequent documentation synchronization will trigger a further quality run.

Physical visual review and audible Owner UAT remain open.

## 6. Audit verdict

**Source-level Design Audit: PASS. Physical screenshot review: OPEN.**

The source follows the approved 1Z visual language and interaction hierarchy, with no identified source-level violation of the Design System or Anti-AI requirements in the reviewed surfaces. Physical screenshot review is still OPEN and must be completed as part of Owner UAT. This audit does not close Phase 11.3, authorize merge or authorize deployment.


## 7. Phase 11.3 Owner-requested Player revision audit

The following source changes were made on `feature/background-music-player` after the approved Owner request:

- **Background recovery:** Added best-effort Web Audio interruption detection and Direct Media handover for a hidden-page AudioContext suspension or primary media pause. The handover keeps the track position and active playback intent; fallback rejection is reported and requires a user Play gesture. No force-quit or universal iOS background guarantee is claimed.
- **Icon-first controls:** Replaced text-framed Player actions with the existing 1Z SVG icon family. Accessible names, titles, pressed states and semantic fieldset/legend groups remain available. The Queue track itself retains the track title so users can identify what they are selecting.
- **Single-viewport Player:** The Player page uses a viewport-height shell with page overflow clipped and safe-area padding. Compact portrait, short-height and landscape layouts are provided. Queue and Settings use their own overlay scroll regions so the main Player remains fixed while controls remain interactive.
- **Full-disc artwork:** Album Art fills the circular Vinyl face, is cropped with `object-fit: cover`, and rotates with the disc. Grooves and a center spindle stay layered above the image; the no-artwork fallback remains local to 1Z.

**Source-level verdict for these four revisions: PASS.** This verdict covers source structure and design consistency only. Real device screenshot review, full-screen scrolling/tap checks and audible background recovery must still be performed by the Owner on iPhone Safari and Installed PWA; Desktop Chrome remains a separate visual/function check.
