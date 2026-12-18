# Phase 3 — Spin Wheel

**Status:** Owner approved implementation on 2026-12-18.  
**Implementation branch:** `feature/phase-3-spin-wheel-implementation`  
**Base:** `feature/phase-1-foundation-app-shell` at Phase 2 merge commit `22086866679c42d6a0a847866101ba99f90945da`  
**Scope:** A user-configurable spin wheel for the existing Spin Wheel game entry.  
**Out of scope for this phase draft:** sound effects and haptic feedback (deferred).

## 1. Confirmed owner decisions

- Players provide their own wheel entries. The app must not impose predefined categories or default drinking prompts.
- Require at least 2 valid entries. There is no product-imposed maximum number of entries.
- Limit each entry to 40 user-perceived characters (grapheme clusters), so Thai vowels and tone marks are not incorrectly counted as separate visible characters. Never silently truncate text.
- Reject duplicate entries. Compare after trimming leading/trailing whitespace and normalizing Unicode; a duplicate must not create an extra weighted segment.
- The option list is saved locally and restored for the next visit on the same device.
- Use a separate setup state before entering the wheel. From the wheel screen, provide a secondary way to return to setup and edit the options.
- The wheel automatically creates one equal-angle segment for each valid entry.
- The same result may be selected again on later spins. A winning option remains eligible and is not removed or temporarily disabled.
- The winning result is shown directly on the wheel itself. Do not navigate to a separate result page.
- The wheel is activated only by tapping the central wheel control. Do not add a separate spin button elsewhere.
- Sound and vibration/haptics are deferred for a later enhancement; they are not part of the initial Phase 3 implementation.

**Platform constraint:** “No maximum” means the product will not impose an arbitrary entry-count cap. Actual capacity is still bounded by the device's memory, browser storage quota, and rendering performance. Handle those limits gracefully without silently dropping entries; the editor may scroll, while the gameplay wheel remains viewport-bound.

## 2. Product goal

Let a group quickly write its own set of outcomes, hand the same phone around, and use one tactile wheel interaction to select one outcome at random. The app supplies the wheel mechanics and visual feedback, not the party content.

## 3. First-use and return flow

1. Open Spin Wheel from the existing Home card.
2. Show a separate setup state with the locally saved option list, if one exists.
3. Let players add, edit, and remove their own options. The setup list can scroll to accommodate a large number of entries.
4. Let players paste a multiline list in one action. Each non-empty line becomes one candidate entry; blank lines are ignored and leading numbering/bullet markers are removed.
5. Preview every parsed entry before committing. Allow the owner to append to the current list or replace it, and to edit or remove invalid candidates.
6. Keep the existing one-at-a-time editor available alongside bulk paste.
7. Require at least two valid, non-empty, unique entries before continuing.
8. Enforce the 40-visible-grapheme limit without silently truncating text.
9. Save the valid option list locally. If storage is unavailable or quota is reached, keep the current in-memory setup usable and communicate that it cannot be saved for a later visit.
10. Continue to the wheel screen, which builds one equal-angle segment per valid entry.
11. Tap the center to start one spin. While spinning, prevent another activation.
12. When the wheel stops, keep the winning segment aligned with a fixed pointer and highlight it. Show the complete winning text in the wheel's center/result treatment.
13. Tap the same central control again to spin again. All configured entries remain eligible, including the previous winner.
14. Use the secondary edit-options control to return to setup. Saving changes updates the wheel when the group continues again.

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

## 5. Entry editor — confirmed validation and persistence

- Minimum: 2 valid options.
- No product-imposed maximum number of options.
- Maximum text length: 40 user-perceived characters (grapheme clusters) per option. Count Thai combining vowels and tone marks as part of the visible grapheme, not as separate characters.
- Trim leading/trailing whitespace and reject empty entries.
- Reject duplicates after trimming and Unicode normalization. Do not silently merge duplicate rows or give repeated text extra probability.
- A result appearing again after a later spin is allowed; duplicate input rows are not. These are separate rules.
- Provide inline validation and clear add, edit, and remove actions.
- Do not populate the editor with fixed categories or example choices that could be mistaken for required game content.
- Save the user's option list locally and restore it when the game is opened again on the same device.
- If local storage is unavailable or full, keep the current in-memory list usable and tell the user that the list could not be saved for the next visit.
- The editor may scroll vertically for large lists. This does not change the no-scroll requirement for the gameplay screen.
- The implementation must not silently discard entries if a device/browser resource limit is reached. Report the limitation clearly and keep existing saved data safe.

## 5.1 Bulk paste import

- Provide a multiline paste area so a group can copy a batch of tasks from Notes, chat, or another text source.
- A line break creates a new entry. Blank lines are ignored. Spaces inside a line remain part of that entry; whitespace is never used as an entry separator.
- Strip common leading list markers such as `1.`, `2)`, `-`, and `•` without changing the rest of the task text.
- Before changing the existing list, show a preview of every parsed entry.
- The owner chooses **append to current entries** (default) or **replace all current entries**. Existing entries remain unchanged until the owner confirms the preview.
- Validate the combined candidate list using the same 40-visible-grapheme, blank-entry, and duplicate rules as the one-at-a-time editor. Duplicates are checked against existing entries in append mode and within the pasted batch in both modes.
- Show each invalid entry and its reason. Allow editing or removing preview entries; do not silently skip invalid entries or import only a subset.
- Confirm import only when the resulting wheel has at least two valid, unique entries. After confirmation, the existing local persistence behavior applies.
- The one-at-a-time add/edit/remove controls remain available.

## 6. Result presentation

- Keep the wheel on screen after it stops.
- Keep the winning segment visually selected with a clear marker/highlight treatment in addition to color (for example, a strong outline or restrained print-style mark).
- Segment faces use visual markers rather than entry text: distinguish wedges with the approved Printed 1Z palette and restrained symbols or print marks. Do not force compact labels into wedges.
- Show the full winning text in a readable center treatment inside the wheel, independent of entry count or segment size.
- Do not cover the pointer or obscure which segment won.
- Do not create a separate result page, modal, or second spin button.
- The central control remains the only spin target; its label may change from “หมุน” to “หมุนอีกครั้ง” after a result.

## 7. Persistence

- Persist the user's option list locally and restore it on the next visit on the same device.
- Do not store player identities or a history of who received which result.
- Treat browser storage as best-effort: if unavailable or quota is reached, preserve in-memory play and clearly report that changes could not be saved.
- Do not overwrite a previously saved valid option list with invalid or partially parsed data.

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

## 9. Acceptance criteria

- [ ] Spin Wheel opens from the existing Home card.
- [ ] No preset category list or default outcomes are imposed.
- [ ] User can add, edit, and remove options in a separate setup state.
- [ ] User can paste multiline tasks, with each non-empty line becoming one task and common list prefixes removed.
- [ ] Bulk import previews all candidate entries before mutation and supports append or replace.
- [ ] Invalid bulk entries can be edited or removed; no partial or silent import occurs.
- [ ] One-at-a-time entry editing remains available.
- [ ] Minimum 2 valid options is enforced; there is no app-imposed maximum count.
- [ ] Each option is limited to 40 user-perceived characters (grapheme clusters), including correct Thai character counting.
- [ ] Empty options and duplicate text (after trimming and Unicode normalization) are rejected.
- [ ] Valid option lists are saved locally and restored on a later visit on the same device.
- [ ] Storage failure is communicated without disabling in-memory play or silently losing existing saved data.
- [ ] The setup editor can scroll for large lists; the wheel gameplay screen remains viewport-bound.
- [ ] The wheel creates one equal-angle segment for every valid option.
- [ ] Segment faces use visual markers rather than entry text, and the winning segment is distinguishable without relying on color alone.
- [ ] The full winning text is readable in the wheel center even when the number of segments is large.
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

## 10. Owner approval and implementation authorization

The owner has approved the visual direction documented in `DESIGN-DIRECTION.md`:

- Printed 1Z tactile wheel direction using the established palette.
- Segment treatment B: visual markers on the wedges; complete winning text in the wheel center. Wedge differentiation must not rely on color alone.

The final setup and wheel navigation labels have also been confirmed:
- Setup-to-wheel action: **“ไปที่วงล้อ”**.
- Secondary wheel-screen action to return to setup: **“แก้ตัวเลือก”**.

All currently listed product and visual decisions are resolved. The owner explicitly approved implementation on 2026-12-18. Work is authorized on the dedicated implementation branch; merging or release remains subject to CI, desktop and iPhone UAT, and a separate explicit merge approval.

The 40-character limit uses visible grapheme units counted with `Intl.Segmenter` where available. Thai combining vowels and tone marks stay with their base consonant. Preposed vowels (`เ แ โ ใ ไ`) join the following consonant cluster, while trailing vowel signs such as `า` and `ะ` join the preceding consonant cluster instead of counting separately. For example, `เก่ง` counts as two visible grapheme units. Do not count UTF-16 code units or silently truncate. A fallback is included for browsers that lack `Intl.Segmenter`.

## 11. Explicitly deferred

Sound effects and haptic feedback for spin start/stop are recorded in `FUTURE-ENHANCEMENTS.md` and must not be added to the first Phase 3 implementation unless re-scoped and approved.
