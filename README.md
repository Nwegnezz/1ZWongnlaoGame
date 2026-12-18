# 1Z วงเหล้า (1ZWongnlaoGame)

A mobile-first, single-device pass-and-play party game for groups of consenting adults.

## Product scope

- Two launch games: King's Cup and Spin Wheel.
- Group play only (3+ people). No player-name or player-count setup.
- The phone is the facilitator in the middle of the group.
- Phase 1 delivers the app foundation and navigation only. Gameplay is delivered in later phases.

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## Local development (PowerShell)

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

Run the browser tests after installing Playwright Chromium:

```powershell
npx playwright install chromium
npm run test:e2e
```

## Project rules and specifications

These documents are authoritative for every phase:

- [Master Design Rules](docs/design/MASTER-DESIGN-RULES.md)
- [Design System](docs/design/DESIGN-SYSTEM.md)
- [Anti-AI Design Guidelines](docs/design/ANTI-AI-DESIGN-GUIDELINES.md)
- [Decision Review Rules](docs/product/DECISION-REVIEW-RULES.md)
- [Phase 1 Technical Specification](docs/phase-1/TECHNICAL-SPECIFICATION.md)
- [Diagnostics and UAT](docs/quality/DIAGNOSTICS-AND-UAT.md)

## Git workflow

Current implementation branch: `feature/phase-1-foundation-app-shell`.

Do not merge to `main`, create a release tag, or start Phase 2 until automated checks pass, owner UAT is complete on iPhone 17 Pro Max and desktop preview, and the owner explicitly approves Phase 1.
