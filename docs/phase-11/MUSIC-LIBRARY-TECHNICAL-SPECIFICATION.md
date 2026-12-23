# Phase 11.2 — Music Library & Storage Technical Specification

**Status:** Owner approved Phase 11.2 on 2026-12-23. This specification is scoped to Library and local storage only.  
**Branch:** `feature/background-music-player`  
**Route:** `/music/library`

## 1. Objective

Provide the private 1Z Music Library for the single Owner/device. Import local audio/video files or an entire folder, read existing metadata without editing it, manage Playlists and Favorites, and keep the imported media locally available to the PWA.

## 2. Product scope

Included:
- Multi-file import from the device.
- Folder import, including nested folders when the browser returns their relative paths.
- Store the original media bytes in IndexedDB as ArrayBuffer records. Convert source Blob/File values before opening the write transaction; reconstruct Blob values when records are read for the Library and Player.
- Read audio metadata and embedded artwork without writing anything back to the source file.
- Fallback to the filename when metadata is absent or malformed.
- Create a Folder Playlist when a folder is imported; preserve a stable path-sorted order.
- Create manual Playlists from selected tracks, add selected tracks to an existing Playlist, remove tracks from a Playlist, and move tracks up/down.
- Favorite/unfavorite tracks.
- Delete tracks from the 1Z library, removing their references from Playlists, without deleting the source file on the device.
- Delete a Playlist without deleting its tracks.
- Show estimated storage use/quota and whether the origin currently has persistent storage.
- Offline persistence of locally imported media bytes, subject to browser storage policy.
- Owner-facing Library UI at `/music/library`, accessible from the temporary Spike page. No permanent Home card or public App Shell music entry is added in this phase.

Excluded:
- Playback controls and production Music Engine.
- Vinyl Player, video playback UI, Audio Mixer and Visualizer.
- Direct media/YouTube/Spotify URL registration.
- Playlist playback queue, shuffle/repeat and lock-screen integration.
- Cloud upload, user accounts, sync, server storage or public multi-user access.
- Any editing or rewriting of music-file metadata.

## 3. Storage architecture

Use IndexedDB database `1z.music.library.v1` with two object stores:

### tracks

| Field | Purpose |
|---|---|
| id | Local record ID |
| fingerprint | Duplicate-import key |
| fileName / relativePath | Original name and folder-relative location |
| mimeType / mediaKind | Browser media classification |
| size / lastModified / importedAt | File/storage information |
| blob | Original media bytes as ArrayBuffer for new records, stored without re-encoding; existing Blob-backed records remain readable |
| title / artist / album / year / durationSeconds | Read-only normalized metadata |
| artwork | Optional embedded cover image bytes as ArrayBuffer for new records; `artworkMimeType` preserves the image MIME type; existing Blob-backed artwork remains readable |
| isFavorite | 1Z library preference; does not modify the file |

### playlists

| Field | Purpose |
|---|---|
| id | Playlist ID |
| name | User-visible name |
| kind | `manual` or `folder` |
| folderPath | Folder identity for imported folder Playlists |
| trackIds | Ordered references to track records |
| createdAt / updatedAt | Library management timestamps |

The library is local to the current PWA origin and device. It is not synchronized to another device or uploaded to a server.

## 4. Import rules

- File input allows multiple files.
- Folder input uses `webkitdirectory`; the browser returns the selected files and relative paths. Nested subfolders are included when provided by the browser.
- Audio files are identified by audio MIME type or common audio extensions (MP3, M4A, AAC, WAV, OGG/OGA, Opus, FLAC, AIFF).
- MP4 video files are stored as video media entries for the later Player phase.
- Empty files and unrecognized non-media files are skipped and reported.
- Files are processed sequentially to keep peak memory use controlled.
- Metadata parsing failure does not discard a playable file; title falls back to the filename and optional tag fields/artwork remain empty.
- Folder imports create or update one Folder Playlist identified by the selected folder root and keep track order sorted by relative path.
- Re-importing the same file at the same relative path with the same name, size and last-modified timestamp reuses the existing record. A copy at another path remains a distinct library entry.
- If a write fails (including quota exhaustion), records added in that import batch are rolled back. Existing library records are not overwritten.

## 5. Metadata is read-only

Use the browser-compatible `parseBlob` read API from `music-metadata` to read tags, duration and cover artwork. Use `selectCover` to choose embedded art. Do not import or call the package's write/update APIs.

If tags are missing or malformed, retain the original media and use the filename as the title. MP4 files are stored in this phase without attempting to generate a video thumbnail; video presentation belongs to the Player phase.

## 6. Storage availability and user messaging

- Store media bytes as ArrayBuffer in IndexedDB; reconstruct Blob values at the read boundary. Do not put personal library files into Workbox precache.
- Call `navigator.storage.estimate()` for approximate origin usage and quota.
- Request `navigator.storage.persist()` in the user-initiated import flow when available.
- Persistent storage may be denied. The UI must not imply that permission was granted unless the API returns true.
- Storage figures refer to the whole 1Z origin (app shell, cached resources and library), not only music.
- Catch `QuotaExceededError`, roll back the current import batch and show a clear storage error.
- Browser settings, device storage pressure and uninstalling/clearing the PWA can still remove local data. No cloud backup is included.

## 7. Library interactions

- Tabs: All Tracks, Favorites and Playlists.
- Search matches read-only title, artist, album, filename and relative path.
- Track selection supports creating a Playlist from selected songs or adding them to an existing Playlist.
- Folder-derived Playlists are marked as folder imports.
- Playlist detail preserves ordered tracks and supports moving a track up/down or removing it from that Playlist.
- Favorite state is independent of Playlist membership.
- Delete Track requires confirmation. It deletes only the 1Z IndexedDB copy and all Playlist references; it never deletes the device's original file.
- Delete Playlist requires confirmation and never deletes its tracks.
- No metadata-edit form or editable title/artist field is displayed.

## 8. Design direction

- Use only existing 1Z Design System tokens: Ink, Ink Soft, Paper, Mustard, Brick and Olive.
- Use Chonburi for expressive headings and Anuphan for controls/body.
- Use a concise track list and distinct collection controls rather than repetitive dashboard cards.
- Keep touch targets at least 44 CSS px, provide visible focus, and respect safe areas.
- Avoid generic gradients, glass effects, neon visualizers and stock artwork.
- No Home redesign or permanent Home navigation entry in this phase.

## 9. Acceptance criteria

- Multi-file and folder imports add only recognized, non-empty media files.
- Folder path and stable order are preserved; folder import is represented by a Folder Playlist.
- MP3 tags and embedded cover art are read when present; missing tags fall back to filename without blocking import.
- The source File is never modified.
- Original media bytes and library records survive a normal PWA close/reopen and an offline reopen after the PWA shell has loaded successfully, subject to browser storage rules.
- Duplicate re-import of the same path/name/size/lastModified reuses the record.
- Playlists, favorites, track order and removal behavior work as specified.
- Deleting a library track does not alter the original device file.
- Storage quota failure leaves prior library content unchanged.
- Phase 11.2 does not expose playback controls or claim Music Engine completion.

## 10. Automated and physical tests

Automated checks: TypeScript, Biome Lint, Biome Format, Unit Tests, Production Build and PWA artifact verification in the required order.

Owner UAT: iPhone 17 Pro Max Safari and installed PWA, plus Desktop Chrome. Verify file/folder import, nested folder order, metadata read-only, artwork, playlist/favorite behavior, delete semantics, persistence after reopening, and offline library access. Record exact OS/browser versions and actual results.

## 11. External technical references

- `music-metadata` browser `parseBlob` API and artwork support: https://github.com/Borewit/music-metadata
- Safari 18.4 folder selection via `webkitdirectory`: https://webkit.org/blog/16574/
- Browser storage quota, persistence and eviction behavior: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria

## 12. Automated Quality Result — 2026-12-23

**Automated Quality Gate: PASS — GitHub Actions Run [#14](https://github.com/Nwegnezz/1ZWongnlaoGame/actions/runs/51231755225).**

| Check | Result |
|---|---|
| TypeScript | PASS |
| Biome Lint | PASS |
| Biome Format | PASS |
| Unit Tests | PASS — 23 test files / 175 tests |
| Production Build | PASS |
| PWA artifact verification | PASS |

The result includes the Library implementation, IndexedDB tests, import tests, read-only metadata parser, route integration, and 44px selection touch-target adjustment. CI does not prove physical device file-picker behavior, actual storage eviction policy, or offline re-open on a specific iPhone/browser installation.

## 13. Owner UAT Result — 2026-12-23

**Owner-reported Physical Owner UAT: PASS — all 8 functional checks listed in `MUSIC-LIBRARY-UAT-CHECKLIST.md`.**

The Owner reported passing single/multiple MP3 import; nested-folder import and track ordering; read-only metadata and artwork display; manual and folder Playlist creation; Playlist reorder, Favorites and removal; safe deletion from the 1Z copy while retaining the device source file; Library/Playlist persistence after close and reopen; and Offline access to the local Library.

The report did not specify separate per-environment outcomes or exact OS/browser versions. Those details remain unrecorded rather than inferred.

**Owner Approval to close Phase 11.2: APPROVED — 2026-12-23. Phase 11.2 is CLOSED.**

## 14. Post-closure import defect report and corrective scope — 2026-12-23

After the original Phase 11.2 closure, the Owner reported that importing through both the file picker and the folder picker failed with the same message: the database save failed and the current batch was cancelled. The device/browser where this follow-up occurred was not specified.

Source review found that the transaction helper rejected on the bubbling `transaction.onerror` event rather than waiting for the transaction's terminal `abort` event. That path could report a generic fallback instead of the originating request's error. The import failure therefore could not be reliably classified as quota exhaustion from the displayed message alone.

Corrective scope:
- Wait for `complete` or `abort`; do not reject early on the bubbling transaction error event.
- Capture the originating request error and preserve its name/message through the operation context.
- Give QuotaExceededError, DataCloneError, TransactionInactiveError and AbortError distinct user-facing explanations.
- Roll back only records created in the failing import batch.
- Preserve the existing database name, version 2 schema, tracks, playlists, player state and all pre-existing Blobs. No database clear, recreation or re-import is permitted.

The original 2026-12-23 Phase 11.2 closure record remains a historical record of the initial UAT. Import acceptance is reopened for this follow-up defect until the corrective automated checks and Owner retest are recorded.
 This approval applies to Phase 11.2 closure only. Owner Approval to start Phase 11.3, merge, deploy or release has not been granted.


## 15. WebKit Blob/File IndexedDB compatibility correction — 2026-12-23

After the transaction-error correction, the Owner tested through `npm run dev` on a phone and reported the exact runtime error:

`Error preparing Blob/File data to be stored in object store`

This points to WebKit's Blob/File structured-clone preparation during IndexedDB storage rather than the file-picker mode. The approved correction changes the persistence boundary without changing the consumer-facing Library/Player model:

- New track media bytes are converted to an `ArrayBuffer` before opening the IndexedDB readwrite transaction and stored in the existing `tracks.blob` field. Use `Blob.arrayBuffer()` when available, with `FileReader.readAsArrayBuffer()` as a compatibility fallback.
- Embedded artwork bytes are stored as `ArrayBuffer` in the existing `tracks.artwork` field. The stored `artworkMimeType` property retains the original image MIME type.
- Reads from `getMusicTrack`, `listMusicTracks` and `findTrackByFingerprint` reconstruct `Blob` values, retaining the public `MusicTrackRecord` shape consumed by the UI and Player.
- Existing Blob-backed records are detected and returned unchanged. They are not bulk migrated or rewritten.
- The database name `1z.music.library.v1`, object stores and database version 2 remain unchanged. No destructive migration, clear, re-import or overwrite is performed.

**Corrective Automated Quality Gate: PASS — GitHub Actions Run #130** (2026-12-23). TypeScript, Biome Lint, Biome Format, Unit Tests (27 test files / 207 tests), Production Build and PWA artifact verification all passed on the implementation snapshot. This does not establish physical WebKit/iPhone behavior. Corrective Owner file/folder import UAT remains pending.
