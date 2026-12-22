# Phase 8 — Design Audit: Synthesized Feedback Engine, Spin Wheel & King’s Cup Card Draw Exception

**Status:** Spin Wheel source-level Design Hard Gate: **PASS for the revised 12-turn / 15,000 ms spin / 1,000 ms reveal interaction**. Automated Quality Checks for the Spin Wheel timing adjustment: **PASS — run #50954269772**. Focused Owner UAT and Owner Approval to close that timing adjustment: **RECEIVED — 2026-12-22**. King’s Cup Card Draw prototype source-level Design Hard Gate: **PASS**. King’s Cup automated Quality Checks: **PASS — GitHub Actions run #47 (`50981494899`) on commit `76d1410f618beb215d75565d68acfff612aff592`**. King’s Cup Owner UAT: **PENDING**. Phase 8 as a whole remains open.

## 1. Scope reviewed

- Shared synthesized Web Audio feedback engine and five cue APIs.
- Sound mute preference synchronization and immediate voice cleanup.
- Spin Wheel actual-motion segment tick tracking.
- Existing Sound and Haptics controls in setup and play top bars.
- King’s Cup Card Draw: one owner-supplied same-origin recording, activated by the existing card gesture, with no new UI controls and no shared-engine/gameplay coupling.
- Reduced-motion, unsupported-capability, and non-regression behavior.

This audit covers the Spin Wheel integration only. It does not authorize sound rollout to the other four games.

## 2. Design Hard Gate

| Principle | Result | Evidence |
| --- | --- | --- |
| 1Z visual and audio identity | **SOURCE REVIEW PASS; audible UAT pending** | Five bespoke synthesized cues use original oscillator/filter/envelope combinations; no stock or third-party audio files are bundled. |
| Game-specific identity | **SOURCE REVIEW PASS; audible UAT pending** | Spin Wheel uses a short tap, motion-synchronized pin ticks, and a rising result fanfare. Countdown/Punishment APIs exist but are not applied to other games in this pilot. |
| Feedback and system status | **PASS — source review** | Existing Sound/Haptics controls remain independently available and synchronized with persisted preferences. |
| Touch target and control hierarchy | **PASS — existing geometry preserved** | Existing 44 × 44 CSS px feedback controls and central wheel action remain unchanged. |
| Accessibility | **PASS — source review** | Existing semantic buttons, accessible names, pressed states, visible focus, and disabled unsupported haptics state remain. |
| Motion and reduced motion | **PASS — source review; device UAT pending** | 12 full turns over a 15,000 ms ease-out transition (`cubic-bezier(.2, .7, .55, 1)`) decelerate throughout the full spin; measured transform drives segment ticks normalized to 500°/s; a separate 1,000 ms reveal hold communicates the result-pending state. Reduced-motion skips rotation/ticks but retains the same reveal hold. |
| Failure tolerance | **PASS — source review; CI pending** | Missing/failed Web Audio is enhancement-only; sound errors do not affect winner selection, animation, or rendering. |
| Offline/runtime dependencies | **PASS — source review; CI pending** | Spin Wheel has no audio file or remote audio service; Web Audio nodes are generated at runtime. The single King’s Cup exception is same-origin and explicitly PWA-precached. |
| King’s Cup interaction feedback | **SOURCE REVIEW PASS; Owner UAT pending** | The recorded cue is attached only to the existing face-down card activation path, respects the shared Sound preference, stays silent when collecting a revealed card, and adds no button or layout changes. Playback failures remain non-blocking and are reported once per failure type. |

## 3. Non-regression review

- Random winner selection and the target-alignment formula remain unchanged; only the default full-turn count increases from 5 to 12.
- The rotor now completes 12 full turns over 15,000 ms with a progressive ease-out curve; a 15,250 ms defensive fallback starts the 1,000 ms reveal hold. The winner is committed only after the hold.
- Existing setup flow, entry validation, saved entries, wheel artwork, and result presentation remain intact.
- The former fixed 14-timeout tick schedule has been removed in favor of computed-transform boundary tracking.
- Sound does not play on Home or before the player starts a spin.
- The only recorded King’s Cup sound is the separately approved Card Draw cue on face-down card activation; collecting a face-up card remains silent.
- Countdown and Punishment are available in the shared API but are not connected to the other four games.
- No other game's gameplay, artwork, CSS, or Owner-controlled task content is changed.
- src/games/finger-picker/tasks.ts remains untouched.

## 4. Design references and principles applied

- 1Z Design System: Ink/Paper/Mustard identity, shared SVG controls, 44 × 44 CSS px touch-target guidance, and purposeful interruptible motion.
- 1Z Anti-AI Design Guidelines: original game-specific feedback rather than stock sound assets or generic decoration; action feedback must follow player input and reveal state.
- 1Z Master Design Rules: feedback/system-status clarity, Fitts's Law, recognition over recall, accessibility, and mobile-first use.
- Web Audio approach: short scheduled voices with envelopes and filters; browser activation is requested from the player's explicit action.
- King’s Cup recorded-cue approach: immediate tactile feedback on the existing draw gesture, recognition over recall, no redundant control, and a single game-specific local asset rather than generic synthesized audio.

## 5. Evidence still required

| Validation | Status |
| --- | --- |
| Baseline TypeScript, Biome Lint, Biome Format | **PASS — GitHub Actions run #34 on base commit** |
| Baseline Unit Tests | **PASS — 18 files / 147 tests; run #34** |
| Baseline Production Build and PWA output | **PASS — 17 precache entries; run #34** |
| Baseline no-audio-file / no old OGG precache checks | **PASS — run #34** |
| Revised 12-turn timing-adjustment TypeScript, Lint, Format, Unit Tests, Build and PWA | **PASS — run #50954269772** |
| King’s Cup prototype TypeScript, Biome Lint and Biome Format | **PASS — run #47 on commit `76d1410f`** |
| King’s Cup prototype Unit Tests | **PASS — 20 test files / 158 tests; run #47** |
| King’s Cup prototype Production Build and Workbox output | **PASS — run #47; 18 precache entries (559.23 KiB), including the approved local King’s Cup MP3** |
| 12 full turns with 15-second deceleration, one-second reveal hold and delayed win cue | **PASS — Owner-reported 2026-12-22; per-device details not recorded** |
| iPhone 17 Pro Max Safari synthesized audio | **PENDING — Owner UAT** |
| iPhone 17 Pro Max installed PWA synthesized audio | **PENDING — Owner UAT** |
| Actual segment tick timing in fast and decelerating motion | **PENDING — Owner UAT** |
| Sound off/on, no replay, and independent haptics | **PENDING — Owner UAT** |
| Desktop audio, keyboard, and accessibility | **PENDING — Owner UAT** |
| Reduced-motion preference | **PENDING — Owner UAT** |
| AudioContext interruption recovery on iOS | **PENDING — Owner UAT** |
| King’s Cup face-down card draw cue / face-up collection silence | **PENDING — Owner UAT** |
| King’s Cup shared Sound mute/unmute and offline PWA playback | **PENDING — Owner UAT** |
| King’s Cup unsupported / failed media diagnostic and gameplay resilience | **PENDING — Owner UAT** |

**Audit conclusion:** Source review and automated quality checks are PASS for the King’s Cup Card Draw exception, but physical-device Owner UAT remains pending. The Spin Wheel 12-turn timing adjustment retains its separately documented Owner UAT PASS and Owner Approval from 2026-12-22. Neither result closes Phase 8 as a whole.
