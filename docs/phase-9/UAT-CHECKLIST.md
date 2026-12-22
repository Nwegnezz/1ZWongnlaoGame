# Phase 9 — Drinking Dice Sound Owner UAT Checklist

**Status:** Owner-approved 5,000 ms revision — 2026-12-22. Automated Quality Gate: **PASS — [Run #51014734585](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585) on code revision `3c6d08eb41e1d8629aea0d1fd09af974e3aa837d` (19 test files / 161 tests)**. Source-level Design Hard Gate: **PASS**. Physical Owner UAT and audible sound acceptance: **PENDING**. Phase 9 remains open.

**Implementation branch:** `feature/phase-9-drinking-dice-sound`
**Base commit:** `7ba8a29918fb9cc31eda04c413309ce854997237`
**Primary device:** iPhone 17 Pro Max, Safari / installed PWA.
**Desktop:** Chrome.

## 1. Preflight

- [ ] Pull and test the revised Phase 9 implementation commit `3c6d08eb41e1d8629aea0d1fd09af974e3aa837d`.
- [ ] Confirm the game opens at `/games/drinking-dice`.
- [ ] Confirm sound preference is enabled before audio checks.
- [ ] Record commit, iOS version, Safari/PWA mode, desktop browser/version, and diagnostics.
- [ ] Confirm no remote audio assets or audio network requests are introduced.

## 2. iPhone 17 Pro Max — Safari

### Five-second roll and sound character
- [ ] Normal tap roll lasts a full 5,000 ms; the result does not appear early.
- [ ] All three dice tumble and make progressively smaller/slower bounces, finishing together at 5 seconds.
- [ ] The rattle reads as dry dice clacking against each other and the tray, not electric buzzing, sizzling, static, or mosquito-zapper sound.
- [ ] Impacts are distinct at the start, become more spaced out and quieter, then end before the final low tray thud.
- [ ] Dice Settle and result reveal occur together at 5,000 ms.

### Tap-to-roll
- [ ] Tap the dice tray; Dice Rattle begins from the same gesture.
- [ ] Rattle sounds like several separate dice impacts, not a continuous tone or harsh static.
- [ ] The rattle naturally tapers as the existing three dice finish tumbling.
- [ ] The tray remains locked during the existing roll animation; repeated taps do not schedule another Rattle.
- [ ] Dice Settle plays exactly when the result appears.
- [ ] A triple result plays the distinct Triple Accent after Settle.
- [ ] A non-triple result does not play Triple Accent.

### Shake-to-roll
- [ ] Tap **เปิดโหมดเขย่า**; motion permission is requested from that explicit gesture.
- [ ] Enabling shake is silent; audio activation itself produces no sound.
- [ ] Deliberately shake the iPhone; one roll begins and uses the same Dice Rattle as tap-to-roll.
- [ ] Dice Settle and the correct result-specific cue play after the roll finishes.
- [ ] Further motion during the roll does not queue a second roll.
- [ ] After settling, a later deliberate shake starts a new roll.
- [ ] Disable shake; motion no longer starts a roll and tray tap still works.
- [ ] If permission is denied or unsupported, tap-to-roll audio still works.

## 3. iPhone 17 Pro Max — installed PWA

- [ ] Tap-to-roll Rattle / Settle / Triple cues are audible and correctly timed.
- [ ] Shake-mode activation remains silent.
- [ ] Shake-to-roll Rattle / Settle / Triple cues are audible.
- [ ] Leaving the app or interrupting audio does not break gameplay; later explicit user action can recover where the browser permits it.

## 4. Desktop Chrome

- [ ] Mouse click and keyboard Enter/Space on the tray both trigger Rattle.
- [ ] Settle is synchronized with the visible committed result.
- [ ] Triple Accent occurs only for triple results.
- [ ] The game remains usable if Web Audio is unavailable or blocked.

## 5. Shared behavior and edge cases

- [ ] Sound off prevents new Rattle, Settle, and Triple cues.
- [ ] Muting during Rattle immediately stops both noise-buffer and oscillator voices.
- [ ] Unmuting does not replay a previous cue; the next roll works normally.
- [ ] Reduced Motion uses four compact clacks and retains the 180 ms roll-settle timing.
- [ ] Triple Accent is distinct from the shared Spin Wheel `playWin()` sound.
- [ ] Audio noise-buffer generation does not consume the dice game's random-number stream; the same RNG remains responsible for dice values.
- [ ] Existing dice values, classification, rules, animation, roll lock and result copy are unchanged.
- [ ] Existing Spin Wheel and Finger Picker audio remain unchanged.
- [ ] Croc Dentist remains untouched.

## 6. Evidence and verdict

| Evidence | Result |
|---|---|
| TypeScript | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Biome Lint | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Biome Format | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Unit Tests | **PASS — 19 files / 161 tests; Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Production Build | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| PWA output verification | **PASS — Run [#117](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51014734585)** |
| Design Hard Gate | **PASS — source-level audit; physical Owner UAT remains separate** |
| iPhone Safari tap-to-roll | **PENDING — Owner UAT** |
| iPhone Safari shake-to-roll | **PENDING — Owner UAT** |
| iPhone installed PWA tap / shake | **PENDING — Owner UAT** |
| Desktop tap / keyboard | **PENDING — Owner UAT** |
| Final Owner verdict | **PENDING** |

## 7. Owner approval and phase closure

- [ ] Owner confirms all required Drinking Dice sound UAT passed.
- [ ] Owner separately approves Phase 9 closure.
- [ ] Only after closure, Owner separately approves proceeding to Croc Dentist sound integration.

**Important:** A Drinking Dice UAT pass alone does not close Phase 9. Do not merge, tag, deploy, close Phase 9, or begin Croc Dentist sound integration without separate explicit Owner approval.
