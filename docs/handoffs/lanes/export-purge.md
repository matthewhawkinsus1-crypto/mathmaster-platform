# Lane: export and purge of one district's data

Branch `claude/lane-district-export-purge`, stacked on `claude/district-platform-phase2`.
Priorities items 25 and 26; decision log Q11. This file is updated after every step.

## Done

1. **Export** (`scripts/lib/districtExport.mjs`, `scripts/export-district-data.mjs`). Walks the tenancy inventory and writes every record of one district to files: one JSONL per collection, subcollections under their parent, and a manifest (counts, checksums, schema version, district, what was skipped and why, what no export of this kind holds). Reads only. Dry run by default; `--execute --project <id> --out <dir>` typed out. `--assume-single-district` until records are stamped, recorded in the manifest.
3. **Export readback** (`scripts/lib/districtExportVerify.mjs`, `scripts/verify-district-export.mjs`). Given an export directory, checks the manifest's checksums and counts and every record line.

2. **Purge** (`scripts/lib/districtPurge.mjs`, `scripts/purge-district-data.mjs`). The same walk, deleting. Dry run by default (reads the export's files only, touches no database). Refuses, before the first delete and naming every reason, unless: the district's record says `ended`, says when (`endedAt`), and `retention.purgeAfterEndDays` has passed; a complete export of that district and project reads back clean; the database still holds exactly what the export holds (counts and checksums per collection); and `--execute --project --i-understand-this-deletes --operator --out` are typed. Deletes only the paths listed in the export, each checked against the inventory (never a platform collection, never another district's record). Keeps `districts/{id}` and `districts/{id}/settings/policy`. Writes a journal before the first delete (`--resume` finishes a cut-off run, only with the same export), reads the database again afterwards, and writes a deletion certificate (JSON and a readable page).

Tests: `tests/platform/districtExport.test.mjs` (13 tests) and `tests/platform/districtPurge.test.mjs` (13 tests), on a fake database (`tests/platform/helpers/fakeDistrictDatabase.mjs`). Mutation-checked: 24 deliberate breaks of the export and readback and 34 of the purge; every one turned its test file red.

## In progress

4. `docs/commercial/data-export-and-deletion.md`.

## Next

5. `docs/commercial/data-map.md`, generated from the inventory, with a test that fails when a collection is missing.
6. Emulator end-to-end test of export then purge, with a made-up district.

## How to verify

```
node --test tests/platform/districtExport.test.mjs tests/platform/districtPurge.test.mjs
node scripts/export-district-data.mjs --district tx-desoto --assume-single-district   # dry run: reads nothing
```

Never run `--execute` against the real project from a development machine without the owner's go-ahead. It only reads, but it copies every student's records to the disk it runs on.

## For the district-platform lead (found while building; not changed by this lane)

- **`adminControl` is a top-level collection the inventory does not list** (`functions/lib/admin.js:66`, the preproduction reset's control document). The export reports an unlisted collection and marks itself incomplete, so a real export will say "incomplete" until it is classified. Suggested: `platform`.
- **`ccmrProgress` and `reviewMyWorkOpens` are listed as top-level but are written under `grades/{studentId}`** (`functions/mathPathFunctions.js:1078`, `functions/shared/latePassStore.mjs`). The export takes every subcollection under a district's record whether listed or not, and says so in the manifest's warnings, so no data is missed; the inventory keys should become `grades/ccmrProgress` and `grades/reviewMyWorkOpens`.
- **`liveChallengePrivate/{roomId}/players` and `/rounds`** hold per-student scores and are not listed as subcollections. Taken by the export for the same reason; worth listing.
- **A district's record has no "contract ended on" date.** The purge needs one to count the retention period from. It reads `endedAt` on `districts/{id}` and refuses without it; `functions/shared/districtRecord.mjs` should gain that field (this lane does not edit it).

## Needs the owner

- Nothing yet beyond the decision log's Q11 (retention period, counsel review).
