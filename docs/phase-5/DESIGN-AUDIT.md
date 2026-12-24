# Phase 5 — Finger Picker Design Audit

**Status:** Updated Home Game Card surface and Finger Picker cover passed Chromium review on 2026-12-19 at source-test commit `0a7bb9a4c8f872f46c1463dd65c52220ca4712be`. This audit remains separate from physical-device UAT and final Owner acceptance.
**Implementation branch:** `feature/phase-5-finger-picker-implementation`
**Reviewed source-test commit:** `0a7bb9a4c8f872f46c1463dd65c52220ca4712be` (2026-12-19)
**Owner-approved design source:** `DESIGN-DIRECTION.md` and `DETAILED-UX-UI-PROPOSAL.md`
**System references:** `docs/design/MASTER-DESIGN-RULES.md`, `DESIGN-SYSTEM.md`, and `ANTI-AI-DESIGN-GUIDELINES.md`

## 1. Audit scope and evidence boundary

This audit covers the Phase 5 additions and the unchanged inherited Home surfaces that render the new game:
- Home Hero Finger Picker cover and Home Game Card cover.
- Finger Picker shared game shell and back navigation.
- Mobile Play Surface: Waiting, Collecting, Countdown, and Result states.
- Desktop Play Surface + Side Rail: Waiting, Collecting, Countdown, and Result states.
- Active/selected/dimmed Marker states, Task Panel, and Replay action.
- Desktop keyboard add/remove controls and their visible focus behavior.

The Playwright E2E artifact for [Optional E2E Run #4](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50456374056) tests Chromium at Mobile 390×664 (DPR 3) and Desktop 1366×768 (DPR 1); the viewport shell also checks Desktop 1920×1080. Home cover evidence is captured at Mobile 390×664 and Desktop 1366×768. These are browser-rendered emulation results, not an iPhone 17 Pro Max, iOS Safari, or installed-PWA test.

## 2. Rendered Chromium review — gameplay

| Screen/state | Evidence | Review result | Notes |
|---|---|---|---|
| Mobile Waiting | `finger-picker-chromium-mobile-waiting.png` and layout JSON from [Optional E2E Run #4](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50456374056) | **PASS — Chromium visual review** | Instruction is visible; surface remains visually quiet; no unnecessary start control. |
| Mobile Collecting | `finger-picker-chromium-mobile-collecting.png` | **PASS — Chromium visual review** | Two real-position test contacts are visible; status reports the active-contact count. |
| Mobile Countdown | `finger-picker-chromium-mobile-countdown.png` | **PASS — Chromium visual review** | Countdown is separated in the status band and does not cover contact markers. |
| Mobile Result | `finger-picker-chromium-mobile-result.png`, upper/lower result screenshots and geometry JSON | **PASS — Chromium visual review** | Selected marker has double ring, diamond center and selected label; full Paper Task Panel is measured opposite the selected marker. |
| Desktop Waiting / Collecting / Countdown | Desktop screenshots and layout JSON from Run #1 | **PASS — Chromium visual review** | Touch-table surface remains dominant; Side Rail holds status/instructions and keyboard controls. |
| Desktop Result | `finger-picker-chromium-desktop-result.png` and layout JSON | **PASS — Chromium visual review** | Play Surface + Side Rail composition is retained; Task Panel and Replay action occupy the rail. |

## 2A. Home artwork and Keyboard evidence — Optional E2E Run #4

| Surface / interaction | Evidence | Review result | Notes |
|---|---|---|---|
| Desktop Hero cover | `home-hero-finger-picker.png` | **PASS — Chromium visual review** | Bespoke Finger Picker artwork is visible in the Hero slide; measured 340×356.19 CSS px and fully inside the 1366×768 Hero button bounds. |
| Mobile Hero cover | `home-hero-finger-picker.png` | **PASS — Chromium visual review** | Artwork remains visible at Mobile 390×664; measured 182×190.66 CSS px and fully inside the Hero button bounds. |
| Desktop Game Card cover | `home-card-finger-picker.png` | **PASS — Chromium visual review** | The cover is distinct and legible within the 572×248 CSS px card; SVG bounds are 168×176 CSS px. |
| Mobile Game Card cover | `home-card-finger-picker.png` | **PASS — Chromium visual review** | The cover remains legible within the 354×224 CSS px card; SVG bounds are 120.83×126.58 CSS px. |
| Desktop Keyboard controls | `finger-picker-keyboard-two-markers.png` and `finger-picker-keyboard-two-markers-layout.json` | **PASS — browser key-activation review** | Enter adds the first Marker; Space adds the second; Space removes Marker 2; Enter removes Marker 1. Accessible remove labels remain available and the focused Add button shows a visible outline. |

Geometry checks confirm both Home SVG covers remain inside their corresponding Hero/Game Card bounds. The Keyboard-created 48×48 CSS px Markers are both inside the 976×660 CSS px Play Surface at Desktop 1366×768. The E2E test ran in Chromium Desktop; the Mobile-project skip is expected because the Keyboard Side Rail is Desktop-only.

Screenshots, layout JSON and the full test report are retained in [the Optional E2E Run #4 artifact](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50456374056/artifacts/17297017013).

### Measured layout evidence from the prior artifact

- Mobile 390×664: Play Surface 358×452 CSS px in Result state; active Marker 48×48 px; Selected Marker 68×68 px; Task Panel 332 px wide and 75.75–99.5 px high across the tested upper/lower result placements.
- Desktop 1366×768: Play Surface 976×660 CSS px; active Marker 48×48 px; Selected Marker 68×68 CSS px; Task Panel 278×129 CSS px in the Result screenshot. Keyboard-created Markers also measure 48×48 CSS px and remain within this surface.
- The E2E geometry assertions checked marker containment, Task Panel containment, and at least 16 CSS px separation between the Mobile Task Panel and selected marker/label.
- The game-shell test checked no horizontal or vertical overflow at Mobile 390×664 and Desktop 1366×768 / 1920×1080.

These are test-specific measurements, not guarantees for all screen sizes or physical device safe areas.

## 2B. Initial Home cover color check — superseded by Owner feedback

| Surface / comparison | Evidence | Review result | Notes |
|---|---|---|---|
| Hero: King's Cup vs Finger Picker | Initial paired Hero screenshots and computed colors in [Optional E2E Run #5](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50458064771) | **PASS — unchanged Hero surface colors** | King's Cup remains Mustard and Finger Picker remains Ink. The approved Hero Ink overlay/composition was not part of the card-surface correction. |
| Initial Game Card color comparison | Initial paired Game Card screenshots and computed styles in Run #5 | **SUPERSEDED — visual defect confirmed** | The check compared King's Cup Mustard with Finger Picker Ink but did not compare the Finger Picker surface with the Home page's Ink background. Both resolved to `rgb(25, 24, 20)`, so the third card visually merged into the page. The earlier PASS was insufficient and is not the accepted current result. |
| Initial Finger Picker cover | Initial Hero and Game Card screenshots in Run #5 | **SUPERSEDED** | The earlier Paper sheet and small contact marks did not establish a sufficiently distinct game-card object. The artwork is revised and reviewed in section 2C. |
| Palette contrast calculation | Repository tokens in `docs/design/DESIGN-SYSTEM.md` | **PASS — source calculation** | Ink `#191814` on Paper `#F2EBDD` gives 14.98:1 contrast. The correction uses only existing palette tokens. |

The Run #5 screenshots and report are retained as historical evidence in [the original Optional E2E artifact](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50458064771/artifacts/17297094569). The color difference from King's Cup alone did not prove sufficient separation from the Home background.

## 2C. Corrected Game Card surface and artwork — Optional E2E Run #6

| Surface / comparison | Evidence | Review result | Notes |
|---|---|---|---|
| Home page background | Computed style assertion in [Optional E2E Run #6](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50462525500) | **PASS — Chromium** | Home background is Ink `rgb(25, 24, 20)`. |
| All three Game Card surfaces | Computed style assertions and paired King's Cup / Finger Picker screenshots in Run #6 | **PASS — Chromium visual + computed-style review** | King's Cup is Mustard `rgb(228, 182, 79)`; Spin Wheel is Brick `rgb(185, 87, 64)`; Finger Picker is Paper `rgb(242, 235, 221)`. The third card is now visibly distinct from the Home background and the other two games. |
| Finger Picker Game Card text and boundary | Computed style assertions in Run #6 | **PASS — Chromium** | Text is Ink `rgb(25, 24, 20)`; the card has a 2 px Ink border. Ink-on-Paper contrast is 14.98:1. |
| Finger Picker cover object | Desktop and Mobile `home-card-finger-picker.png` screenshots in Run #6 | **PASS — Chromium visual review** | The revised artwork uses an outlined Paper backing sheet, a dark Ink print plate, three separately colored contact marks, and one prominent Brick double-ring / Mustard Diamond selection mark. |
| Hero background surface | Hero cover screenshots and computed styles in Run #6 | **PASS — preserved** | Finger Picker's Hero surface remains Ink `rgb(25, 24, 20)`; the Phase 4 Hero composition, overlay, carousel geometry, and behavior are unchanged. The shared cover artwork is updated but Hero surface styling is not. |
| Artwork geometry | Run #6 geometry JSON | **PASS — Chromium** | Finger Picker SVG remains inside both Hero and Game Card bounds at Mobile 390×664 and Desktop 1366×768. Game Card cover measured 119.31×124.98 CSS px on Mobile and 168×176 CSS px on Desktop. |

The E2E test also verifies that the Finger Picker Game Card color differs from the actual Home background, and checks all three game-card surface colors together. Optional E2E Run #6 completed with **22 passed, 4 expected skips, 0 failures, and 0 flaky tests**; browser diagnostics were empty. Screenshots, computed-style values, geometry JSON, and the Playwright report are retained in [the latest Optional E2E artifact](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50462525500/artifacts/17299651899).

This is Chromium evidence only. It does not replace physical iPhone 17 Pro Max Safari / installed-PWA UAT or Owner acceptance.

## 3. Source and design-system review

| Element | Audit result | Design rationale |
|---|---|---|
| Palette | **PASS — source review** | Uses the established Ink / Ink Soft / Paper / Paper Deep / Mustard / Brick / Olive tokens; no new accent token was introduced. |
| Typography | **PASS — source review** | Uses the bundled 1Z display/body font system; task copy is 18 px on Mobile and 19 px in the shared base rule. Actual iOS Thai glyph metrics remain a device-UAT item. |
| Play Surface | **PASS — source review** | Dominant Ink Soft surface with restrained print-registration detail; no player-slot grid or setup UI. |
| Active Marker | **PASS — source review** | 48×48 px ring, centered contact mark and registration ticks; position follows actual contact coordinates. |
| Selected Marker | **PASS — source review + Chromium screenshot** | 68×68 px double ring and diamond center plus a text label; selection is not communicated by color alone. |
| Task Panel | **PASS — source review + Chromium screenshot** | Paper surface, Brick kicker, readable full task copy, and no ellipsis or expansion action. |
| Replay action | **PASS — source review + Chromium screenshot** | One 52 px-high primary next-round control; clears the round and returns to Waiting. |
| Desktop Side Rail / keyboard controls | **PASS — browser key-activation review** | Enter and Space keyboard activation passed; each Marker has its own labelled remove action. The focused control displays the visible 3 px outline. Screen-reader/assistive-technology behavior remains pending. |
| Home Hero / Game Card cover | **PASS — Chromium visual review** | Revised bespoke Finger Picker SVG is rendered inside both Home surfaces at Desktop and Mobile sizes; screenshots and cover-within-container geometry assertions passed. The Game Card now uses its separate Paper surface; Hero surface styling remains Ink. |
| Home cover color identity | **PASS — source + Chromium** | Hero Finger Picker remains Ink. Game Cards resolve to Mustard (King's Cup), Brick (Spin Wheel), and Paper (Finger Picker) against the Ink Home background; Finger Picker uses Ink text and a 2 px Ink boundary. |

## 4. Anti-AI Design Hard Gate

| Guideline | Result | Finding |
|---|---|---|
| No default purple/blue or neon gradients | **PASS — source review** | The game uses flat 1Z palette tokens; no such gradient appears in the Finger Picker artwork or controls. |
| No gratuitous glass, blur or glow | **PASS — source review** | No glass panels, blur effects or glow treatments. |
| No stock imagery, unrelated illustration packs or random 3D | **PASS — source review** | The Hero/Game Card artwork and game markers are bespoke inline SVG/CSS geometry. |
| No repetitive dashboard cards/pills or fake metrics | **PASS — source review** | The play experience is a shared surface with touch marks and one task panel; contact count is functional status, not a player setup field. |
| No generic casino/roulette styling | **PASS — source review** | No casino felt, poker tropes, wheel segments or glossy casino motifs. |
| Visual treatment solves a product problem | **PASS — source and screenshot review** | Marks identify active contacts; double ring/diamond identifies the selected contact; the Task Panel keeps the full instruction visible. |

## 5. Remaining evidence and acceptance gates

| Item | Status | Required evidence |
|---|---|---|
| Home Hero Finger Picker cover, rendered | **PASS — Chromium only** | Updated artwork screenshots and cover-in-Hero geometry assertions in Optional E2E Run #6. Hero surface styling and carousel behavior remain unchanged. |
| Home Game Card Finger Picker cover, rendered | **PASS — Chromium only** | Paper surface, Ink text / 2 px border, revised artwork screenshots, all-three-card color comparisons, and cover-in-card geometry assertions in Optional E2E Run #6. |
| Keyboard Enter/Space add and remove | **PASS — Chromium Desktop only** | Enter/Space add/remove, visible focus, accessible remove names, screenshot and measured marker bounds passed. Screen-reader testing remains pending. |
| iPhone 17 Pro Max Safari — portrait / landscape | **PENDING** | Owner-run physical-device UAT, including Thai text, multi-touch and safe area. |
| iPhone 17 Pro Max installed PWA | **PENDING** | Owner-run standalone launch and gameplay UAT. |
| Reduced motion and assistive technology | **PENDING** | Browser/device verification with the relevant OS accessibility settings and assistive technology. |
| Offline operation | **PENDING** | Owner UAT after successful app-shell load. |
| Desktop owner UAT | **PENDING** | Owner check at 1366×768 and 1920×1080, including mouse and Keyboard workflows. |
| Desktop Hero horizontal-scroll | **OPEN / DEFERRED** | Existing owner-approved carry-forward exception; preserve unchanged and do not represent as fixed or passed. |
| Final Design Audit / Phase 5 sign-off | **PENDING** | Review new evidence, resolve any failures, then obtain explicit Owner acceptance. |

## 6. UX principles and references applied

- **Fitts's Law:** play surface is the primary interaction area; add/remove/replay controls use generous 44–52 px targets.
- **Recognition over recall:** marker locations and selection state are visible; task wording is shown in full rather than requiring memorization.
- **Feedback and system status:** contact count, quiet period, countdown and result communicate state changes.
- **Cognitive load / Hick's Law:** no player setup, names, manual start, or competing action controls.
- **WCAG keyboard operability:** native buttons provide Enter/Space activation paths; this audit requires browser-level proof rather than relying only on component unit tests.
- **1Z visual identity:** print-inspired touch-table, bespoke registration marks, Chonburi / Anuphan, and established warm Ink/Paper/Mustard/Brick/Olive palette.

Reference sources are the repository's approved Master Design Rules, Design System, Anti-AI Design Guidelines, and Detailed UX/UI Proposal. External pattern libraries are inspiration only; their branded compositions are not copied.

## 7. Audit decision

**Gameplay visual review in Chromium: PASS for the recorded screenshots and measured layouts.**
**Source-level Design System / Anti-AI review: PASS for the reviewed Finger Picker visual language.**
**Corrected Home Game Card surface/artwork and browser Keyboard key activation: PASS in Chromium Desktop/Mobile as applicable (Optional E2E Run #6 for Home; prior Run #4 for Keyboard).**
**Physical device UAT, screen-reader/assistive-technology review, reduced-motion verification, and final Owner acceptance: PENDING.**

Automated verification on source-test commit `0b72c7cce98c92c3a6ff4094543c1f6a70b5ad89`: [Quality Workflow #60 PASS](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50456374053); [Optional E2E Run #4 PASS — 22 passed, 4 expected skips, 0 failures, 0 flaky](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50456374056). Browser diagnostics were empty for all completed tests.

This remains a Chromium evidence audit, not final delivery approval. Physical iPhone 17 Pro Max Safari/PWA UAT, assistive-technology testing, and final Owner acceptance remain outstanding. Do not merge, release, deploy, close Phase 5, or change the recorded Desktop Hero horizontal-scroll exception as part of this audit.
