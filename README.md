# 1Z วงเหล้า (1ZWongnlaoGame)

Mobile-first, single-device pass-and-play party game for groups of consenting adults.

## Product scope
- Two launch games: King's Cup and Spin Wheel.
- Group play only (3+); no player-name or player-count setup.
- Phone is the facilitator in the middle of the group.
- Phase 1 is the app shell; gameplay arrives in later phases.

## Requirements
- Node.js 22 or newer
- npm 10 or newer

## Local development
```powershell
npm install
npm run dev
```

## Quality checks
```powershell
npm run typecheck
npm run lint
npm run test
npm run build
```

For browser E2E checks:
```powershell
npx playwright install chromium
npm run test:e2e
```

## Project rules
- docs/design/MASTER-DESIGN-RULES.md
- docs/design/DESIGN-SYSTEM.md
- docs/design/ANTI-AI-DESIGN-GUIDELINES.md
- docs/product/DECISION-REVIEW-RULES.md
- docs/phase-1/TECHNICAL-SPECIFICATION.md
- docs/quality/DIAGNOSTICS-AND-UAT.md

Implementation branch: feature/phase-1-foundation-app-shell.
Do not merge to main before owner UAT and explicit approval.
