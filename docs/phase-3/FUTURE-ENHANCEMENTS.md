# Phase 3 — Deferred Enhancements

These items are intentionally not part of the first Spin Wheel implementation. Keep them visible for later planning so they are not lost or accidentally pulled into the initial scope.

## Deferred: sound and haptic feedback

Owner request (2026-12-18):
- Add sound effects for wheel spin start and stop.
- Add device vibration/haptic feedback at spin start and/or stop where supported.
- Review behavior separately for iPhone Safari, installed PWA, and desktop.
- Provide an accessible way to use the game without sound or vibration.
- Respect browser permissions, device capabilities, user preferences, and reduced-motion/accessibility expectations.
- Do not block core spin functionality if audio or vibration is unavailable or denied.

**Status:** Backlog only. Do not implement in the first Phase 3 delivery without explicit re-approval.

## Deferred: Preview deployment and full PWA UAT

- HTTPS Preview deployment (for example, through Vercel).
- Installed PWA standalone launch checks.
- Offline shell and navigation verification after a successful first load.

**Status:** Deferred by owner; not a blocker for preparing Phase 3 specification. Revisit as a separate deployment/UAT task.
