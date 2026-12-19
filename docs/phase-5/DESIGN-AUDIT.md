# Phase 5 — Finger Picker Design Audit

**Status:** Evidence audit in progress. The Chromium visual review below is limited to the attached Playwright screenshots and measured layout evidence. It is not physical-device UAT or final Owner acceptance.
**Implementation branch:** \`feature/phase-5-finger-picker-implementation\`
**Reviewed baseline:** \`de07507b0a489d93ea715c9e664503fadd42764d\` (2026-12-19)
**Owner-approved design source:** \`DESIGN-DIRECTION.md\` and \`DETAILED-UX-UI-PROPOSAL.md\`
**System references:** \`docs/design/MASTER-DESIGN-RULES.md\`, \`DESIGN-SYSTEM.md\`, and \`ANTI-AI-DESIGN-GUIDELINES.md\`

## 1. Audit scope and evidence boundary

This audit covers the Phase 5 additions and the unchanged inherited Home surfaces that render the new game:
- Home Hero Finger Picker cover and Home Game Card cover.
- Finger Picker shared game shell and back navigation.
- Mobile Play Surface: Waiting, Collecting, Countdown, and Result states.
- Desktop Play Surface + Side Rail: Waiting, Collecting, Countdown, and Result states.
- Active/selected/dimmed Marker states, Task Panel, and Replay action.
- Desktop keyboard add/remove controls and their visible focus behavior.

The prior Playwright E2E artifact tests Chromium at Mobile 390×664 (DPR 3) and Desktop 1366×768 (DPR 1); the viewport shell also checks Desktop 1920×1080. These are browser-rendered emulation results, not an iPhone 17 Pro Max, iOS Safari, or installed-PWA test.

## 2. Rendered Chromium review — gameplay

| Screen/state | Evidence | Review result | Notes |
|---|---|---|---|
| Mobile Waiting | \`finger-picker-chromium-mobile-waiting.png\` and layout JSON from [E2E Run #1](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/50455367978) | **PASS — Chromium visual review** | Instruction is visible; surface remains visually quiet; no unnecessary start control. |
| Mobile Collecting | \`finger-picker-chromium-mobile-collecting.png\` | **PASS — Chromium visual review** | Two real-position test contacts are visible; status reports the active-contact count. |
| Mobile Countdown | \`finger-picker-chromium-mobile-countdown.png\` | **PASS — Chromium visual review** | Countdown is separated in the status band and does not cover contact markers. |
| Mobile Result | \`finger-picker-chromium-mobile-result.png\`, upper/lower result screenshots and geometry JSON | **PASS — Chromium visual review** | Selected marker has double ring, diamond center and selected label; full Paper Task Panel is measured opposite the selected marker. |
| Desktop Waiting / Collecting / Countdown | Desktop screenshots and layout JSON from Run #1 | **PASS — Chromium visual review** | Touch-table surface remains dominant; Side Rail holds status/instructions and keyboard controls. |
| Desktop Result | \`finger-picker-chromium-desktop-result.png\` and layout JSON | **PASS — Chromium visual review** | Play Surface + Side Rail composition is retained; Task Panel and Replay action occupy the rail. |

### Measured layout evidence from the prior artifact

- Mobile 390×664: Play Surface 358×452 CSS px in Result state; active Marker 48×48 px; Selected Marker 68×68 px; Task Panel 332 px wide and 75.75–99.5 px high across the tested upper/lower result placements.
- Desktop 1366×768: Play Surface 976×660 CSS px; active Marker 48×48 px; Selected Marker 68×68 px; Task Panel 278×129 CSS px in the Result screenshot.
- The E2E geometry assertions checked marker containment, Task Panel containment, and at least 16 CSS px separation between the Mobile Task Panel and selected marker/label.
- The game-shell test checked no horizontal or vertical overflow at Mobile 390×664 and Desktop 1366×768 / 1920×1080.

These are test-specific measurements, not guarantees for all screen sizes or physical device safe areas.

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
| Desktop Side Rail / keyboard controls | **PARTIAL** | Control structure, 48 px add button, 44 px remove buttons and focus-visible rule exist in source. Browser-level key activation and rendered keyboard-marker evidence are pending the new E2E run. |
| Home Hero / Game Card cover | **PARTIAL** | Bespoke inline SVG cover and registry integration exist in source, and existing navigation E2E sees both entry points. New rendered screenshots and geometry checks are pending the new E2E run. |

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
| Home Hero Finger Picker cover, rendered | **PENDING** | New Playwright screenshot and geometry evidence. |
| Home Game Card Finger Picker cover, rendered | **PENDING** | New Playwright screenshot and geometry evidence. |
| Keyboard Enter/Space add and remove | **PENDING** | Real browser key presses, visible Marker state, accessible remove labels, screenshot and layout JSON. |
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
**Home rendered evidence and browser Keyboard evidence: PENDING this evidence-completion change.**
**Physical device UAT and final Owner acceptance: PENDING.**

Do not treat this partial audit as final delivery approval. Do not merge, release, deploy, close Phase 5, or change the recorded Desktop Hero horizontal-scroll exception as part of this audit.
