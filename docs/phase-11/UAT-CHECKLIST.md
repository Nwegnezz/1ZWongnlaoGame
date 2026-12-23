# Phase 11.1 — Music Audio Spike UAT Checklist

**Status:** Automated Quality Gate PASS — GitHub Actions Run #5 on 2026-12-23. Physical Owner UAT remains PENDING; automated and physical audible results must be recorded separately.

## Test environment

| Field | Result |
|---|---|
| iPhone model | iPhone 17 Pro Max |
| iOS version | Pending |
| Safari version | Pending |
| Installed PWA | Pending |
| Desktop browser/version | Pending |
| Test media file/format | Owner-provided local file |

## Direct Media path

- [ ] Local MP3 loads.
- [ ] Play / Pause works and audio is audible.
- [ ] Seek works.
- [ ] Music Volume behavior is recorded, including iOS limitations.
- [ ] Route change to Home does not stop playback.
- [ ] Route change to Spin Wheel does not stop playback.
- [ ] Switch app: record whether audio continues audibly.
- [ ] Lock screen: record whether audio continues audibly.
- [ ] Return from background: audio is still audible and current time advances.

## Web Audio + Analyser path

- [ ] AudioContext is created only after explicit Play.
- [ ] AudioContext enters running state.
- [ ] Local MP3 plays audibly.
- [ ] Music Gain changes audible music level.
- [ ] Spectrum responds to frequency energy.
- [ ] Waveform responds to audio signal.
- [ ] Route change to Home does not stop playback.
- [ ] Route change to Spin Wheel does not stop playback.
- [ ] Switch app: record whether audio continues audibly.
- [ ] Lock screen: record whether audio continues audibly.
- [ ] Return from background: audio is still audible and current time advances.
- [ ] Record AudioContext state and any recovery gesture required.

## Game SFX separation

- [ ] Game SFX test cue is audible at 100%.
- [ ] Game SFX volume changes independently of Music Volume.
- [ ] Music Volume changes independently of Game SFX volume.
- [ ] Returning SFX volume to 100% restores original cue loudness.
- [ ] Existing game mute still stops active Game SFX.
- [ ] At 100%, existing game cue sound character and timing remain unchanged.

## Media Session

- [ ] Metadata appears when supported.
- [ ] Lock Screen Play/Pause behavior is recorded.
- [ ] Seek action behavior is recorded.
- [ ] Unsupported actions are clearly recorded as unavailable, not passed.

## Results

| Device / path | Route change | App switch | Screen lock | Separate volume | Visualizer | Result |
|---|---|---|---|---|---|---|
| iPhone Safari / Direct | Pending | Pending | Pending | Pending | N/A | Pending |
| iPhone Safari / Web Audio | Pending | Pending | Pending | Pending | Pending | Pending |
| iPhone PWA / Direct | Pending | Pending | Pending | Pending | N/A | Pending |
| iPhone PWA / Web Audio | Pending | Pending | Pending | Pending | Pending | Pending |
| Desktop Chrome / Direct | Pending | N/A | N/A | Pending | N/A | Pending |
| Desktop Chrome / Web Audio | Pending | N/A | N/A | Pending | Pending | Pending |

**Owner UAT verdict:** Pending  
**Owner Approval to proceed to Phase 11.2+:** Pending

## Automated Quality Gate

| Check | Result |
|---|---|
| TypeScript | PASS — Run #5 |
| Biome Lint | PASS — Run #5 |
| Biome Format | PASS — Run #5 |
| Unit Tests | PASS — Run #5 |
| Production Build | PASS — Run #5 |
| PWA output verification | PASS — Run #5 |

Run: https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51225698005

**Physical Owner UAT:** PENDING.  
**Owner Approval to proceed to Phase 11.2+:** PENDING.
