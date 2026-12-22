# Phase 10 — Croc Dentist Jaw Snap Owner UAT

**Status:** Implementation and automated Quality Gate pending.
**Branch:** `feature/phase-10-croc-dentist-jaw-snap`
**Route:** `/games/croc-dentist`
**Primary device:** iPhone 17 Pro Max Safari / installed PWA.
**Desktop:** Chrome.

## 1. Preflight
- [ ] Pull exact Phase 10 candidate commit.
- [ ] Confirm branch and HEAD.
- [ ] Open `/games/croc-dentist`.
- [ ] Confirm Sound preference enabled.
- [ ] Record OS/browser and test surface.
- [ ] Confirm no remote audio assets or network requests.

## 2. Safe Tooth
- [ ] Press a known safe tooth.
- [ ] One light “ตึก” sound plays from the same gesture.
- [ ] It is clearly quieter/lighter than Jaw Snap.
- [ ] Existing tooth depression/disabled state is unchanged.
- [ ] Repeated press cannot replay the cue.
- [ ] Each other accepted safe press plays only one cue.

## 3. Jaw Snap
- [ ] Press the known trap tooth in a controlled test round.
- [ ] One distinct “ควับ–แคล็ก” signature plays.
- [ ] It feels heavier than Safe Tooth but remains playful and comfortable.
- [ ] Existing 380 ms jaw animation and penalty result are unchanged.
- [ ] Remaining teeth disable; no further sound is scheduled.
- [ ] No generic punishment or win cue is used.

## 4. Shared behavior
- [ ] Changing 8 / 10 / 12 / 16 presets is silent.
- [ ] New round/replay is silent.
- [ ] Sound off prevents both cues.
- [ ] Muting during playback stops active voices promptly.
- [ ] Unmuting does not replay old cues.
- [ ] Unsupported/interrupted Web Audio never blocks gameplay.
- [ ] Procedural sound does not change trap or penalty randomness.

## 5. Platform matrix

| Environment | Safe Tooth | Jaw Snap | Mute / recovery |
|---|---|---|---|
| iPhone 17 Pro Max Safari | PENDING | PENDING | PENDING |
| iPhone 17 Pro Max installed PWA | PENDING | PENDING | PENDING |
| Desktop Chrome (mouse + keyboard) | PENDING | PENDING | PENDING |

## 6. Automated evidence

| Gate | Result |
|---|---|
| TypeScript | PENDING |
| Biome Lint | PENDING |
| Biome Format | PENDING |
| Unit Tests | PENDING |
| Production Build | PENDING |
| PWA verification | PENDING |
| Design Hard Gate | PENDING |
| Owner UAT | PENDING |

## 7. Closure
- [ ] Owner reports all Croc Dentist sound UAT passed.
- [ ] Owner separately approves Phase 10 closure.
- [ ] Owner separately approves next game's sound integration.

UAT PASS alone does not close Phase 10. No merge, tag, deployment or next-game integration without separate explicit approval.
