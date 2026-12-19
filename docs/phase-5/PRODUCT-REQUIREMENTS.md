# Phase 5 — Finger Picker Product Requirements

**Status:** Planning document created after owner approval on 2026-12-19. Implementation is not yet authorized.  
**Planning branch:** `feature/phase-5-finger-picker-planning`  
**Base:** `feature/phase-3-spin-wheel-implementation` at `9f79ddcb0bbca71344952d951e8cbe0841b647e4`  
**Scope:** Add a new game named **Finger Picker** as a separate phase.  
**Out of scope:** Changes to King's Cup, Spin Wheel, Phase 4 Home redesign, or existing game rules.

## 1. Product goal

Let a group use one shared phone or supported desktop input surface to place multiple finger markers at the same time. After a short quiet period and an automatic countdown, the game selects one marker that is still active and displays a built-in game task for the selected participant.

The phone facilitates the group. It must not require player names, a player-count setup, account creation, or a separate start button.

## 2. Source-of-truth requirements

This Phase 5 plan is grounded only in files present on the current planning branch, `feature/phase-5-finger-picker-planning`, at the branch HEAD inspected for this update.

The authoritative repository documents present on this branch are:

- `docs/design/DESIGN-SYSTEM.md`
- `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`
- `docs/design/MASTER-DESIGN-RULES.md`
- `docs/phase-1/TECHNICAL-SPECIFICATION.md`
- `docs/phase-2/TECHNICAL-SPECIFICATION.md`
- `docs/phase-3/TECHNICAL-SPECIFICATION.md`
- `docs/quality/DIAGNOSTICS-AND-UAT.md`
- `docs/product/DECISION-REVIEW-RULES.md`

Current source integration has been checked against the files present on this branch, including `src/data/games.ts`, `src/route.ts`, `src/App.tsx`, `src/pages/HomePage.tsx`, `src/components/Icon.tsx`, and `src/styles.css`.

**Source-of-truth rule:** read the actual file on the active branch before every repository task. Do not substitute chat history, memory, or files from another branch for documents absent from the active branch. If a required document or approved decision is unavailable, report the gap and stop before relying on it.

The Phase 4 documents and implementation are not present on this Phase 5 planning branch. Therefore this plan does not treat Phase 4 requirements, Hero carousel, or Phase 4 artwork files as current-branch facts. Any later integration with a different accepted Home branch requires a fresh inspection of that branch and its documents before code changes.

Phase 1–3 specifications remain authoritative for the existing app shell and games. If a Phase 5 proposal conflicts with one of them, stop and resolve the conflict with the owner before implementation.

**Owner-selected implementation baseline — 2026-12-19:** The selected Home baseline is `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec`. The owner reports the Home UAT passed for Phase 5 progression and explicitly accepts carrying the Desktop Hero horizontal-scroll issue forward as OPEN / DEFERRED because it is already documented. This exception allows Phase 5 to use this baseline; it does not claim the scroll issue is fixed or passing, and it does not constitute final Phase 4 sign-off. The decision is recorded in the Phase 4 Home UAT checklist on that baseline.

## 3. Confirmed owner decisions

The owner confirmed the following behavior during Phase 5 planning:

1. **Core mechanic:** multiple participants place a finger on the screen at the same time; the system randomly selects one active finger.
2. **Automatic start:** when no new finger has been added for a quiet period, the game starts a 3-second countdown automatically. No separate start button is used.
3. **Hold behavior:** participants keep their finger in contact while they are eligible. A lifted finger is no longer eligible.
4. **Re-entry:** a participant whose finger was lifted may touch the screen again before the countdown expires and rejoin that round.
5. **Minimum selection pool:** no player-count field or setup is required. At selection time, at least two active contact points are required; one point alone cannot be selected.
6. **Repeat participation:** the participant selected in one round may participate again in the next round. No one is excluded from later rounds.
7. **Task ownership:** the game supplies the task for the selected participant. This is not a user-entered option list and is not a group-authored task prompt.
8. **Desktop:** mouse input is supported through virtual finger markers.
9. **Game name:** Finger Picker.
10. **Touch capacity:** do not impose an app-defined maximum number of touch points. Accept as many distinct active contacts as the device and browser can report.
11. **Contact changes during countdown:** at the end of the countdown, use only contacts that are still active. A lifted contact is removed, and the same participant may rejoin with a new contact before time expires.

## 4. Approved timing defaults

The owner approved these proposed defaults:

- After the latest new finger/virtual marker is added, wait **1.5 seconds** without another new marker.
- If at least two markers remain active after that quiet period, begin a **3-second countdown**.
- New markers can still join during the countdown.
- A marker that is lifted/removed during the countdown immediately leaves the eligible pool.
- If fewer than two markers remain active when the countdown ends, do not select anyone; return to collection and wait until at least two active markers are available again.
- The random selection uses a snapshot of the active markers at the countdown deadline.

The 1.5-second quiet period is a debounce/stabilization period, not a requirement that participants hold their fingers for 1.5 seconds before being counted. A contact is eligible as soon as it is registered and remains active.

## 5. Product rules

### Group and identity

- Preserve the Phase 1 group-play context of 3+ people.
- A round requires at least two active contact points to produce a winner. The group-size requirement and active-contact threshold are distinct: the game does not ask how many people are present.
- Do not ask for player names, player count, or player identity.
- Do not store a mapping between a person and a finger marker.
- Each participant should use one finger per person. The app cannot infer whether multiple contacts belong to one person.

### Finger collection and selection

- Each distinct active touch contact represents one eligible marker.
- Every active marker has equal selection weight; screen position, contact duration, or order of entry must not change probability.
- A new contact may join while collecting or during the countdown.
- Lifting, cancelling, or losing a contact removes that marker immediately.
- A lifted participant may re-enter before the countdown deadline. The re-entry is a new active contact and is included if still active at selection time.
- Once the countdown reaches zero, take the active-contact snapshot, select one marker, and lock the round result. Contacts added after that point belong to the next round.
- Never select a marker that has already been lifted or cancelled.
- No player is excluded from the next round, including the previous winner.

### Built-in task

The owner approved the following exact Thai task bank of **30 tasks** on 2026-12-19. These are built into Finger Picker; they are not user-entered Spin Wheel options.

**Selection policy:** select uniformly from all 30 tasks. Selection is with replacement, so any task may appear again, including in consecutive rounds.

#### Owner-approved task bank

1. กล่าวคำชนแก้วประจำวง แล้วจิบหนึ่งครั้ง
2. เลือกเพื่อนหนึ่งคนมาชนแก้ว แล้วจิบพร้อมกัน
3. ชวนคนทางซ้ายชนแก้ว
4. ชวนคนทางขวาชนแก้ว
5. เลือกคนที่อยู่ตรงข้ามมาชนแก้ว
6. ชวนทั้งวงยกแก้วพร้อมกัน แล้วจิบพร้อมกัน
7. ตั้งชื่อเครื่องดื่มในแก้วตัวเอง แล้วให้วงชนแก้วตามชื่อนั้น
8. คิดคำขวัญวงเหล้า 1 ประโยค แล้วชวนทุกคนชนแก้ว
9. เลือกคนที่คิดว่าชนแก้วเก่งที่สุด แล้วชนแก้วกับคนนั้น
10. เลือกคนที่มาถึงวงเป็นคนแรก แล้วชวนชนแก้ว
11. เลือกคนที่มาถึงวงเป็นคนสุดท้าย แล้วชนแก้วต้อนรับ
12. ให้เพื่อนในวงตั้งฉายาให้คุณ แล้วชนแก้วฉลองฉายา
13. เลือกคนที่มีเครื่องดื่มสีใกล้เคียงกับคุณ แล้วชนแก้ว
14. ให้คนในวงเลือกคำชนแก้วให้คุณ แล้วกล่าวตาม
15. ยกแก้วขึ้นพูดว่า “คืนนี้เพื่อมิตรภาพ” แล้วจิบ
16. เลือกสองคนในวงให้ชนแก้วกัน ส่วนคุณเป็นคนเปิดคำชนแก้ว
17. ชวนคนที่คุณรู้จักนานที่สุดในวงชนแก้ว
18. ชวนคนที่คุณเพิ่งรู้จักในวงชนแก้ว
19. เล่าเรื่องฮา ๆ เกี่ยวกับวงนี้หนึ่งเรื่อง แล้วชนแก้ว
20. ให้ทุกคนเลือกคำหนึ่งคำสำหรับคืนนี้ แล้วกล่าวคำเหล่านั้นก่อนชนแก้วพร้อมกัน
21. เลือกคนหนึ่งคนมาเป็นคู่ชนแก้วประจำรอบนี้
22. ยกแก้วแล้วกล่าวชมคนในวงหนึ่งคน จากนั้นชนแก้วกับเขา
23. ให้คนทางซ้ายเป็นคนกล่าวคำชนแก้ว ส่วนคุณเป็นคนยกแก้วตอบ
24. เลือกคนที่คุณคิดว่ารู้จักเครื่องดื่มในวงนี้ดีที่สุด แล้วชนแก้ว
25. แต่งชื่อเมนูเครื่องดื่มใหม่ให้วง แล้วชวนทุกคนยกแก้ว
26. กล่าวคำว่า “แก้วนี้เพื่อ...” แล้วให้เพื่อนในวงเติมประโยคให้จบ
27. เลือกคนหนึ่งคนมาแข่งแต่งคำชนแก้ว ใครถูกใจวงมากกว่าชนะ แล้วชนแก้วกัน
28. ให้ทุกคนยกแก้วขึ้นพร้อมกัน แล้วเลือกหนึ่งคนเป็นผู้นำคำชนแก้ว
29. เลือกคนหนึ่งคนมาเล่าความทรงจำสนุก ๆ ในวง แล้วชนแก้วด้วยกัน
30. กล่าวปิดท้ายว่า “วงนี้ยังอีกยาว” แล้วชวนทั้งวงชนแก้ว

- Keep these 30 approved task strings as app-supplied static data.
- Do not turn them into an editor or use the Spin Wheel local option storage.
- The result screen displays the selected task together with the winning contact.

### Desktop virtual markers

- Desktop mouse clicks create virtual finger markers on the play surface.
- A click on an empty point adds a marker.
- A click within a radius of **32 CSS px** from one or more existing marker centers removes the nearest marker. Use CSS-pixel coordinates and nearest Euclidean distance.
- If no marker is within the 32 CSS px radius, add a new marker at the clicked point.
- Virtual markers remain active until removed or the round ends; this is a mouse-based approximation of simultaneous touch, not a claim that a mouse provides multi-touch.
- Use the same quiet-period, countdown, eligibility, and random-selection rules as touch input.
- Keyboard and assistive-technology support:
  - Provide an accessible **“เพิ่ม Marker”** action operable with Enter/Space.
  - Expose each active virtual marker through an accessible marker list with its own **“ลบ Marker [ลำดับ]”** action operable by keyboard and assistive technology.
  - The accessible list index is a temporary marker reference, not player identity.
  - Adding or removing a marker does not start or manually trigger the random selection; the automatic timing rules remain the only start mechanism.

## 6. First-use interaction flow

1. The group opens **Finger Picker** from the Home game choices.
2. The play surface explains briefly that each participant should place and hold one finger.
3. The first contacts appear as visible markers at their touch positions.
4. The active marker count/status updates without requiring names or player-count setup.
5. When at least two contacts are active and no new marker has been added for 1.5 seconds, a 3-second countdown begins.
6. Additional contacts may join during the countdown. Lifted/cancelled contacts are removed immediately.
7. At zero, the game snapshots active contacts and randomly selects one.
8. The selected marker is highlighted and the game displays the built-in task assigned to the selected participant.
9. The result remains understandable until the group proceeds to another round.
10. The next round admits everyone again, including the previous winner.

The result-to-next-round control and exact presentation of task content remain proposals for owner review in the Design Direction document.

## 7. In scope

- Add Finger Picker as a third game entry through the existing `games` registry.
- Add the `/games/finger-picker` route and dedicated game page.
- Add Finger Picker through the `games` registry used by both the Home Game Cards section and the existing Phase 4 Hero carousel.
- Add a dedicated `finger-picker` cover kind and bespoke 1Z SVG cover through `GameCoverArtwork`; this is required because the same registry feeds both Home surfaces. Keep the two approved existing game covers unchanged.
- Add an original Finger Picker icon using the shared inline SVG icon system and an approved existing 1Z palette token for the game shell.
- Preserve the approved Hero carousel's layout, autoplay interval, looping, scroll-snap/recenter behavior, input handling, reduced-motion behavior, copy hierarchy, and diagnostic instrumentation. The new game should appear from the data-driven registry without unrelated carousel redesign.
- Add touch multi-contact capture, active-marker rendering, timing state machine, random marker selection, and result presentation.
- Bundle the owner-approved 30-task bank as static app data; select uniformly with replacement and allow immediate repeats.
- Add Desktop mouse virtual markers with the approved 32 CSS px nearest-marker removal rule.
- Add keyboard/assistive-technology actions to add a virtual marker and remove each marker independently.
- Add the approved “เล่นอีกรอบ” control to clear all markers and return to the waiting state.
- Add focused unit, component, accessibility, and browser tests.
- Add Finger Picker UAT coverage for iPhone 17 Pro Max, installed PWA, and Desktop.

## 8. Out of scope

- Changes to King's Cup card rules, deck, session storage, or gameplay.
- Changes to Spin Wheel editor, entries, wheel geometry, selection, or local persistence.
- Reworking the existing Home layout, changing the approved Hero carousel behavior/composition, or changing the existing King's Cup and Spin Wheel artwork.
- Any Phase 4 Home change beyond adding Finger Picker's required original cover variant to the shared artwork component and allowing the data-driven Hero/Game Cards lists to include it.
- Player names, player registration, player count setup, accounts, cloud sync, networking, analytics, or a person-to-marker identity system.
- User-defined task editing, changes to the approved 30 task strings, or a task-history feature.
- Sound effects, music, or haptic feedback unless separately proposed and approved.
- Any merge, release tag, production deployment, or Phase 5 implementation authorization.

## 9. Accessibility, platform, and resilience requirements

- Mobile-first, portrait-first; primary device is iPhone 17 Pro Max Safari.
- Respect iOS safe-area insets and the shared narrow-landscape instruction.
- Keep the gameplay shell viewport-bound without horizontal or vertical page scrolling.
- Support Desktop mouse and keyboard as specified above.
- Make marker states understandable without relying only on color.
- Use visible focus and pressed feedback, accessible names, and touch targets at least 44×44 CSS px where controls are used.
- Respect `prefers-reduced-motion`; the selected marker and task must remain clear without relying on animation.
- Handle `pointerup`, `pointercancel`, and lost-contact paths without leaving stale active markers.
- Clean up timers and listeners on route change/unmount.
- A device/browser may limit simultaneous touch points. Do not invent a larger capacity or display a false maximum; accept the contacts reported by the platform.
- Core tasks and selection must work offline after the app shell is available.

## 10. Acceptance criteria

- [ ] Finger Picker appears as a third game entry and opens its own route.
- [ ] Existing King's Cup and Spin Wheel routes and game behavior remain unchanged.
- [ ] No player names or player-count setup is requested.
- [ ] The screen clearly explains one finger per participant and hold-to-participate.
- [ ] Multiple touch points are registered independently.
- [ ] There is no app-imposed maximum number of active touch points.
- [ ] A lifted/cancelled contact is removed from the active pool immediately.
- [ ] A participant can re-enter before the countdown deadline.
- [ ] At least two active contacts are required at selection time.
- [ ] The quiet period is 1.5 seconds after the most recent new marker.
- [ ] The 3-second countdown starts automatically after the quiet period when at least two markers are active.
- [ ] New contacts can join during the countdown.
- [ ] Selection uses only contacts still active at the countdown deadline.
- [ ] If fewer than two contacts remain at the deadline, no participant is selected and collection resumes.
- [ ] Active markers have equal selection probability independent of position, duration, or entry order.
- [ ] The selected marker is clearly highlighted and paired with an app-supplied task.
- [x] The exact 30-task bank is owner-approved.
- [x] Uniform selection across all 30 tasks with replacement is approved; a task may repeat immediately.
- [ ] The previous winner may participate in the next round.
- [ ] Desktop mouse can add markers and remove the nearest marker within the approved 32 CSS px radius.
- [ ] The keyboard “เพิ่ม Marker” action and per-marker “ลบ Marker [ลำดับ]” actions are operable without a mouse.
- [ ] Reduced-motion, safe-area, landscape, and no-scroll requirements pass.
- [ ] Automated format, lint, typecheck, unit, build, PWA, and applicable E2E checks pass.
- [ ] Owner UAT passes on iPhone 17 Pro Max and Desktop.
- [ ] Design Audit / Anti-AI Hard Gate passes for every Finger Picker screen and component.
- [ ] Owner explicitly approves Phase 5 before any merge, release tag, or deployment.

## 11. Open decisions before implementation

The implementation base is selected and inspected: `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec`. The owner confirmed that Home UAT passed for Phase 5 progression and explicitly accepted the documented Desktop Hero horizontal-scroll issue as a carry-forward exception. The issue remains OPEN / DEFERRED and must not be described as fixed or passed. The Phase 4 checklist retains the outstanding manual-horizontal-scroll criterion for later follow-up/final Phase 4 sign-off.

The selected Home architecture adds one integration requirement not present in the original Phase 3-based planning review: the shared `games` registry feeds both the Home Game Cards and the Hero carousel. Finger Picker therefore needs a bespoke cover variant supported by `GameCoverArtwork`; merely adding a registry entry would leave its Hero and Game Card cover incomplete. Existing artwork and carousel behavior must remain unchanged.

Detailed Finger Picker screen layout, marker geometry, keyboard-control presentation, the third game's cover composition, and final Thai microcopy remain design-review items. Present the complete implementation proposal and pass the Design Audit before source-code changes.


## 12. Phase gate

This document authorizes planning and the selected implementation baseline only. The owner has approved the four planning documents and the 30-task bank, and has selected `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec` with the recorded Desktop Hero scroll carry-forward exception. The owner must still review and explicitly approve the detailed Finger Picker screen/component proposal, including the new cover artwork and keyboard-control presentation, before source-code changes begin.

Do not merge, tag, deploy, or proceed to the next phase without separate owner approval.
