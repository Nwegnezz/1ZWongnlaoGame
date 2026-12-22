# Phase 10 — Croc Dentist Jaw Snap Implementation Report

**Status:** Implementation in progress. Automated Quality Gate, source-level Design Audit, and Physical Owner UAT pending.
**Branch:** `feature/phase-10-croc-dentist-jaw-snap`
**Base:** Phase 9 closure `07e4fec963d18a899ba25f18e8b85fb8c91e061b`.

## Approved scope

- Two bespoke synthesized sounds: quiet Safe Tooth and signature Jaw Snap.
- Integrate only with accepted safe-tooth and trap-tooth events.
- Use shared AudioContext, gesture unlock, sound preference, active-voice cleanup and mute behavior.
- Preserve existing game rules/model, penalties, layout, artwork and 380 ms snap animation.
- No audio assets, remote URLs, CDN or third-party library.

## Sound identity

Safe Tooth uses a short low-gain filtered contact and soft falling tone. Jaw Snap uses a rounded low jaw body, secondary filtered tooth contact and short descending tonal clack. Both avoid harsh or generic effects.

## Validation

- Changed files / commit: pending.
- Automated Quality Gate: pending.
- Source-level Design Hard Gate: pending.
- Owner UAT on iPhone Safari, installed PWA and Desktop: pending.
- Separate Owner closure approval: pending.

## Exclusions

No changes to `src/games/croc-dentist/model.ts`, `src/games/croc-dentist/tasks.ts`, other games' cues or timings, or any `tasks.ts` file. No merge, tag, deployment or next-game integration is authorized by this implementation.
