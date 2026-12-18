# Phase 1 — Foundation & App Shell

**Status:** Implementation in progress  
**Branch:** feature/phase-1-foundation-app-shell  
**Scope:** Front-end foundation and navigation; no playable game engine in this phase.

## Goals
Establish a stable, responsive, installable app shell for 1Z Wonglao. It must feel like a deliberately designed mobile party game, not a generic template. Primary device target is iPhone 17 Pro Max; desktop is supported.

## Product boundaries
Included:
- React + TypeScript + Vite foundation.
- Home page with Hero + Play + Game Cards.
- Two game entry points: King's Cup and Spin Wheel.
- Separate game-screen shells and a shared top-left back control.
- Confirmation before returning from a game to Home.
- Portrait-first layout and landscape warning on narrow devices.
- Home may scroll; game screens must fit the viewport without scrolling either axis.
- PWA manifest and service-worker foundation.
- Runtime diagnostics, React Error Boundary, unit tests, and Playwright E2E diagnostics.

Deferred:
- King's Cup rules, deck, card selection, round state, and game engine.
- Spin Wheel content, mechanics, repeat settings, and editor.
- Audio, music, haptics, advanced motion.
- Backend, accounts, cloud sync, multiplayer networking, and analytics.
- Full offline acceptance on physical iOS hardware.

## Product requirements
- Group mode only; 3+ people. No names or player-count setup.
- Use relative references such as phone holder, left, or opposite only if future mechanics require them.
- Phone facilitates the group; minimize time players stare at the screen.
- Home copy: **พร้อมยัง วงนี้ใครจะซวย?**
- Cards are data-driven so future games can be appended without rebuilding the layout.
- Phase 1 placeholders must not pretend to be playable games.
- Returning Home requires explicit confirmation.

## Architecture
- React 19 + TypeScript 5 + Vite 6 baseline.
- Lightweight URL route layer; no router dependency until route complexity requires it.
- CSS custom properties and a shared stylesheet for this initial shell.
- Biome for formatting/linting.
- Vitest + Testing Library for component tests.
- Playwright for desktop/mobile browser E2E.
- vite-plugin-pwa for manifest and Workbox service worker.
- No backend or third-party analytics in MVP.

## Device behavior
- Use viewport units and safe-area insets.
- Respect iOS safe areas. A web app cannot remove iOS system status indicators.
- Do not pretend to lock orientation in Safari. Show a landscape instruction overlay on narrow mobile.
- Hide visible scrollbars but preserve normal Home touch/wheel scrolling.
- Lock game shell to viewport and prevent horizontal/vertical overflow.
- Desktop target viewports: 1366×768 and 1920×1080.
- Large controls, visible focus states, accessible names.

## PWA
- Standalone display mode and portrait preference in manifest.
- Static shell assets eligible for precaching.
- iOS installation must be validated manually via Safari Add to Home Screen.
- PWA configuration does not prove full offline support; offline UAT is separate.

## Diagnostics
- React Error Boundary catches render-tree failures.
- Browser diagnostics capture console warnings/errors, runtime errors, unhandled rejections, failed resource loads, and online/offline changes.
- Redact email, query strings, fragments, and common secret/password/token patterns.
- Playwright records console/page/request failures and HTTP 4xx/5xx, plus failure screenshots/traces/video.

## Acceptance criteria
- [ ] Clean install and dependency resolution on supported Node.
- [ ] TypeScript, Biome, unit tests, and production build pass.
- [ ] Home displays both game cards.
- [ ] Each card opens its matching game shell.
- [ ] Back asks for confirmation; cancel stays in game; confirm returns Home.
- [ ] Home scrolls; scrollbar is hidden.
- [ ] Game screen has no two-axis scrolling at supported viewports.
- [ ] Safe areas and landscape warning behave as specified.
- [ ] Desktop checks at 1366×768 and 1920×1080.
- [ ] Production build emits PWA manifest and service worker.
- [ ] Playwright diagnostics capture browser failures.
- [ ] Owner completes iPhone 17 Pro Max and desktop preview UAT.
- [ ] Owner explicitly approves Phase 1 before merge/tag or Phase 2.

## Validation limitations
GitHub connector can manage repository files but cannot run npm scripts or open a real iPhone browser. Do not report tests as passed until executed in an appropriate runtime. Owner UAT is mandatory.
