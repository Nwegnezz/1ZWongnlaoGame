# Phase 2 — King's Cup Gameplay

**Status:** Implementation in progress  
**Branch:** feature/phase-2-kings-cup-gameplay  
**Base:** feature/phase-1-foundation-app-shell  
**Scope:** Fully playable King's Cup. Spin Wheel remains Phase 3.

## Approved product requirements

- Standard 52-card deck: 13 ranks × 4 suits, no Jokers.
- Shuffle before a new game; a drawn card never returns to the deck.
- The same rank uses one shared rule across all four suits. King is resolved by King draw order.
- No player names or player-count setup. Pass the phone around the group.
- Rules may refer to the player on the left, right, opposite, or the whole circle.
- King 1–3: add one sip of the drawer's alcoholic drink to the small central cup. If no central cup exists, the drawer takes one sip.
- King 4: the drawer drinks the central cup and the game ends immediately. If there is no central cup, the drawer takes one sip.
- The card itself is the only reveal/collect target. There is no separate Draw Card button.
- Tap/click is the primary interaction; upward swipe on the card is also supported.
- A revealed card stays visible until the player activates that card again to collect it and prepare the next face-down card.
- 3D flip is the default reveal motion.
- No Skip action and no non-alcoholic drink mode.
- Save session locally and restore it after reload.
- Restart requires explicit confirmation.
- A 52-card exhaustion guard displays the end state as defensive handling.

## Rule content

Ranks A through Q use the same rule across all four suits. King behavior:
- King 1: add one sip to the central cup.
- King 2: add one sip to the central cup.
- King 3: add one sip to the central cup.
- King 4: complete the final King rule and end the game.

Editable rule text is in src/data/kingsCupRules.ts. The deck definition is in src/games/kings-cup/deck.ts. The engine is independent of UI and is in src/games/kings-cup/session.ts.

## Interaction model

1. Opening /games/kings-cup restores a valid saved session, or creates and shuffles a new deck if none exists.
2. The face-down card is the only reveal target. Tap/click it or swipe upward on it.
3. The card flips to reveal rank, suit, and rule. There is no separate draw control.
4. After the group completes the rule, tap/click the face-up card or swipe upward to collect it and prepare the next face-down card.
5. The next player receives the phone and interacts with that same card object.
6. King 4 ends the game; the result panel offers a confirmed restart.
7. Back-to-Home uses the Phase 1 exit confirmation. Local save allows the game to be resumed.

The card control is a semantic button for keyboard and assistive-technology operation, but visually presents as a physical playing card, not a conventional separate UI button. Swipe is an additional path-based interaction; tap/click remains the single-pointer alternative.

## State and persistence

Session schema is versioned and contains:
- shuffled 52-card deck order;
- ordered list of drawn card IDs;
- currently revealed card ID;
- King count;
- game stage: ready, revealed, or finished;
- active Thumb Master, Buddy, and Rule Maker card references.

No player identity, name, or personal data is collected. Storage errors must not prevent in-memory play. Invalid or outdated stored data is ignored and a fresh session is created.

## Special rule lifetimes

- Thumb Master remains active until another 5 replaces it or the game ends.
- Buddy remains active until another 8 replaces it or the game ends.
- The current house rule remains active until another Q replaces it or the game ends.

Player identities are intentionally not stored. Players remember their chosen buddy and spoken house rule within the group.

## Accessibility and platform behavior

- The whole visible card is the interactive target, comfortably larger than the 44 × 44 CSS px target-size reference.
- Use a semantic button element for keyboard, assistive-technology, click, and tap operation, but do not render a separate draw control.
- Upward swipe is optional; a simple tap/click always works.
- Provide visible focus and pressed feedback.
- Respect prefers-reduced-motion; replace the 3D flip with a brief face dissolve.
- Desktop supports mouse and keyboard; iPhone supports direct touch.
- Keep safe-area insets, Thai text legibility, and no-scroll game-shell behavior.

## Anti-AI design constraints

- Design a bespoke 1Z card back with print-inspired geometry, restrained grain, and warm ink/paper/mustard colors.
- Avoid generic casino dashboards, neon gradients, glossy glass cards, random 3D objects, and repeated pill/badge patterns.
- Make the physical card the focal object. The rule panel is typographic and restrained.
- Use original inline SVG suit shapes rather than platform-dependent Unicode suit characters.
- Motion exists to communicate the card being physically turned; it is not ambient decoration.

## Acceptance criteria

- [ ] 52 unique cards; exactly 13 ranks in each suit; no Joker.
- [ ] New game shuffles and restart asks for confirmation.
- [ ] A drawn card is never repeated in the same deck.
- [ ] Tap/click on the card reveals the next card.
- [ ] Upward swipe on the card reveals/collects the card.
- [ ] No separate Draw Card button appears.
- [ ] Revealed card and rule remain visible until the card itself is activated again.
- [ ] King 1–3 use the central-cup rule.
- [ ] King 4 ends immediately and shows the final result.
- [ ] Active 5, 8, and Q rules are tracked.
- [ ] Refresh restores the current session.
- [ ] Corrupt storage does not crash the game.
- [ ] Reduced-motion preference is respected.
- [ ] Desktop and iPhone layout have no two-axis overflow.
- [ ] Typecheck, lint, unit tests, build, and E2E pass.
- [ ] Owner completes Localhost and Preview UAT on iPhone 17 Pro Max and desktop.
- [ ] Owner explicitly approves Phase 2 before merge, release tag, or Phase 3.
