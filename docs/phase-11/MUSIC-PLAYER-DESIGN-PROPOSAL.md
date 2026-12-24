# Phase 11.3 — Production Music Player Design Proposal

**Status:** Design Proposal approved by Owner on 2026-12-23. Source implementation is present on the feature branch; source-level audit is recorded separately. Physical visual review remains part of Owner UAT.  
**Branch:** `feature/background-music-player`  
**Design Hard Gate:** `DESIGN-SYSTEM.md` + `ANTI-AI-DESIGN-GUIDELINES.md` + `MASTER-DESIGN-RULES.md`

## 1. Design problem

The Music Library is a management surface, not a listening experience. Phase 11.3 introduces a dedicated Player without turning Home into a music dashboard or making game screens compete with music controls.

The Player must feel like a physical listening object in the 1Z world: warm, tactile, focused, direct and easy to operate with one hand.

## 2. Visual direction

### Central object: Full Circular Vinyl + Album Art

- The Vinyl record is the primary hero object, not a decorative card or generic circular progress indicator.
- Embedded Album Art fills the full circular face of the Vinyl and is cropped with object-fit: cover; it is not reduced to a small center label.
- A static outer circular mask clips the artwork while the inner record layer rotates. This keeps the visible boundary circular during motion, including Safari compositing.
- Record grooves remain a restrained overlay above the artwork. The center spindle is a tiny physical hole marker (approximately 3.5% of the disc diameter), not a large label that hides the subject.
- When artwork is missing, use a designed full-disc 1Z treatment with the existing icon family; do not fetch stock imagery.

**Owner direction override — 2026-12-23:** The Owner explicitly selected Full Circular Artwork (option 2) after UAT. This decision supersedes the earlier “center label” sentence and governs implementation and subsequent audits.
- The platter uses restrained grooves, printed markings and purposeful depth through flat tonal contrast, not glossy glass effects.
- Rotation is synchronized to the Playing state. It rotates while audio plays and stops with a short controlled transition on Pause.
- Album title/artist use Chonburi for expressive display where legible; supporting metadata and controls use Anuphan.
- Avoid large empty SaaS-style layouts. Use deliberate asymmetry while retaining clear touch targets.

### 1Z color and material language

Use existing tokens only:
- Ink `#191814` — primary dark background.
- Ink Soft `#24221D` — raised dark surfaces.
- Paper `#F2EBDD` / Paper Deep `#E7DDC8` — readable text and restrained secondary surfaces.
- Mustard `#E4B64F` — primary action and signal highlight.
- Brick `#B95740` — secondary action or active accent.
- Olive `#777A53` — restrained supporting accent.

Do not introduce a new global accent token. Ambient Lighting may use only restrained existing tokens. Do not default to purple/blue gradients, neon, gratuitous glow, glassmorphism or random 3D decoration.

## 3. Screen composition

### 3.1 Full Player — mobile portrait

Primary hierarchy:
1. Compact top bar with Back/Library, a concise Player label and Hide action.
2. Vinyl/Album Art hero as the largest visual focus.
3. Read-only track title, artist and album.
4. Seek/progress with elapsed and remaining/total time.
5. Primary transport: Previous, large Play/Pause, Next.
6. Secondary row: Shuffle, Repeat, Favorite, Queue.
7. Compact access to Audio Mix and Visualizer settings.
8. No permanent Home navigation card, no persistent floating Mini Player.

Keep the main controls in a comfortable thumb zone with at least 44×44 CSS px targets. Use safe-area insets. Avoid forcing the user to scroll for Play/Pause or Next. On narrow landscape, use a deliberately compact layout; do not clip controls or cause horizontal scrolling.

### 3.2 Full Player — desktop

- Keep the same brand language and control order.
- Use a balanced two-zone composition: the Vinyl/Album Art remains the visual anchor while track information and playback controls form a readable companion region.
- Do not enlarge every control or surround the Player with dashboard cards.
- Ensure the entire primary playback surface is visible at 1366×768 without clipping; allow intentional vertical scroll only for secondary settings if required.

### 3.3 Queue surface

- Present the current track distinctly from upcoming tracks.
- Keep row actions understandable: Play Next, Add/Remove and Reorder.
- Do not use a generic card per song. Use compact, scannable rows.
- Maintain the user's manual Queue order when Shuffle is turned off.
- If a track was deleted from Library, show no broken row or stale Album Art URL.

### 3.4 Audio Mix settings

- Clearly separate Music Volume and Game SFX Volume.
- Use three exclusive choices: Mix, Duck, Pause.
- Explain Pause behavior in natural Thai: routine taps/ticks do not pause music; important game sounds may pause it temporarily.
- Explain that Duck is unavailable on a Direct Media fallback when the browser does not honor per-track volume.
- Never make Game SFX volume appear to change Music Volume or vice versa.

### 3.5 Visualizer settings

Independent settings for:
- Circular Spectrum.
- Waveform.
- Particle Effects and intensity.
- Ambient Lighting and intensity.
- Reduced Motion status.

Use short controls and previews only where they make the result clear. Avoid fake metrics, decorative graphs unrelated to the actual Analyser signal, and unnecessary badges.

## 4. Full Player and Hidden Player

### Full Player

A dedicated visible route at `/music/player`. The Vinyl, artwork, controls and enabled effects are visible only while this route is active.

### Hidden Player

- Hide every Player visual and control, including Mini Player, Visualizer, particles and ambient light.
- Continue audio playback in the app-level provider.
- Navigate to Home after Hide.
- Reopen from Home Settings or Music Library.
- Do not place a floating overlay on Home or game screens.

Hidden mode is intentionally invisible. The absence of a Mini Player is a product decision, not a missing feature.

## 5. Motion and visual effects

- Vinyl rotation communicates playback. It must not rotate while paused, stopped or when Full Player is not visible.
- Circular Spectrum and Waveform respond to actual Analyser signal; they are not decorative fake visualizations.
- Particle Effects should be restrained, sparse and derived from the current signal or a deterministic visual response. They must not obscure the artwork or controls.
- Ambient Lighting should be subtle, use existing 1Z colors and never bloom across the whole screen.
- Pause/Hide/background transitions stop rendering work without pausing the audio engine.
- Respect `prefers-reduced-motion`: stop rotation, moving particles, animated ambient light and moving waveform/spectrum. Present static information and all controls.
- Avoid continuous high-cost work when the Player is hidden or the document is not visible.

## 6. Interaction and feedback

- Every primary control has clear pressed, disabled, focus-visible and active states.
- Use text labels or accessible names for icon-only buttons.
- Seek slider must support pointer, touch and keyboard operation and expose current time.
- Shuffle/Repeat have visible active states and accessible descriptions.
- Favorite updates the same Library Favorite record.
- Queue edits are reflected immediately and persisted.
- When audio cannot start, show a concise, actionable error; do not switch to an inaccurate “Playing” state.
- When falling back to Direct Media, communicate capability degradation in plain language.
- Do not make route navigation depend on audio success.

## 7. Settings entry points

- Music Player is reachable from the existing Home Settings dialog.
- Music Player is reachable from Music Library.
- No permanent Home game card.
- No floating Mini Player.
- Player Settings must remain available from the Full Player without burying core transport controls.

## 8. UX principles and references

Adapt, do not copy:
- Fitts's Law: forgiving thumb targets for Play/Pause and transport.
- Hick's Law: primary transport is more prominent than secondary modes and settings.
- Recognition over recall: active Repeat/Shuffle/Mix modes are visible.
- Feedback and system status: distinguish Playing, Paused, Loading, Fallback and Error.
- Cognitive load: focus the page on current track and transport; put advanced effects in settings.
- Reduced Motion and accessible focus: honor system preference and provide keyboard/touch access.

References:
- 1Z Design System and Master Design Rules.
- Apple Human Interface Guidelines — playing audio: https://developer.apple.com/design/human-interface-guidelines/playing-audio
- W3C reduced-motion technique: https://www.w3.org/WAI/WCAG22/Techniques/css/C39

## 9. Design Hard Gate checklist for implementation audit

- [ ] Vinyl is recognizable as a physical record and Album Art is part of the label.
- [ ] The screen is recognizably 1Z, not a generic music dashboard.
- [ ] Only existing palette tokens and bundled fonts are used.
- [ ] No generic purple/blue gradients, neon, gratuitous glow, glass effects or stock art.
- [ ] Player hierarchy is clear in 1–2 seconds.
- [ ] Play/Pause and essential controls meet 44×44 CSS px target.
- [ ] Thai text, tone marks and small labels are legible on iPhone 17 Pro Max.
- [ ] Safe-area insets and narrow landscape behavior are correct.
- [ ] Queue is a concise list, not repetitive dashboard cards.
- [ ] Mix/Duck/Pause labels explain their actual behavior.
- [ ] Hidden Player has no UI or Mini Player and playback continues.
- [ ] Visualizer reflects real signal and stops when hidden/backgrounded.
- [ ] Reduced Motion prevents decorative animation.
- [ ] No Home game card or game-shell overlay was added.
- [ ] All changed screens are reviewed at mobile and desktop target viewports.
- [ ] Design Audit captures source review and actual screenshots/physical viewport review separately.

## 10. Approval status

**Owner-approved overall direction:** 2026-12-23.  
**Detailed Design Proposal:** APPROVED — 2026-12-23.  
**Source-level Design Audit:** See `MUSIC-PLAYER-DESIGN-AUDIT.md`; physical screenshot/device review remains open.  
**Implementation authorization:** GRANTED — 2026-12-23.
