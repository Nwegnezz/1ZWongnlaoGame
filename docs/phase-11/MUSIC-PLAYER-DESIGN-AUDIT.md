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

**GitHub Actions Run #121: PASS** — run on source snapshot commit `eb193700fc9c1af0952ad6f007d82c49ae0ab6ec`; the workflow applied and verified Biome formatting before Unit Tests, Build and PWA verification. The exact formatter-only changes were committed as `5ee3b70258881c83ac984702e89858a54bdb38e3` (four Player source/test files; no functional changes).  
Run: https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51274312805

- TypeScript: PASS.
- Biome Lint: PASS.
- Biome Format: PASS.
- Unit Tests: PASS — 27 test files / 199 tests.
- Production Build: PASS.
- PWA artifact verification: PASS — manifest, service worker, Apple touch icon and bundled fonts; 41 precache entries (954.16 KiB).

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

## 8. Owner-approved Spotify-inspired + 1Z Vinyl revision — 2026-12-23

**Owner direction:** Preserve the recognizable circular 1Z Vinyl object while adapting the player hierarchy and spacing to the simplicity and familiarity of a mainstream Now Playing interface. This is a pattern adaptation, not a Spotify brand or layout copy.

Source-level review of this revision:

| Area | Source result | Implementation rationale |
|---|---|---|
| Mobile vertical rhythm | PASS — source review | The Mobile Player now allocates a dedicated Vinyl/Visualizer zone and a separate Controls zone, with a responsive vertical gap rather than the previous 2px grid gap. Compact-height and landscape rules remain explicit. |
| Circular artwork | PASS — corrective source review; physical UAT OPEN | The static outer Vinyl shell owns the circular clip and paint containment; only its inner rotor animates. Full-face artwork uses object-fit: cover, while the 3.5% center hole is a minimal overlay. Physical Safari/PWA compositing, edge clipping and subject clearance still require Owner UAT. |
| Visualizer separation | PASS — source review | Circular Spectrum is constrained to the outer Vinyl rim and no longer draws through the central cover. Waveform renders on its own row below the record. Both continue to use the real Web Audio Analyser; neither is a decorative fake signal. |
| Track metadata | PASS — corrective source review; physical UAT OPEN | The formatter removes the Artist prefix only when it exactly matches the leading title text and is followed by an explicit separator. W/, feat. and ft. are kept with their collaborators. Player heading line clamping is removed in portrait, desktop and landscape; the Library record and IndexedDB remain unchanged. Physical fit and readability remain pending. |
| Hide action | PASS — source review | The top-right control now visibly reads “ซ่อน Player”; its accessible name and title clarify that the Player UI returns to Home while audio continues. Reduced Motion disables its transition/press transform. |
| Existing behavior boundaries | PASS — scope review | Queue, playback engine, background recovery, local Library records, Game SFX isolation and Hidden Player semantics are unchanged. |

**Design principles applied:** Fitts's Law (clear, forgiving Hide and transport targets); Hick's Law (track identity and primary transport remain dominant); Recognition over Recall (visible Hide wording and familiar Now Playing control order); Cognitive Load (separate Artwork, Metadata and Controls); Object over Ornament (Visualizer confined to the record perimeter); Reduced Motion and viewport discipline.

**Design Hard Gate verdict:** Source-level review PASS for the changes above. This does not claim physical screenshot validation. Artwork compositing, Parental Advisory legibility, Thai wrapping, vertical balance, touch reach and no-scroll behavior remain OPEN for Owner UAT on iPhone Safari, Installed PWA and Desktop Chrome.


## 9. Owner UAT feedback and corrective revision — 2026-12-23

The Owner reported the following visual observations after testing the prior revision:

| Area | Owner observation | Disposition |
|---|---|---|
| Visualizer placement | Circular Spectrum stays on the outer record rim; Waveform is below the disc. | Owner-reported PASS for the observed session; repeat on target environments after the corrective build. |
| Hide action clarity | “ซ่อน Player” text and icon are clear. | UI appearance PASS; click behavior and continued audible playback remain pending. |
| Vertical balance | Gap between disc and controls is balanced; some unused space remains below the status line. | Owner-reported PASS with a non-blocking spacing observation. |
| Circular artwork | Artwork still appeared as a rectangular 16:9 image; center spindle covered the character's face/mouth. | FAIL; reopen Design Hard Gate and Owner UAT until retested. |
| Track title | Filename-derived title repeated the Artist and was truncated with an ellipsis. | FAIL; presentation-only Artist-prefix removal and untruncated wrapping are required. |

**Latest Owner art direction:** Full Circular Artwork (option 2). Artwork covers the full circular Vinyl face; the static outer clip remains stationary while the inner record rotor turns. The center spindle is reduced to a small hole marker so it does not dominate or obscure the artwork.

The corrective implementation has passed this source-level Design Audit for structure, presentation logic and 1Z design consistency. This is not a physical UAT PASS. Re-run screenshot/device review on iPhone Safari, Installed PWA and Desktop Chrome after the new build; artwork clipping, center-hole subject clearance and full-title fit remain OPEN. No Library metadata or IndexedDB record may be rewritten to achieve the presentation result.


## 10. Temporary Vinyl diagnostics — source review

A development-only diagnostic capture was added to \`TrackCover\` to investigate the Owner-reported iPhone rectangle-clipping failure. It is gated by both Vite development mode and the explicit \`?debug=vinyl\` query parameter. It reports element bounds, image natural dimensions, ancestor clipping/overflow/transform/mask properties and viewport metrics to the console and an opt-in diagnostic overlay.

The overlay is absent from ordinary development URLs and production builds. No default Player layout, artwork, animation, playback, Music Library or IndexedDB behavior is changed. The report intentionally excludes track metadata, audio samples and media contents. Physical Safari clipping remains **OPEN** until the diagnostic evidence is reviewed and a corrective rendering change is separately verified.


## 11. Owner-approved embedded Artwork crop correction — 2026-12-23

The Owner's iPhone diagnostic identified a 500 × 500 embedded artwork canvas whose visible pixels occupy only the horizontal band at x=0, y=110, width=500, height=281; 43.8% of the source canvas is transparent. The static circular clip and rotating rotor CSS were present on the device, so the visible rectangular band came from the source image's transparent letterboxing inside a square canvas rather than a missing circular CSS clip.

**Corrective source change:** TrackCover now creates a temporary display-only Artwork asset by detecting the alpha-visible bounds, cropping the transparent rows, and then passing the cropped image to the existing circular `object-fit: cover` Vinyl surface. Analysis is capped at 512 px per maximum dimension and source coordinates are restored for the crop. The original MusicTrackRecord Artwork Blob and IndexedDB record are not modified. Existing full-frame opaque artwork remains unchanged; processing failures fall back to the original image. The temporary object URL is revoked on track change/unmount.

**Design Hard Gate:** Source review PASS for the crop algorithm and unchanged 1Z Vinyl hierarchy. Physical visual verification remains OPEN: confirm full circular coverage, subject crop, center spindle clearance, and stationary circular clipping while the rotor turns on iPhone Safari, Installed PWA and Desktop Chrome. No physical UAT PASS is inferred from source or CI.


## 12. Owner-reported Artwork crop visual result — 2026-12-23

The Owner reports that the corrected landscape artwork is now enlarged to fill the Vinyl face on iPhone Safari. The supplied diagnostic confirms the display asset is 500 × 281 px with crop bounds x=0, y=110, width=500, height=281 and 0% transparent pixels. Record this as an Owner-reported visual PASS for the crop/fill result only.

The diagnostic was captured while paused at a 440 × 501 CSS px viewport. It does not establish that the rotor is rotating correctly, that the circular edge remains stationary during rotation, that the center hole clears all important subject detail, or that the compact-height composition fits. Installed PWA and Desktop Chrome remain unverified. Overall Phase 11.3 physical UAT remains OPEN.
