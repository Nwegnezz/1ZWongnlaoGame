# 1Z วงเหล้า (1ZWongnlaoGame)

A mobile-first, single-device pass-and-play party game for groups of consenting adults.

## Product scope

- Two launch games: King's Cup and Spin Wheel.
- Group play only (3+ people). No player-name or player-count setup.
- The phone is the facilitator in the middle of the group.
- Phase 1 establishes the foundation and app shell.
- Phase 2 implements King's Cup gameplay.
- Phase 3 is reserved for Spin Wheel gameplay.

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## Local development (PowerShell)

\`\`\`powershell
npm install
npm run dev
\`\`\`

## Quality checks

\`\`\`powershell
npm run typecheck
npm run lint
npm run test
npm run build
\`\`\`

Run the browser tests after installing Playwright Chromium:

\`\`\`powershell
npx playwright install chromium
npm run test:e2e
\`\`\`

## Project rules and specifications

These documents are authoritative for every phase:

- [Master Design Rules](docs/design/MASTER-DESIGN-RULES.md)
- [Design System](docs/design/DESIGN-SYSTEM.md)
- [Anti-AI Design Guidelines](docs/design/ANTI-AI-DESIGN-GUIDELINES.md)
- [Decision Review Rules](docs/product/DECISION-REVIEW-RULES.md)
- [Diagnostics and UAT](docs/quality/DIAGNOSTICS-AND-UAT.md)
- [Phase 2 Technical Specification](docs/phase-2/TECHNICAL-SPECIFICATION.md)
- [King's Cup Card Content](docs/phase-2/KINGS-CUP-CARD-CONTENT.md)
- [Phase 2 Research and Design Rationale](docs/phase-2/RESEARCH-AND-DESIGN-RATIONALE.md)

## Git workflow

- Phase 1 baseline: \`feature/phase-1-foundation-app-shell\`.
- Phase 2 working branch: \`feature/phase-2-kings-cup-gameplay\`, based on the Phase 1 branch.
- Phase 2 must pass automated checks and owner UAT on iPhone 17 Pro Max and desktop before explicit Phase 2 approval.
- Do not merge, create a release tag, or begin Phase 3 before that approval.
