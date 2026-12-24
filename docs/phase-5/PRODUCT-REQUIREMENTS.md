# Phase 5 — Finger Picker Product Requirements

**Status:** Owner-approved Product Requirements (2026-12-19). Implementation is authorized under the approved Phase 5 plan after the Baseline Quality Gate passed on 2026-12-19.  
**Planning source:** `feature/phase-5-finger-picker-planning`  
**Implementation branch:** `feature/phase-5-finger-picker-implementation`, based on verified remediation HEAD `24ffc31f32aa32444a98cf5bef3551c19abe029f`  
**Scope:** Add a new game named **Finger Picker** as a separate phase.  
**Out of scope:** Changes to King's Cup, Spin Wheel, Phase 4 Home redesign, or existing game rules.

## Current Owner Amendment — 2026-12-21

The Owner confirms that the 12 entries currently present in `src/games/finger-picker/tasks.ts` are the authoritative Finger Picker task bank. This Owner-edited source is the current source of truth for task content and count. The earlier 30-task approval dated 2026-12-19 is retained below as historical product-decision evidence, but it is superseded for current gameplay. Selection is uniform across the current 12 entries and uses replacement, so immediate repeats remain allowed. Do not edit, reformat, regenerate, or overwrite `tasks.ts` as part of this quality remediation.

## 1. Product goal

Let a group use one shared phone or supported desktop input surface to place multiple finger markers at the same time. After a short quiet period and an automatic countdown, the game selects one marker that is still active and displays a built-in game task for the selected participant.

The phone facilitates the group. It must not require player names, a player-count setup, account creation, or a separate start button.

## 2. Source-of-truth requirements

This implementation branch, `feature/phase-5-finger-picker-implementation`, contains the approved Phase 4 Home source baseline, the two-file Baseline Quality Gate remediation, and these Phase 5 planning documents copied from the approved planning branch.

The implementation parent is `fix/phase-4-baseline-quality-gate` at `24ffc31f32aa32444a98cf5bef3551c19abe029f`. It descends from the owner's selected Phase 4 Home branch and its latest UAT documentation commit `2c506048a709f7dc6695e23138196386a6a32145`. The Phase 4 feature branch and `main` remain unchanged.

Authoritative documents present in this branch include:

- `docs/phase-5/PRODUCT-REQUIREMENTS.md`
- `docs/phase-5/TECHNICAL-SPECIFICATION.md`
- `docs/phase-5/DESIGN-DIRECTION.md`
- `docs/phase-5/DETAILED-UX-UI-PROPOSAL.md`
- `docs/phase-5/IMPLEMENTATION-PLAN.md`
- `docs/phase-5/UAT-CHECKLIST.md`
- `docs/design/DESIGN-SYSTEM.md`
- `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`
- `docs/design/MASTER-DESIGN-RULES.md`
- `docs/quality/DIAGNOSTICS-AND-UAT.md`
- Phase 1–3 technical specifications and product decision review rules.

The Phase 4 implementation files re-inspected on this branch include `src/data/games.ts`, `src/route.ts`, `src/App.tsx`, `src/pages/HomePage.tsx`, `src/components/Icon.tsx`, `src/components/GameCoverArtwork.tsx`, `src/components/HeroGameCarousel.tsx`, and `src/styles.css`.

**Source-of-truth rule:** inspect actual files on the active implementation branch before every repository task. Do not substitute chat history, memory, or planning-branch content for the active source. If a required document or approved decision is unavailable, report the gap and stop before relying on it.

**Owner-selected Home baseline — 2026-12-19:** The owner selected `feature/phase-4-home-card-artwork` at `c8aae1b98e02361a1a8f0e7bec5d584f0b16f9ec`. Its latest commit `2c506048a709f7dc6695e23138196386a6a32145` only records the Home UAT verdict. The independent remediation branch was created from that latest commit and passed all seven owner-run local Quality Gate checks at `24ffc31f32aa32444a98cf5bef3551c19abe029f`. The implementation branch inherits those fixes. The Desktop Hero horizontal-scroll issue remains OPEN / DEFERRED and must not be described as fixed or passed.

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

The Owner originally approved the following exact Thai task bank of **30 tasks** on 2026-12-19. This list is retained as historical decision evidence only. On 2026-12-21, the Owner confirmed that the 12 entries in `src/games/finger-picker/tasks.ts` supersede this historical bank for current gameplay. These tasks are built into Finger Picker; they are not user-entered Spin Wheel options.

**Historical selection policy (superseded 2026-12-21):** select uniformly from the historical 30 tasks with replacement.

**Current selection policy (Owner-confirmed 2026-12-21):** select uniformly from the 12 entries in `src/games/finger-picker/tasks.ts` with replacement, so a task may repeat immediately.

#### Historical Owner-approved 30-task bank (superseded for current gameplay)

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

- Keep the current 12 Owner-edited task strings in `src/games/finger-picker/tasks.ts` as static local data; this file remains Owner-controlled.
- Do not edit or reformat the Owner-controlled task file, turn the bank into an editor, or use the Spin Wheel local option storage.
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

The result-to-next-round control, task presentation, marker geometry, mobile/desktop layout, keyboard controls, Home cover/icon direction, and Thai microcopy are recorded as Owner Approved in `DETAILED-UX-UI-PROPOSAL.md` (2026-12-19).

## 7. In scope

- Add Finger Picker as a third game entry through the existing `games` registry.
- Add the `/games/finger-picker` route and dedicated game page.
- Add Finger Picker through the `games` registry used by both the Home Game Cards section and the existing Phase 4 Hero carousel.
- Add a dedicated `finger-picker` cover kind and bespoke 1Z SVG cover through `GameCoverArtwork`; this is required because the same registry feeds both Home surfaces. Keep the two approved existing game covers unchanged.
- Add an original Finger Picker icon using the shared inline SVG icon system and an approved existing 1Z palette token for the game shell.
- Preserve the approved Hero carousel's layout, autoplay interval, looping, scroll-snap/recenter behavior, input handling, reduced-motion behavior, copy hierarchy, and diagnostic instrumentation. The new game should appear from the data-driven registry without unrelated carousel redesign.
- Add touch multi-contact capture, active-marker rendering, timing state machine, random marker selection, and result presentation.
- Use the current 12-entry Owner-confirmed bank in `src/games/finger-picker/tasks.ts`; select uniformly with replacement and allow immediate repeats.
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
- User-defined task editing, unapproved changes to the current 12 Owner-edited task strings, or a task-history feature.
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
- [x] Owner confirmed the current 12-entry task bank in `src/games/finger-picker/tasks.ts` on 2026-12-21.
- [x] Uniform selection across the current 12 entries with replacement is confirmed; a task may repeat immediately.
- [ ] The previous winner may participate in the next round.
- [ ] Desktop mouse can add markers and remove the nearest marker within the approved 32 CSS px radius.
- [ ] The keyboard “เพิ่ม Marker” action and per-marker “ลบ Marker [ลำดับ]” actions are operable without a mouse.
- [ ] Reduced-motion, safe-area, landscape, and no-scroll requirements pass.
- [ ] Automated format, lint, typecheck, unit, build, PWA, and applicable E2E checks pass.
- [ ] Owner UAT passes on iPhone 17 Pro Max and Desktop.
- [ ] Design Audit / Anti-AI Hard Gate passes for every Finger Picker screen and component.
- [ ] Owner explicitly approves Phase 5 before any merge, release tag, or deployment.

## 11. Implementation baseline and approved decisions

The owner-selected Phase 4 Home baseline and its carry-forward exception are recorded in `docs/phase-4/HOME-UAT-CHECKLIST.md` at the selected baseline. The source baseline is now carried into this branch through `fix/phase-4-baseline-quality-gate` at `24ffc31f32aa32444a98cf5bef3551c19abe029f`. The Desktop Hero horizontal-scroll issue remains OPEN / DEFERRED.

The approved Home architecture uses one shared `games` registry for Home Game Cards and the Hero carousel. Finger Picker therefore needs a bespoke cover variant supported by `GameCoverArtwork`; adding only a registry entry would leave its Home artwork incomplete. Existing artwork, carousel behavior, and Home composition must remain unchanged except for the approved third-game integration.

The detailed Finger Picker screen layout, marker geometry, keyboard-control presentation, cover composition, game-shell icon, Task typography, and Thai microcopy were explicitly Owner Approved in `DETAILED-UX-UI-PROPOSAL.md` on 2026-12-19. The current 12-entry task bank in `src/games/finger-picker/tasks.ts` was confirmed by the Owner on 2026-12-21; the historical 30-task list above is retained for audit history only. No open task-bank decision blocks implementation at this point.


## 12. Phase gate

The owner approved the original Product Requirements, 30-task bank, Implementation Plan, and Detailed UX/UI Proposal on 2026-12-19. The Owner confirmed the current 12-entry task bank on 2026-12-21, superseding the earlier count for current gameplay. The independent Phase 4 Baseline Quality Gate subsequently passed on the exact remediation HEAD `24ffc31f32aa32444a98cf5bef3551c19abe029f`, as detailed in `IMPLEMENTATION-PLAN.md`.

Implementation is authorized on `feature/phase-5-finger-picker-implementation`. This branch includes the selected Phase 4 Home baseline and approved Baseline remediation. Preserve all owner-approved behavior and design decisions. Do not change existing King's Cup or Spin Wheel behavior, and do not fix the Deferred Hero horizontal-scroll issue as part of Phase 5.

The post-implementation Design System / Anti-AI Design Audit, automated verification, and Owner UAT remain mandatory. Do not merge, tag, deploy, or progress to the next phase without separate owner approval.
