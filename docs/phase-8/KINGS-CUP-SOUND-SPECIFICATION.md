# King's Cup — Game-Specific Sound Integration

**Status:** Revised Card Draw synthesis implemented; automated Quality Checks pending; Owner audible UAT required after the previous Card Flip sound was rejected for sounding squeaky rather than like a physical card.
**Approved:** 2026-12-22
**Implementation branch:** feature/phase-8-kings-cup-sounds
**Previous baseline commit:** 4e2da722a0234979cefd46a43d958983e3cfbec1

## 1. Scope boundary

This is a separately approved integration that extends the shared synthesized Sound Engine to King's Cup. It does not rewrite or retroactively change the earlier Phase 8 pilot specification, Spin Wheel approval, or any closed game-phase approval.

Only King's Cup is in scope. Finger Picker, Drinking Dice, Croc Dentist, and Spin Wheel are not to be modified as part of this work. Existing Spin Wheel cue behavior and timing must remain unchanged.

## 2. Sound identity

King's Cup should sound like a physical printed card being handled in a lively group game, not a casino or generic game-show interface.

- **Card Draw (playCardFlip API):** each newly revealed ordinary card produces a short, dry card-slide / paper-friction texture with a soft contact tick. The sound is made from a deterministic, locally generated noise buffer passed through a moving filter and gain envelope, not a pitched oscillator. Target duration is approximately 100–160 ms. It must read as a tactile card movement, not a squeak, beep, or musical note.
- **Final King:** a distinct, restrained low card-stamp impact with a warm crown-like shimmer. Keep the existing dedicated cue unchanged for King 4; it remains the only cue for that reveal. This is not the shared Win or Punishment cue.

The card noise is generated at runtime with Web Audio AudioBuffer / AudioBufferSourceNode → BiquadFilterNode → GainNode. A private fixed-seed generator is used so sound synthesis never consumes or changes the game's Math.random() shuffle stream. No audio files, remote URLs, CDN, media element, or third-party audio library is introduced.

## 3. Event mapping

| Game event | Cue |
| --- | --- |
| Reveal an ordinary card | Card Draw |
| Reveal King 1, 2, or 3 | Card Draw |
| Reveal King 4 | Final King only (no overlapping Card Draw) |
| Reveal card 52 when it is not the fourth King | Card Draw |
| Collect an already revealed card by tap or swipe | Silent |
| Restore a saved session or enter the game | Silent |
| Confirm a new shuffled deck | Silent |
| Cancel restart confirmation | Silent |
| Navigate away / reopen | Silent |

The sound mapping reads the next card from the existing session before activation. It must never mutate the deck, affect shuffle/random selection, or become a source of truth for game state.

## 4. Technical requirements

- Expose playCardFlip() and playFinalKing() from the shared feedback context.
- Call unlockAudio() directly from the player's tap, upward swipe, or keyboard activation that reveals a card.
- Reuse one locally generated card-noise buffer per AudioContext; do not perform network or file I/O.
- Use a private deterministic noise generator; do not call Math.random() while generating sound, because game shuffle also uses the shared random source.
- Apply a short band-pass filtered noise swipe and a softer low-pass contact transient with shaped gain envelopes; no pitched oscillator is used in the Card Draw cue.
- Keep the Final King oscillator cue unchanged.
- Use the existing global Sound preference and immediate mute cleanup. Unmuting does not replay a prior cue.
- Keep the existing FeedbackControls in the King's Cup top bar; Sound and Haptics remain independent. No new King's Cup haptic pattern is introduced.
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

Acceptance checks include:
- Every ordinary-card reveal plays one Card Draw cue.
- King 1–3 reveal plays one Card Draw cue.
- Card Draw is a dry paper/card slide, not a pitched squeal or beep, and lasts approximately 100–160 ms.
- King 4 reveal uses Final King only.
- Collecting a card never plays a cue, including the pointer-swipe path.
- Muting stops active noise and tone voices; muted reveal remains silent; unmuting does not replay.
- The Card Draw noise generator does not consume Math.random() or change deck shuffle behavior.
- Unsupported or interrupted audio never blocks gameplay.
- Controls remain accessible and the game shell does not scroll or overflow.
- Spin Wheel sounds and all other games remain unchanged.

Owner UAT is required on iPhone 17 Pro Max Safari, installed PWA, and Desktop. Record exact browser/OS/build and actual audio behavior. The previous audible UAT attempt confirmed sound output but failed the sound-identity requirement: the old cue sounded squeaky and did not resemble card handling. The revised Card Draw cue must be judged by listening on the real target devices; source review and CI cannot pass audible quality by themselves. UAT and final Owner Approval are separate from automated quality checks; no merge, deployment, or closure without explicit Owner Approval.
