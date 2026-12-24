# Phase 11.3 — Production Local Music Player Owner UAT Checklist

**Status:** Owner-approved Player revisions are implemented on `feature/background-music-player`; automated Quality Gate is PASS. Physical Owner UAT has not yet been performed. Use this checklist for the separate iPhone Safari, Installed PWA and Desktop Chrome sessions after final Quality Gate and Design Audit review.  
**Branch:** `feature/background-music-player`  
**Target environments:** iPhone 17 Pro Max Safari, iPhone 17 Pro Max Installed PWA, Desktop Chrome.

## 1. Test environment record

| Field | Safari tab | Installed PWA | Desktop Chrome |
|---|---|---|---|
| Device model | Pending | Pending | Pending |
| OS version | Pending | Pending | Pending |
| Browser/version | Pending | Pending | Pending |
| PWA build/commit | Pending | Pending | Pending |
| Network state | Pending | Pending | Pending |
| Test audio files/formats | Pending | Pending | Pending |
| Result | Pending | Pending | Pending |

Record exact steps, expected result, actual audible outcome and screenshots/video where useful. Do not mark a test PASS based only on a UI label, `audio.paused`, AudioContext state or a successful Promise.

## 2. Library compatibility and source integrity

- [ ] Existing Music Library opens with all Phase 11.2 records intact.
- [ ] IndexedDB v1 → v2 upgrade preserves every existing Track, Playlist, Favorite and artwork record.
- [ ] No track needs to be re-imported after migration.
- [ ] Read-only metadata remains unchanged.
- [ ] Playing a track does not change the original device source file.
- [ ] Removing a track from the Library cleans Queue and Player references.
- [ ] Missing/deleted records do not create broken Player UI or console/runtime errors.

## 3. Basic Playback

- [ ] Select an imported Local Audio file and press Play.
- [ ] Confirm audio is actually audible.
- [ ] Pause stops audible output.
- [ ] Play resumes from the paused position.
- [ ] Seek forward and backward updates audible playback and progress.
- [ ] Duration, elapsed time and track metadata are correct.
- [ ] Previous restarts the current track when elapsed time is greater than 3 seconds.
- [ ] Previous selects the prior Queue item when elapsed time is 3 seconds or less.
- [ ] Next selects the next Queue item.
- [ ] Track end advances to the next item where applicable.
- [ ] End-of-Queue behavior with Repeat Off is correct.
- [ ] Unsupported/corrupt media shows a useful error and does not break the Library or routes.
- [ ] Only one audio path is audible; no doubled playback after fallback or track changes.

## 4. Queue

- [ ] Start playback from All Tracks; Queue contains the expected source order.
- [ ] Start playback from Favorites; Queue contains only current Favorites in the expected order.
- [ ] Start playback from a Playlist; Queue uses the Playlist order.
- [ ] Add to Queue appends the selected track.
- [ ] Play Next inserts the selected track directly after the current track.
- [ ] Reorder upcoming Queue items.
- [ ] Remove an upcoming Queue item.
- [ ] Remove the current Queue item safely.
- [ ] Clear Queue stops/clears state according to the specification.
- [ ] Queue survives route changes.
- [ ] Queue order survives normal close/reopen.
- [ ] Deleting a Library track removes it from Queue and persisted state.

## 5. Shuffle and Repeat

- [ ] Shuffle on generates a valid order with no duplicated or missing IDs.
- [ ] Current track remains unchanged when Shuffle is toggled.
- [ ] No immediate repeat occurs when at least two eligible tracks exist.
- [ ] Manual Queue order remains intact when Shuffle is turned off.
- [ ] Shuffle state/order restores after app reopen.
- [ ] Repeat Off stops at the end of Queue.
- [ ] Repeat All wraps to the start of Queue.
- [ ] Repeat One replays the same track.
- [ ] Single-track Queue behavior is correct for all Repeat modes.

## 6. Playlists and Favorites

- [ ] Favorite/unfavorite from Player updates Music Library Favorites immediately.
- [ ] Player opened from a Playlist starts with that Playlist as source.
- [ ] Queue changes do not silently rewrite the source Playlist.
- [ ] Playlist changes are reflected after reopening Player.
- [ ] Removing/deleting tracks cannot leave broken Queue or Playlist references.

## 7. Full Player and Hidden Player

- [ ] Full Player opens at `/music/player`.
- [ ] Vinyl/Artwork, metadata, Seek and transport render correctly.
- [ ] Artwork fills the entire circular Vinyl face and is cropped intentionally rather than shown only in a small center label.
- [ ] Vinyl grooves and center spindle remain visible above the artwork.
- [ ] Artwork remains visible in a device screenshot/screen capture while the disc is playing and paused.
- [ ] Hide removes every Player UI element.
- [ ] Hide removes Mini Player (none is shown anywhere).
- [ ] Hide stops Visualizer, particle and ambient rendering work.
- [ ] Audio remains audible and current time advances after Hide.
- [ ] Home contains no permanent Music Player game card.
- [ ] Reopen Player from Home Settings while playback continues.
- [ ] Reopen Player from Music Library while playback continues.
- [ ] Returning to Full Player does not restart or duplicate audio.

## 8. Visualizer and Reduced Motion

- [ ] Circular Spectrum responds to the actual current music signal.
- [ ] Waveform responds to the actual current music signal.
- [ ] Particle Effects toggle and intensity change are reflected.
- [ ] Ambient Lighting toggle and intensity change are reflected.
- [ ] Visualizer Settings persist after app reopen.
- [ ] Vinyl rotates only during playback and stops on Pause.
- [ ] Hide or route away stops rendering but does not stop Music.
- [ ] Background/hidden document stops animation-frame work.
- [ ] Reduced Motion stops Vinyl rotation, particles, animated ambient light and moving waveform/spectrum.
- [ ] Controls remain usable with Reduced Motion.
- [ ] No visual effect obscures Album Art, metadata, Seek or transport.

## 9. Music and Game SFX Volume

- [ ] Music Volume changes Music only.
- [ ] Game SFX Volume changes Game SFX only.
- [ ] Music/SFX volumes remain independent across routes and app reopen.
- [ ] Existing SFX mute switch remains independent of SFX Volume.
- [ ] SFX at default 100% retains the existing cue character and timing.
- [ ] SFX failure never blocks Music playback or game interaction.

## 10. Mix / Duck / Pause

### Mix
- [ ] Music and Game SFX play simultaneously.
- [ ] No automatic Music Volume reduction occurs.
- [ ] No automatic Music Pause occurs.

### Duck
- [ ] Important Gameplay SFX causes temporary Music attenuation.
- [ ] Music returns to the user's configured Music Volume after the cue group ends.
- [ ] Overlapping important SFX groups do not cause premature volume restoration.
- [ ] Routine UI click and Spin Wheel tick do not cause Duck.
- [ ] Direct Media fallback clearly reports Duck unavailability when volume control is not honored.

### Pause
- [ ] Important Gameplay SFX pauses Music only if it was playing.
- [ ] Music resumes after the entire important cue group ends.
- [ ] Routine UI click and Spin Wheel tick do not pause Music.
- [ ] Manual user Pause during an auto-pause cancels auto-resume.
- [ ] User Play during an important sound follows the latest explicit user command.
- [ ] Overlapping important SFX groups resume Music only after all groups end.
- [ ] Paused Music does not resume after switching to another track or Queue state.

### Per-game regression
- [ ] Spin Wheel result cue integration works; UI click/ticks are excluded.
- [ ] Finger Picker countdown and selection-lock integration works; contact movement is excluded.
- [ ] Drinking Dice rattle/settle/result integration works.
- [ ] Croc Dentist Jaw Snap integration works; Safe Tooth contact is excluded.
- [ ] King's Cup Card Draw remains FAILED / DEFERRED / OPEN and is not silently marked fixed.

## 11. Persistence and Reopen

- [ ] After playing, close/reopen 1Z normally.
- [ ] Player restores the last track without autoplay.
- [ ] Playback starts Paused after reopen.
- [ ] Position restores to the latest saved checkpoint.
- [ ] Queue and order restore.
- [ ] Shuffle/Repeat restore.
- [ ] Music and Game SFX Volume restore.
- [ ] Mix/Duck/Pause and Duck settings restore.
- [ ] Visualizer effect toggles/intensity restore.
- [ ] Removed tracks/Playlists are sanitized from stale state.
- [ ] Storage upgrade blocked by another old tab shows a useful recovery message and does not delete data.

## 12. Route and Background Playback

- [ ] Play music, navigate to Home; playback continues and time advances.
- [ ] Navigate to Music Library; playback continues.
- [ ] Navigate to each game route; playback continues without route-related restart.
- [ ] Navigate to Player; playback state is still current.
- [ ] Hide Player; playback continues.
- [ ] Switch to another app and verify audible playback where supported; record Safari tab and Installed PWA separately.
- [ ] Lock screen and verify audible playback where supported; record Safari tab and Installed PWA separately.
- [ ] Return to 1Z and verify current time, audible outcome and AudioContext state.
- [ ] Simulate/observe Web Audio AudioContext suspension while hidden; confirm the app attempts Direct Media handover when playback intent is still active.
- [ ] Observe OS/media-element pause while hidden; confirm the Direct Media fallback is attempted without double-audible playback.
- [ ] Confirm fallback keeps the same track and current position, and that the fallback state reports Visualizer/Duck limitations.
- [ ] If the browser rejects background fallback playback, confirm a clear message appears and a user Play gesture resumes from the saved position.
- [ ] Recover from an interrupted AudioContext using the documented recovery path.
- [ ] Test direct fallback if Web Audio is unavailable/fails.
- [ ] Confirm force quit/explicit close is not represented as a guaranteed background use case.

## 13. Media Session / Lock Screen

- [ ] Track title/artist/album/artwork appear where supported.
- [ ] Playback state updates correctly.
- [ ] Lock Screen Play/Pause works where supported.
- [ ] Previous/Next works where supported.
- [ ] Seek works where supported.
- [ ] Unsupported actions are reported as unavailable rather than falsely passed.
- [ ] Media Session absence does not block local playback.

## 14. Visual / Accessibility / Layout

- [ ] iPhone 17 Pro Max portrait: safe areas, Thai typography, thumb reach, no clipped primary controls.
- [ ] iPhone 17 Pro Max portrait: Player page itself has no vertical or horizontal scroll while all icons, Seek and transport remain tappable.
- [ ] iPhone 17 Pro Max landscape: no overlapping/clipped Player controls and no page-level scrolling.
- [ ] Every Player action button is icon-only (track titles in Queue rows are intentionally readable text).
- [ ] Icon-only actions expose useful accessible names and visible pressed/focus states.
- [ ] Artwork fills the circular Vinyl face and remains visible in screenshots.
- [ ] Installed PWA: standalone launch and route behavior are correct.
- [ ] Desktop Chrome 1366×768: all primary controls visible and composition balanced.
- [ ] Desktop Chrome 1920×1080: layout remains intentional, not stretched dashboard UI.
- [ ] Keyboard focus is visible and controls are operable.
- [ ] All icon-only actions have accessible names.
- [ ] Touch targets meet at least 44×44 CSS px.
- [ ] Reduced Motion and high-contrast/readability behavior are correct.
- [ ] No generic AI gradients, neon, glassmorphism or stock imagery.

## 15. Offline and storage behavior

- [ ] After a successful first app load, switch Offline.
- [ ] Player shell and route load offline.
- [ ] Imported Library Blob remains playable offline.
- [ ] Queue and persisted Player state load offline.
- [ ] No external media requests are required for local playback or bundled UI assets.
- [ ] Browser storage/eviction limitations are communicated accurately.

## 16. Results by environment

| Test area | iPhone Safari | iPhone Installed PWA | Desktop Chrome |
|---|---|---|---|
| Basic Playback | Pending | Pending | Pending |
| Queue / Shuffle / Repeat | Pending | Pending | Pending |
| Playlist / Favorite | Pending | Pending | Pending |
| Full / Hidden | Pending | Pending | Pending |
| Visualizer / Reduced Motion | Pending | Pending | Pending |
| Mix / Duck / Pause | Pending | Pending | Pending |
| Reopen / Persistence | Pending | Pending | Pending |
| Background / Lock Screen | Pending | Pending | Pending |
| Media Session | Pending | Pending | Pending |
| Offline | Pending | Pending | Pending |
| Layout / Accessibility | Pending | Pending | Pending |
| Overall Owner UAT | Pending | Pending | Pending |

## 17. Phase 11.3 closure record

- Latest Automated Quality Gate: **PASS — GitHub Actions Run #121**. The workflow checked out source snapshot `eb193700fc9c1af0952ad6f007d82c49ae0ab6ec`, applied and verified Biome formatting, then passed TypeScript, Biome Lint, Biome Format, Unit Tests (27 files / 199 tests), Production Build and PWA artifact verification (41 precache entries, 954.16 KiB). The formatting-only result was committed as `5ee3b70258881c83ac984702e89858a54bdb38e3`; it changed four Player source/test files without functional changes. See https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51274312805.
- Source-level Design Audit: **PASS** — see MUSIC-PLAYER-DESIGN-AUDIT.md.
- Physical visual review: **OPEN** — iPhone Safari, Installed PWA and Desktop screenshots/viewport results are not yet recorded.
- Physical Owner UAT: **PENDING** — complete this checklist separately for all three environments and record OS/browser versions and actual audible results.
- Owner Approval to close Phase 11.3: Pending explicit approval after all required gates and UAT pass.
- Merge / deployment authorization: separate and not granted.


## 18. Owner-requested Player revision checks

These checks were added for the four approved revisions and remain **Pending** until physically exercised:

- [ ] **Background recovery:** on iPhone Safari and Installed PWA, switch apps and lock the device; record actual audible outcome, elapsed-time progression and whether Direct Media fallback was used.
- [ ] **No double output:** during a Web Audio → Direct Media handover, confirm that only one path is audible.
- [ ] **Icon-first controls:** confirm all Player action buttons are icons, not text labels inside framed buttons; Queue track names remain readable.
- [ ] **Viewport fit:** confirm the Player page does not scroll vertically/horizontally and every control remains tappable on iPhone portrait and landscape.
- [ ] **Full Vinyl artwork:** confirm the embedded Album Art fills the entire rotating Vinyl face and remains visible in screenshots/screen captures.

Background audio remains best-effort browser behavior. Do not mark this feature PASS based on the Playing label or a successful fallback Promise alone; listen for actual audio. Force quit, browser termination and OS resource reclamation are not guaranteed background scenarios.

## 19. Owner-approved Spotify-inspired + 1Z Vinyl revision checks

These checks are **Pending** until physically exercised. Record results separately for iPhone 17 Pro Max Safari, Installed PWA and Desktop Chrome:

- [ ] **Vertical balance:** confirm the gap between the Vinyl/Visualizer zone and track/controls zone feels balanced; no crowded lower controls or large accidental dead zone.
- [ ] **Full Circular artwork:** confirm the embedded image fills the full Vinyl face as a circle, not a rectangular 16:9 panel or small center label. The circular clipping boundary must remain stationary while the inner record rotates; no square corners may appear while playing, paused or rotating.
- [ ] **Center spindle / artwork clarity:** confirm the center hole is only a small marker (approximately 3.5% of the disc diameter) and does not hide a face, mouth or other important subject detail. Confirm the Parental Advisory and important cover details are not hidden by Spectrum, Waveform, particles or ambient effects.
- [ ] **Visualizer placement:** confirm Circular Spectrum stays outside the visible artwork on the outer record rim and Waveform remains in its own row below the record.
- [ ] **Metadata de-duplication:** use a track whose Artist and Album tags repeat the same artist/title string (including the reported GUZT case); confirm the byline does not repeat the artist/title while distinct album names remain visible.
- [ ] **Artist-prefix de-duplication:** test the filename-derived title “Fieldddd - MUIC ft.YUNGTARR (Prod. By TPondabeat) [Official Audio]” with Artist “Fieldddd”; confirm the displayed title begins “MUIC” and the Artist appears only once in the byline. Library metadata must remain unchanged.
- [ ] **Long-title wrapping:** confirm W/, feat. and ft. remain attached to the following collaborator name (including source titles with no space after ft.); the full title wraps without an ellipsis or clipping and primary controls remain visible.
- [ ] **Hide action clarity:** confirm the top-right control visibly says “ซ่อน Player”; activate it and verify the Player UI disappears, Home opens and playback remains audible.
- [ ] **Responsive composition:** verify iPhone portrait, iPhone landscape, Desktop Chrome 1366×768 and 1920×1080; record viewport screenshots and confirm no unintended page-level scroll or clipped controls.

Do not mark any physical result PASS from source inspection or CI alone. Capture the actual screen and verify audible playback on the target device.


## 20. Owner-reported partial observations — 2026-12-23

The Owner reported the following results from the latest visual review. The test environment was not identified, so these are recorded as session observations only and do not mark any of the three environment columns in Section 16 as PASS:

- **PASS (reported):** Visualizer placement — Circular Spectrum stays on the outer rim; Waveform is separated below the Vinyl.
- **PASS (UI appearance only):** Hide action clearly displays “ซ่อน Player” with its icon. Clicking it and confirming continued audible playback remain pending.
- **PASS with observation (reported):** Vertical spacing between the Vinyl and controls is balanced; unused space remains below “กำลังเล่น · Web Audio”.
- **FAIL:** Circular artwork still appeared as a rectangular 16:9 image; center spindle obscured the character's face/mouth.
- **FAIL:** Filename-derived title still included the duplicated Artist prefix and was truncated with an ellipsis.

The two failed areas have received corrective implementation; their fresh physical UAT remains pending. Do not infer a device-specific or cross-environment pass from these observations.


## 21. Temporary Vinyl clipping diagnostics

For a development-only capture when the iPhone still renders Album Art as a rectangle, open the Player with the query parameter \`?debug=vinyl\`, for example \`/music/player?debug=vinyl\`.

The diagnostic output records:
- The record, static circular clipping shell, rotating rotor and artwork image bounds.
- Computed \`overflow\`, \`border-radius\`, \`clip-path\`, \`-webkit-clip-path\`, transforms, masks and related compositing properties for those layers and their ancestors.
- Artwork load state and natural pixel dimensions, plus viewport dimensions and device pixel ratio.

The same report is written to the browser console as **[1Z Vinyl diagnostics]**. This instrumentation is enabled only in Vite development mode and only when the query parameter is present. It does not change the normal Player layout, read audio data, or modify IndexedDB / Music Library records. Remove the query parameter to return to the normal Player view.


## 22. Owner-approved embedded Artwork crop correction — 2026-12-23

Source diagnostics identified a square 500 × 500 embedded Artwork canvas with visible image bounds 500 × 281 at y=110 and 43.8% transparent pixels. A display-only alpha-bound crop has been implemented. These physical checks remain **Pending** until completed by the Owner:

- [ ] Re-import is not required: open the existing track already in the local Music Library and confirm the Player derives the visible image without changing the stored Artwork.
- [x] **Owner-reported PASS — iPhone 17 Pro Max Safari:** Confirmed the derived artwork fills the complete circular Vinyl face; no transparent top/bottom bands or rectangular image panel remain.
- [ ] Confirm the stationary circular clipping edge stays fixed while the inner rotor rotates; test both Playing and Paused.
- [ ] Confirm central composition remains recognizable after the landscape-to-circle cover crop and the 3.5% spindle does not obscure a face or important detail.
- [ ] Confirm an existing full-frame square artwork remains visually unchanged.
- [ ] Confirm a track with no embedded artwork still uses the 1Z fallback.
- [ ] Repeat on iPhone 17 Pro Max Safari, iPhone 17 Pro Max Installed PWA and Desktop Chrome.

The algorithm runs only for display. It must not write the cropped image back to IndexedDB, rewrite track metadata, or change source audio. If canvas processing is unavailable, playback and the original artwork display must continue without an import or storage failure.


## 23. Owner-reported Artwork crop visual result — 2026-12-23

- **PASS (Owner-reported, iPhone Safari):** The previously letterboxed landscape artwork is now enlarged to fill the complete Vinyl face after the display-only crop.
- The accompanying iPhone diagnostic reports the derived display image as 500 × 281 px, crop bounds `{ x: 0, y: 110, width: 500, height: 281 }`, and 0% transparent pixels.
- This pass is limited to the artwork crop/fill appearance in the observed Safari session. The diagnostic captured `playing: false` at viewport 440 × 501 CSS px. Rotor motion while playing, clipping-edge stability during rotation, center-hole subject clearance, short-height layout fit, Installed PWA and Desktop Chrome remain **Pending**.
