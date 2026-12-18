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

## Playwright evidence
The E2E suite records console warnings/errors, page runtime errors, failed requests, HTTP responses with status 400+, viewport and browser context, and attaches a JSON diagnostic summary. Trace, screenshot, and video are retained on failure.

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
