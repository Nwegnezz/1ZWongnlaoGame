# King's Cup — Game-Specific Sound Integration

**Status:** Implementation and automated Quality Checks PASS; Owner UAT pending.
**Approved:** 2026-12-22
**Implementation branch:** feature/phase-8-kings-cup-sounds
**Base commit:** ffdb1c57c6760fef4ed3ec7cd57f4bd6af0dc89c
**Implementation commit:** 3b3a001e2fa26dbe8e4cf693d3992b866a9b7869
**Automated Quality Checks:** GitHub Actions run #50959227005 on commit 3b3a001e2fa26dbe8e4cf693d3992b866a9b7869: PASS (TypeScript, Biome Lint, Biome Format, 19 test files / 156 tests, Production Build, PWA verification).

## 1. Scope boundary

This is a separately approved integration that extends the shared synthesized Sound Engine to King's Cup. It does not rewrite or retroactively change the earlier Phase 8 pilot specification, Spin Wheel approval, or any closed game-phase approval.

Only King's Cup is in scope. Finger Picker, Drinking Dice, Croc Dentist, and Spin Wheel are not to be modified as part of this work. Existing Spin Wheel cue behavior and timing must remain unchanged.

## 2. Sound identity

King's Cup should sound like a physical printed card being handled in a lively group game, not a casino or generic game-show interface.

- **Card Flip:** a short, dry, layered paper flick and soft card-contact sound. Target duration is approximately 100–160 ms.
- **Final King:** a distinct, restrained low card-stamp impact with a warm crown-like shimmer. Target duration is approximately 300–400 ms. This is not the shared Win or Punishment cue.

Both cues are original runtime synthesis using the existing Web Audio oscillator → filter → gain architecture. No audio files, remote URLs, CDN, media element, or third-party audio library is introduced.

## 3. Event mapping

| Game event | Cue |
| --- | --- |
| Reveal an ordinary card | Card Flip |
| Reveal King 1, 2, or 3 | Card Flip |
| Reveal King 4 | Final King only (no overlapping Card Flip) |
| Reveal card 52 when it is not the fourth King | Card Flip |
| Collect an already revealed card by tap or swipe | Silent |
| Restore a saved session or enter the game | Silent |
| Confirm a new shuffled deck | Silent |
| Cancel restart confirmation | Silent |
| Navigate away / reopen | Silent |

The sound mapping reads the next card from the existing session before activation. It must never mutate the deck, affect shuffle/random selection, or become a source of truth for game state.

## 4. Technical requirements

- Expose playCardFlip() and playFinalKing() from the shared feedback context.
- Call unlockAudio() directly from the player's tap, upward swipe, or keyboard activation that reveals a card.
- Use the existing global Sound preference and immediate mute cleanup. Unmuting does not replay a prior cue.
- Add the existing FeedbackControls to the King's Cup top bar; Sound and Haptics remain independent. No new King's Cup haptic pattern is introduced.
- If Web Audio is unavailable, blocked, interrupted, or fails, the card interaction and game remain fully playable.
- Respect prefers-reduced-motion without changing the approved sound-to-game-event mapping.
- Preserve the 3D card flip / reduced-motion dissolve, 52-card deck, RNG, game state, rules, persistence, and restart confirmation.

## 5. Design references and principles

- 1Z Design System: Ink/Paper/Mustard palette, purposeful motion, visible focus, and 44×44 CSS px control targets.
- 1Z Anti-AI Design Guidelines: bespoke tactile physical-card treatment; avoid generic casino tropes and decorative noise.
- 1Z Master Design Rules: feedback only after meaningful action, low cognitive load, recognition over recall, mobile-first thumb reach.
- Web Audio: synthesis is an enhancement only; explicit user gesture activates audio on mobile browsers.

## 6. Automated quality and acceptance

Run in this exact order: TypeScript → Biome Lint → Biome Format → Unit Tests → Production Build → PWA artifact verification → Design Audit.

**Automated result:** GitHub Actions run #50959227005 on commit 3b3a001e2fa26dbe8e4cf693d3992b866a9b7869: PASS (TypeScript, Biome Lint, Biome Format, 19 test files / 156 tests, Production Build, PWA verification).

Acceptance checks include:
- Ordinary card and King 1–3 reveal the Card Flip cue.
- King 4 reveal uses Final King only.
- Collecting a card never plays a cue, including the pointer-swipe path.
- Mute stops active voices; muted reveal remains silent; unmuting does not replay.
- Unsupported or interrupted audio never blocks gameplay.
- Controls remain accessible and the game shell does not scroll or overflow.
- Spin Wheel sounds and all other games remain unchanged.

Owner UAT is required on iPhone 17 Pro Max Safari, installed PWA, and Desktop. Record exact browser/OS/build and actual audio behavior. UAT and final Owner Approval are separate from automated quality checks; no merge, deployment, or closure without explicit Owner Approval.
