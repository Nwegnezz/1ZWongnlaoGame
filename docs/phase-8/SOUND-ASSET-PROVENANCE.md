# Phase 8 — Sound Asset Provenance

**Scope:** Spin Wheel pilot only. These files are not a shared generic sound profile for the other games.

All three bundled audio assets are OGG files selected under the approved CC0-only policy. Their original bytes are copied unchanged; only their repository filenames are simplified. No runtime audio is fetched from a remote host.

| Bundled file | Intended cue | Original asset / creator | License evidence | Upstream Git blob SHA-1 / size |
| --- | --- | --- | --- | --- |
| `public/audio/spin-wheel/rolling.ogg` | Looped mechanical rolling cue during the active spin | `rolling.ogg`, collection `30-cc0-sfx-loops`, gathered in `lavenderdotpet/CC0-Public-Domain-Sounds`. The collection does not retain the individual creator in its file metadata; no creator is inferred. | The CC0 Sounds Web repository states that all included audio files are CC0. The collection is listed at https://cc0-sounds.exi.software/collection/30-cc0-sfx-loops/. The source file is at https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds/blob/main/30-cc0-sfx-loops/rolling.ogg. | `1708e76aaf42e40fe64df166f26ce341a829e702` / 51,513 bytes |
| `public/audio/spin-wheel/tick.ogg` | Short one-shot segment tick | `tick_001.ogg`, Kenney Interface Sounds; created/distributed by Kenney (Kenney Vleugels). | CC0 1.0, verified in the pack's license notice. Official pack: https://kenney.nl/assets/interface-sounds. License notice: https://github.com/Calinou/kenney-interface-sounds/blob/master/LICENSE.txt. | `e5827a019cab63151000cc06e581c1ea53ef1e6a` / 4,497 bytes |
| `public/audio/spin-wheel/result.ogg` | One-shot result jingle when the winner is committed | `jingles_HIT01.ogg`, Kenney Music Jingles; Kenney (Kenney Vleugels). | CC0 1.0. Official pack: https://kenney.nl/assets/music-jingles. | `a07787ed597cd177848a59d6b6b12542cd562f82` / 11,681 bytes |

## Source archive and integrity

- The binary copies were retrieved from the public CC0 Sounds Web archive at https://github.com/rowink/CC0-Sounds-Web, commit `d1ec58d4340219a8c0f6b1e3b10a6738ff57478f`. Its README states that all audio files are CC0 licensed.
- The original Kenney sound packs are published as CC0 assets by Kenney. Attribution is not required by CC0; the creator and pack names are recorded here for provenance.
- The `rolling.ogg` collection metadata does not preserve an individual creator or a separate file-level license notice. The source archive makes a collection-level CC0 claim; this limitation is recorded rather than guessing an author.
- The SHA values above are upstream Git blob SHA-1 identifiers, not cryptographic SHA-256 checksums. The repository copy is expected to retain the same Git blob SHA because the file bytes are copied without modification.
- The rolling and tick assets are treated as gameplay effects, not ambience or background music. The result jingle is a one-shot result cue; no music or audio plays on Home.
- Do not replace any of these files with assets from Mixkit, Pixabay, or other sources unless the source license explicitly permits the binary file to be redistributed inside this repository and bundled app.

## UAT review note

The source descriptions and CC0 status are reviewed; the sound files have not been acoustically auditioned in the target iPhone/Desktop environments by this implementation process. Owner UAT must judge whether the rolling texture, tick character, result sting, relative volume, and total sound duration feel right for the 1Z Spin Wheel.
