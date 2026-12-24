# Diagnostics and UAT

## Browser runtime diagnostics
The app reports:
- console warnings and errors;
- uncaught JavaScript errors;
- unhandled promise rejections;
- failed script, stylesheet, image, and font loads;
- online/offline transitions;
- environment mode and viewport dimensions at startup.

Diagnostic output must be useful without leaking player or account data. Sanitize email addresses, URL query strings, fragments, and common credential values. Do not collect game answers, personal data, or analytics.

## Hero carousel input diagnostics
The Hero carousel emits sampled `wheel.event` diagnostics at most once per 100 ms. Each sample records wheel deltas and mode, modifier keys, cancellation state, pointer coordinates, the event target zone (Hero copy, card, strip, overlay, or other Hero content), Hero/strip bounds, and the strip's current horizontal offset. Events omitted by sampling are counted in the next sample.

This instrumentation uses a native `wheel` listener with `passive: true`, so it cannot call `preventDefault()`; it does not change scroll position or replace browser-native wheel/trackpad behavior. It does not record text content or player/account data.

## Optional Playwright E2E evidence (non-gating)

Playwright E2E is an optional browser-regression diagnostic, not a mandatory Quality Gate. The suite records console warnings/errors, page runtime errors, failed requests, HTTP responses with status 400+, viewport and browser context, and attaches a JSON diagnostic summary. Trace, screenshot, and video are retained on failure.

The suite is isolated in `.github/workflows/phase-5-e2e.yml`, separate from `.github/workflows/phase-5-quality.yml`. Its pass/fail result does not affect the mandatory Automated Quality Checks result and does not replace Owner UAT.

The optional workflow runs for relevant source/test changes on the Phase 5 implementation branch and also declares `workflow_dispatch`. After its first run, it can be manually dispatched against the implementation branch with GitHub CLI:

```bash
gh workflow run phase-5-e2e.yml --ref feature/phase-5-finger-picker-implementation
```

GitHub only shows the Actions UI "Run workflow" button when the workflow file is present on the repository's default branch. The Phase 5 workflow separation is kept on its feature branch and does not change `main`; use the CLI/API dispatch path until the workflow is added to the default branch. See [GitHub's workflow_dispatch documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch).

## Mandatory Automated Quality Checks

The required automated checks run in this exact order:

1. TypeScript
2. Lint
3. Format
4. Unit tests
5. Production build, followed by PWA artifact verification

The mandatory workflow is `.github/workflows/phase-5-quality.yml`. E2E is intentionally not a dependency or job in this workflow.

## Owner UAT matrix
| Device / viewport | Required checks |
| --- | --- |
| iPhone 17 Pro Max portrait | Safe area, Thai text, thumb reach, routes, exit confirmation |
| iPhone 17 Pro Max landscape | Landscape instruction |
| Desktop 1366×768 | No clipped controls; game shell does not scroll |
| Desktop 1920×1080 | Balanced spacing and hierarchy |
| Installed PWA | Standalone launch, icon, theme, reload |
| Offline | Shell reopens and navigation works after a successful first load |

Record browser/OS version, exact steps, expected and actual result, screenshots/video where useful, and console diagnostics.

## Platform limits
- iOS status and home indicators remain controlled by iOS.
- Safari Add to Home Screen and installed-web-app behavior must be checked on physical hardware.
- The web platform cannot reliably force portrait orientation in Safari; use an instructional overlay.
