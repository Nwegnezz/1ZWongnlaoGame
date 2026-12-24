# Phase 10 — Croc Dentist: Jaw Snap Sound

**Status:** **CLOSED — Final Owner Approval granted 2026-12-22.** Implementation candidate: `3367056256f74c19d0960f450d7003661a28650c` (sound implementation source: `3271af588f63735b9fdf5b6b594bd711c8fc5de1`). Automated Quality Gate: **PASS — [Run #126](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51020814481)** on the final candidate HEAD. Source-level Design Hard Gate: **PASS**. Physical audible Owner UAT: **PASS — Owner-reported 2026-12-22** on iPhone 17 Pro Max Safari, installed PWA and Desktop Chrome. Final Owner Approval: **PASS — 2026-12-22**. Croc Dentist is the only game in scope.
**Branch:** `feature/phase-10-croc-dentist-jaw-snap`
**Base:** Phase 9 closure `07e4fec963d18a899ba25f18e8b85fb8c91e061b`
**Route:** `/games/croc-dentist`

## 1. Approved sound direction

**Safe Tooth:** one short, soft, rounded “ตึก” contact, like a small mechanical tooth button settling. Keep it distinctly quieter and lighter than Jaw Snap. Use a short low-passed transient and a small falling tonal body; no piercing click or extended ring.

**Jaw Snap:** one original “ควับ–แคล็ก” signature: rounded low jaw impact, secondary tooth contact, and short descending body resonance. It should feel weighty and playful, not violent, grotesque, frightening, or excessively loud. Use layered low-passed procedural noise and synthesized tones. No stock audio, external assets, audio files, URLs, CDNs, or third-party libraries.

## 2. Event mapping

| Existing event | Sound behavior |
|---|---|
| First accepted safe-tooth press | `playCrocDentistSafeTooth()` once |
| Accepted trap-tooth press | `playCrocDentistJawSnap()` once |
| Repeated/disabled tooth press | No sound |
| Press after snapped | No sound |
| Change tooth-count preset | No sound |
| Start/replay round | No sound |
| Back navigation | No sound |

Both cues use the existing shared AudioContext, gesture-based `unlockAudio()`, sound preference, active-voice cleanup and mute path. Audio failure must never block gameplay.

Procedural noise is deterministic and must never consume `Math.random()` or affect trap/penalty selection. Existing jaw animation remains 380 ms; Reduced Motion behavior remains unchanged. No haptics, visual UI, layout, rules, or control changes are included.

## 3. Preserve existing Croc Dentist gameplay

- Tooth presets: `8 / 10 / 12 / 16`, default 10.
- Exactly one uniformly selected trap tooth per round.
- Safe teeth depress and disable; a trap snaps the jaw, disables remaining teeth and reveals the existing penalty.
- Replay resets the same round flow and selects a new trap.
- Do not change `model.ts`, `tasks.ts`, penalty content, labels, artwork, or game state semantics.

## 4. Shared engine and non-regression

Extend the shared engine with two dedicated Croc functions. Do not connect generic `playClick()`, `playPunishment()`, or `playWin()` to Croc. Preserve Spin Wheel, Finger Picker and Drinking Dice cue functions, parameters, timings and behavior. No changes to King's Cup or any other game or `tasks.ts` file.

## 5. Design references

- `docs/design/DESIGN-SYSTEM.md`: existing Ink / Ink Soft / Paper / Mustard / Brick / Olive palette and tactile crocodile object.
- `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`: bespoke purposeful feedback; avoid stock packs, generic effects and unnecessary UI.
- `docs/design/MASTER-DESIGN-RULES.md`: Feedback and system status, cognitive load, one-hand interaction, consistency and reduced-motion support.
- Phase 8 principle: **Shared Engine, Unique Game Identity**.

## 6. Required delivery gates

Run TypeScript → Biome Lint → Biome Format → Unit Tests → Production Build/PWA verification → Design Audit → Owner UAT on iPhone 17 Pro Max Safari, installed PWA and Desktop Chrome.

**Automated Quality Gate result:** PASS — [GitHub Actions Run #126](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51020814481) on final candidate HEAD `3367056256f74c19d0960f450d7003661a28650c`. The implementation run [#125](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51020438905) recorded 19 test files / 164 tests and 17 PWA precache entries. Source-level Design Hard Gate: PASS. Physical Owner UAT: **PASS — Owner-reported 2026-12-22** across iPhone 17 Pro Max Safari, installed PWA and Desktop Chrome. Final Owner Approval: **PASS — 2026-12-22**.

E2E is informational and non-gating. **Phase 10 is CLOSED as of 2026-12-22** following all mandatory gates, Owner UAT and separate Final Owner Approval. This closure does not authorize merge, tag, deployment or next-game sound integration; each requires separate approval.
