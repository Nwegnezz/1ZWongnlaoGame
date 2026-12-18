# Phase 3 — Spin Wheel (Draft for Owner Review)

**Status:** Specification draft only — implementation is not yet authorized.  
**Planning branch:** `docs/phase-3-spin-wheel-planning`  
**Base:** `feature/phase-1-foundation-app-shell` at Phase 2 merge commit `22086866679c42d6a0a847866101ba99f90945da`  
**Scope:** A user-configurable spin wheel for the existing Spin Wheel game entry.  
**Out of scope for this phase draft:** sound effects and haptic feedback (deferred).

## 1. Confirmed owner decisions

- Players provide their own wheel entries. The app must not impose predefined categories or default drinking prompts.
- The wheel automatically creates one segment for each entered option.
- The same result may be selected again on later spins. An option is never removed or temporarily disabled because it has already won.
- The winning result is shown on the wheel itself. Do not navigate to a separate result page.
- The wheel is activated only by tapping the central wheel control. Do not add a separate spin button elsewhere.
- Sound and vibration/haptics are deferred for a later enhancement; they are not part of the initial Phase 3 implementation.

## 2. Product goal

Let a group quickly write its own set of outcomes, hand the same phone around, and use one tactile wheel interaction to select one outcome at random. The app supplies the wheel mechanics and visual feedback, not the party content.

## 3. Proposed first-use flow

1. Open Spin Wheel from the existing Home card.
2. Show an entry setup state where players can add, edit, and remove their own options.
3. Require at least two valid entries before allowing the group to continue.
4. Build a wheel with one equally sized segment per valid entry.
5. Start the wheel screen. The central wheel button is the only spin control.
6. Tap the center to start one spin. While spinning, prevent another activation.
7. When the wheel stops, keep the winning segment aligned with a fixed pointer and highlight it. Show the complete winning text in the wheel's center/result treatment.
8. Tap the same central control again to spin again. All configured entries remain eligible.
9. Provide a clear way to return to edit the options; editing must not be confused with the central spin interaction.

## 4. Wheel and selection behavior

- Each valid entry maps to exactly one segment.
- Segment angles are equal: `360° / number of entries`. Do not weight outcomes by text length or position.
- Every segment remains eligible on every spin, including the previous winner.
- Use uniform random selection across configured entries. Keep the selection function independent from the animation so it can be unit-tested deterministically.
- The spin animation must visually finish at the segment selected by the selection function; do not let the animation choose a different result.
- Use one fixed pointer/indicator so the user can clearly see which segment won.
- The final result remains visible until the next spin begins or the player edits the options.
- Prevent double spins while an animation is in progress.
- Do not add a history list, result elimination, player names, player count, or automatic content suggestions unless separately approved.

## 5. Entry editor — proposed validation rules

These values are recommendations for review, not yet owner-approved:

- Minimum: 2 non-empty options.
- Suggested maximum for the first release: 8 options, to keep Thai labels legible on a phone-sized wheel. Revisit this only if a tested layout can preserve legibility at higher counts.
- Trim leading/trailing whitespace. Reject empty entries.
- Proposed maximum input length: 40 characters per entry. Do not silently truncate text.
- Proposed behavior for exact duplicate text: reject duplicates after trimming, to avoid accidental duplicate weighting. This is distinct from the confirmed rule that a winning option can appear again on later spins.
- Provide clear inline validation and a visible way to add, edit, and remove entries.
- Do not populate the editor with fixed categories or example choices that could be mistaken for required game content.

## 6. Result presentation

- Keep the wheel on screen after it stops.
- Keep the winning segment visually selected (for example, higher contrast, an outline, or a restrained highlight).
- Show the full winning text in a readable center treatment inside the wheel. The full text must not depend on tiny segment lettering.
- Do not cover the pointer or obscure which segment won.
- Do not create a separate result page, modal, or second spin button.
- The central control remains the only spin target; its label may change from “หมุน” to “หมุนอีกครั้ง” after a result.

## 7. Persistence — proposed behavior

Recommended for review: save the user's option list locally on the device so it can be reused after a refresh. Do not store player identities or a history of who received which result. If storage is unavailable, keep the current in-memory wheel usable and explain that the list will not survive a reload.

Whether options should persist between visits is an owner decision before implementation.

## 8. Platform, accessibility, and resilience

- Mobile-first, portrait-first, targeting iPhone 17 Pro Max Safari.
- Keep the game viewport-bound with safe-area support and no page scrolling during play.
- Retain the shared 1Z Home navigation and exit confirmation behavior.
- Use a semantic button for the center wheel control, with a generous touch target and visible focus state.
- Expose the selected result through an accessible live region.
- Respect `prefers-reduced-motion`: skip or greatly reduce the spinning animation but still reveal the exact randomly selected result.
- Prevent repeated activation while spinning and handle component unmount/navigation without leaving timers or animation callbacks active.
- Desktop must support mouse and keyboard activation without changing the core interaction model.
- No backend, account, or player identity is required.

## 9. Acceptance criteria draft

- [ ] Spin Wheel opens from the existing Home card.
- [ ] No preset category list or default outcomes are imposed.
- [ ] User can add, edit, and remove options.
- [ ] Empty options are rejected and minimum entry count is enforced.
- [ ] The wheel creates one equal-angle segment for every valid option.
- [ ] The wheel's labels and selected-result treatment remain readable on the target phone.
- [ ] Tapping the center control starts exactly one spin.
- [ ] No separate spin button appears.
- [ ] The animation stops on the same option returned by the random-selection function.
- [ ] Every option remains eligible after being selected; repeats across spins work.
- [ ] The result is displayed on the wheel, not on a separate page.
- [ ] The user can edit the option list without accidental spins.
- [ ] Reduced-motion behavior remains usable and communicates the winner.
- [ ] Safe area, no-scroll gameplay, and orientation notice work on iPhone.
- [ ] Desktop layout and keyboard activation work.
- [ ] Typecheck, lint, unit tests, build, PWA checks, and E2E pass.
- [ ] Owner UAT is completed on iPhone 17 Pro Max and Desktop before Phase 3 approval.

## 10. Owner decisions still required before implementation

1. Confirm the proposed limits: minimum 2, maximum 8 options, maximum 40 characters per option.
2. Decide whether identical option text should be rejected or intentionally allowed as separate weighted segments.
3. Decide whether the option list should be saved locally and restored on a later visit.
4. Confirm whether the entry editor is a separate setup state before the wheel, or an editable panel accessible from the wheel screen.
5. Approve the wheel/result visual direction in `DESIGN-DIRECTION.md`.

## 11. Explicitly deferred

Sound effects and haptic feedback for spin start/stop are recorded in `FUTURE-ENHANCEMENTS.md` and must not be added to the first Phase 3 implementation unless re-scoped and approved.
