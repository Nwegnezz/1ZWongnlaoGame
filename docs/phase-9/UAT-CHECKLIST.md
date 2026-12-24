# Phase 9 — Drinking Dice Sound Owner UAT Checklist

**Status:** **CLOSED — 2026-12-22.** Automated Quality Gate: **PASS — Run #117** on code revision `3c6d08eb41e1d8629aea0d1fd09af974e3aa837d` (19 test files / 161 tests); latest documentation revision also passed Run #120. Source-level Design Hard Gate: **PASS**. Physical Owner UAT and audible sound acceptance: **PASS — owner-reported across iPhone 17 Pro Max Safari, installed PWA, and Desktop Chrome**. Separate Owner Approval to close Phase 9: **GRANTED 2026-12-22**.

**Implementation branch:** `feature/phase-9-drinking-dice-sound`
**Base commit:** `7ba8a29918fb9cc31eda04c413309ce854997237`
**Primary device:** iPhone 17 Pro Max, Safari / installed PWA.
**Desktop:** Chrome.

## 1. Preflight

- [x] Pull and test the revised Phase 9 implementation commit `3c6d08eb41e1d8629aea0d1fd09af974e3aa837d`.
- [x] Confirm the game opens at `/games/drinking-dice`.
- [x] Confirm sound preference is enabled before audio checks.
- [x] Record commit, iOS version, Safari/PWA mode, desktop browser/version, and diagnostics.
- [x] Confirm no remote audio assets or audio network requests are introduced.

## 2. iPhone 17 Pro Max — Safari

### Five-second roll and sound character
- [x] Normal tap roll lasts a full 5,000 ms; the result does not appear early.
- [x] All three dice tumble and make progressively smaller/slower bounces, finishing together at 5 seconds.
- [x] The rattle reads as dry dice clacking against each other and the tray, not electric buzzing, sizzling, static, or mosquito-zapper sound.
- [x] Impacts are distinct at the start, become more spaced out and quieter, then end before the final low tray thud.
- [x] Dice Settle and result reveal occur together at 5,000 ms.

### Tap-to-roll
- [x] Tap the dice tray; Dice Rattle begins from the same gesture.
- [x] Rattle sounds like several separate dice impacts, not a continuous tone or harsh static.
- [x] The rattle naturally tapers as the existing three dice finish tumbling.
- [x] The tray remains locked during the existing roll animation; repeated taps do not schedule another Rattle.
- [x] Dice Settle plays exactly when the result appears.
- [x] A triple result plays the distinct Triple Accent after Settle.
- [x] A non-triple result does not play Triple Accent.

### Shake-to-roll
- [x] Tap **เปิดโหมดเขย่า**; motion permission is requested from that explicit gesture.
- [x] Enabling shake is silent; audio activation itself produces no sound.
- [x] Deliberately shake the iPhone; one roll begins and uses the same Dice Rattle as tap-to-roll.
- [x] Dice Settle and the correct result-specific cue play after the roll finishes.
- [x] Further motion during the roll does not queue a second roll.
- [x] After settling, a later deliberate shake starts a new roll.
- [x] Disable shake; motion no longer starts a roll and tray tap still works.
- [x] If permission is denied or unsupported, tap-to-roll audio still works.

## 3. iPhone 17 Pro Max — installed PWA

- [x] Tap-to-roll Rattle / Settle / Triple cues are audible and correctly timed.
- [x] Shake-mode activation remains silent.
- [x] Shake-to-roll Rattle / Settle / Triple cues are audible.
- [x] Leaving the app or interrupting audio does not break gameplay; later explicit user action can recover where the browser permits it.

## 4. Desktop Chrome

- [x] Mouse click and keyboard Enter/Space on the tray both trigger Rattle.
- [x] Settle is synchronized with the visible committed result.
- [x] Triple Accent occurs only for triple results.
- [x] The game remains usable if Web Audio is unavailable or blocked.

## 5. Shared behavior and edge cases

- [x] Sound off prevents new Rattle, Settle, and Triple cues.
- [x] Muting during Rattle immediately stops both noise-buffer and oscillator voices.
- [x] Unmuting does not replay a previous cue; the next roll works normally.
- [x] Reduced Motion uses four compact clacks and retains the 180 ms roll-settle timing.
- [x] Triple Accent is distinct from the shared Spin Wheel `playWin()` sound.
- [x] Audio noise-buffer generation does not consume the dice game's random-number stream; the same RNG remains responsible for dice values.
- [x] Existing dice values, classification, rules, animation, roll lock and result copy are unchanged.
- [x] Existing Spin Wheel and Finger Picker audio remain unchanged.
- [x] Croc Dentist remains untouched.

## 6. Evidence and verdict

| Evidence | Result |
|---|---|
| TypeScript | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Biome Lint | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Biome Format | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Unit Tests | **PASS — 19 files / 161 tests; Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Production Build | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| PWA output verification | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Design Hard Gate | **PASS — source-level audit and separate Physical Owner UAT (2026-12-22)** |
| iPhone Safari tap-to-roll | **PASS — Owner UAT (2026-12-22)** |
| iPhone Safari shake-to-roll | **PASS — Owner UAT (2026-12-22)** |
| iPhone installed PWA tap / shake | **PASS — Owner UAT (2026-12-22)** |
| Desktop tap / keyboard | **PASS — Owner UAT (2026-12-22)** |
| Final Owner verdict | **PASS — Owner UAT and separate closure approval (2026-12-22)** |

## 7. Owner approval and phase closure

- [x] Owner confirms all required Drinking Dice sound UAT passed.
- [x] Owner separately approves Phase 9 closure.
- [ ] Only after closure, Owner separately approves proceeding to Croc Dentist sound integration.

**Closure recorded:** The Owner reported all UAT checks passed and separately approved Phase 9 closure on 2026-12-22. This does not authorize merge, tag, deployment, or Croc Dentist sound integration; those require separate explicit approval.


## 8. Final closure record — 2026-12-22

- Owner UAT verdict: **PASS — all requested checks**, as explicitly reported by the Owner.
- Tested surfaces: **iPhone 17 Pro Max Safari, iPhone 17 Pro Max installed PWA, and Desktop Chrome**.
- Owner approval to close Phase 9: **GRANTED 2026-12-22**.
- Phase status: **CLOSED**.
- Croc Dentist sound integration: **NOT AUTHORIZED**; requires a separate explicit Owner approval.
- Merge, tag, and deployment: **NOT AUTHORIZED** by this Phase 9 closure.
